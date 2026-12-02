import express from "express";
import { inTransaction, setupDomain } from "./setupDomain.ts";
import cors from "cors";
import session from "express-session";

import { complaintPool, verifyComplaintDatabase } from "./database.ts";
import { validateRegistration } from "./validation/registration.ts";
import { hashPassword, verifyPassword } from "./utils/password.ts";
import { randomBytes } from "node:crypto";

import type { Request, Response, NextFunction } from "express";

type AccountRole = "User" | "Moderator" | "Authoritative" | "Administrator";

type AccountRecord = {
    acc_id: number;
    username: string;
    password_hash: string;
    acc_status: boolean;
    role: AccountRole;
};

declare module "express-session" {
    interface SessionData {
        auth?: {
            accountId: number,
            username: string,
            role: AccountRole,
            expiresAt: number
        };
    }
}

const app = express();

const appPort : number = 3000;
const appHost : string = "127.0.0.1";

const frontendOrigin = "http://127.0.0.1:5173";
const sessionDuration = 8 * 60 * 60 * 1000;
const sessionCookieName = "complaint.sid";

app.use(cors({
    origin: frontendOrigin,
    credentials: true
}))

app.use(session({
    name: sessionCookieName,
    secret: randomBytes(32).toString("hex"),
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: "strict",
        path: "/"
    }
}));


const requireUser = requireRole("User");
const requireModerator = requireRole("Moderator");

app.post("/api/submissions", requireUser, express.json({ limit: "9mb" }), async (req, res) => {
    if (req.get("Origin") !== frontendOrigin) {
        res.status(403).json({ message: "Request origin is not permitted." });
        return;
    }
    const { type, category, title, description, publicRequested, images } = req.body ?? {};
    const categories = ["Academic", "Administration", "Facilities and Infrastructure", "IT and Technical Services", "Student Services", "Health and Safety", "Other"];
    if (!["Complaint", "Feedback", "Suggestion"].includes(type) ||
        (type !== "Feedback" && !categories.includes(category)) || (type === "Feedback" && publicRequested) ||
        typeof title !== "string" || !title.trim() || title.length > 200 ||
        typeof description !== "string" || !description.trim() || description.length > 10000 ||
        typeof publicRequested !== "boolean" || !Array.isArray(images) || images.length > 3) {
        res.status(400).json({ message: "Check the submission fields and try again." });
        return;
    }
    for (const image of images) {
        const match = typeof image === "string" && /^data:image\/(jpeg|png);base64,([A-Za-z0-9+/]+={0,2})$/.exec(image);
        const bytes = match && Buffer.from(match[2]!, "base64");
        const signature = match && (match[1] === "png" ? "89504e470d0a1a0a" : "ffd8ff");
        if (!bytes || !signature || bytes.length > 2 * 1024 * 1024 ||
            !bytes.subarray(0, signature.length / 2).equals(Buffer.from(signature, "hex"))) {
            res.status(400).json({ field: "images", message: "Unable to upload the selected image. Please try again." });
            return;
        }
    }
    await inTransaction(async client => {
        const result = await client.query(`INSERT INTO submission
            (submitted_by,title,description,submitted_time,moderation_status,availability_status)
            VALUES ($1,$2,$3,now(),'Pending','Private') RETURNING submission_id`,
            [req.session.auth!.accountId,title.trim(),description.trim()]);
        const id = result.rows[0].submission_id;
        await client.query("INSERT INTO status_history (submission_id,status,changed_time) VALUES ($1,'Submitted',now())", [id]);
        if (type === "Feedback") await client.query("INSERT INTO feedback (submission_id) VALUES ($1)", [id]);
        else {
            const table = type === "Complaint" ? "complaint" : "suggestion";
            await client.query(`INSERT INTO ${table} (submission_id,category) VALUES ($1,$2)`, [id,category]);
        }
        if (publicRequested) {
            const target = type === "Complaint" ? "complaint_id" : "suggestion_id";
            await client.query(`INSERT INTO publicity_request (${target},publicity_status) VALUES ($1,'Pending')`, [id]);
        }
        await client.query("INSERT INTO attachment (submission_id,attachment_path) SELECT $1,unnest($2::text[])", [id,images]);
    });
    res.status(201).json({ message: "Submission received." });
});

app.get("/api/submissions/mine", requireUser, async (req, res) => {
    const result = await complaintPool.query(
        `SELECT submission_id AS id, submission_type AS type, title, category, submitted_at AS "submittedAt",
                public_requested AS "publicRequested", published_at AS "publishedAt", review_status AS "reviewStatus",
                publicity_decision AS "publicityDecision", publicity_decline_reason AS "publicityReason",
                submission_decline_reason AS "submissionReason"
                , processing_status AS "processingStatus", resolution_details AS resolution,
                first_image AS "firstImage", image_count AS "imageCount", reactions, votes, ${submissionEngagement()}
         FROM submission_summary v WHERE account_id = $1 ORDER BY submitted_at DESC, submission_id DESC`,
        [req.session.auth!.accountId]
    );
    res.json(result.rows);
});

app.get("/api/submissions/mine/:id", requireUser, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
        res.status(404).json({ message: "Submission not found." });
        return;
    }
    const result = await complaintPool.query(
        `SELECT v.description, v.title, v.category, v.submission_type AS type, v.submitted_at AS "submittedAt",
            original.availability_status AS visibility, v.reactions,
            CASE WHEN v.review_status = 'Approved' AND v.processing_status = 'Pending' THEN 'Under Authoritative Review'
                 ELSE coalesce(v.processing_status, v.review_status) END AS status,
            ARRAY(SELECT btrim(attachment_path) FROM attachment WHERE submission_id=$1
                AND nullif(btrim(attachment_path),'') IS NOT NULL ORDER BY attachment_id) AS images,
            CASE WHEN original.availability_status='Public' AND v.review_status='Approved' AND v.submission_type='Suggestion' THEN
                (SELECT json_build_object('average',round(avg(rating_value),1),'count',count(rating_value))
                 FROM rating WHERE suggestion_id=$1) END AS rating,
            (SELECT json_build_object('id',information_id,'message',request_message,
                'deadline',requested_time + interval '168 hours')
             FROM additional_information WHERE complaint_id=$1 AND response_message IS NULL
             ORDER BY requested_time DESC NULLS LAST, information_id DESC LIMIT 1) AS request,
            (SELECT json_agg(events ORDER BY (events.status='Submitted'), events.at DESC NULLS LAST, events.sequence DESC)
             FROM (
                SELECT 'Submitted' AS status, v.submitted_at AS at, NULL::text AS remark, 0 AS sequence
                WHERE NOT EXISTS (SELECT 1 FROM status_history WHERE submission_id=$1 AND status='Submitted')
                UNION ALL
                SELECT h.status,h.changed_time,CASE h.status WHEN 'Declined' THEN original.declined_reason
                    WHEN 'Solved' THEN v.resolution_details END,h.history_id
                FROM status_history h WHERE h.submission_id=$1
                UNION ALL
                SELECT v.review_status,original.approved_time,
                    CASE WHEN v.review_status='Declined' THEN original.declined_reason END,0
                WHERE v.review_status IN ('Approved','Declined') AND NOT EXISTS
                    (SELECT 1 FROM status_history WHERE submission_id=$1 AND status=v.review_status)
                UNION ALL
                SELECT 'Additional Information Required',i.requested_time,NULL,i.information_id
                FROM additional_information i WHERE complaint_id=$1 AND NOT EXISTS
                    (SELECT 1 FROM status_history WHERE submission_id=$1 AND changed_time=i.requested_time
                     AND status IN ('Incomplete','Additional Information Required'))
             ) events) AS history
         FROM submission_summary v JOIN submission original USING (submission_id)
         WHERE v.submission_id=$1 AND v.account_id=$2`,
        [id, req.session.auth!.accountId]
    );
    if (!result.rows[0]) {
        res.status(404).json({ message: "Submission not found." });
        return;
    }
    res.json(result.rows[0]);
});

app.use(express.json());
app.post("/api/submissions/mine/:id/respond", requireUser, async (req, res) => {
    if (req.get("Origin") !== frontendOrigin) return res.sendStatus(403);
    const id = Number(req.params.id);
    const { requestId, message } = req.body ?? {};
    if (![id, requestId].every(n => Number.isInteger(n) && n > 0 && n <= 2147483647) ||
        typeof message !== "string" || !message.trim()) return res.sendStatus(400);
    const saved = await inTransaction(async client => {
        const result = await client.query(`UPDATE additional_information i SET response_message=$4, provided_by=$3
            FROM submission s WHERE i.information_id=$2 AND i.complaint_id=$1 AND s.submission_id=i.complaint_id
            AND s.submitted_by=$3 AND i.response_message IS NULL
            AND now() <= i.requested_time + interval '168 hours'`, [id,requestId,req.session.auth!.accountId,message.trim()]);
        if (!result.rowCount) return false;
        await client.query(`INSERT INTO status_history (submission_id,status,changed_time)
            VALUES ($1,'Additional Information Submitted',now())`, [id]);
        return true;
    });
    res.sendStatus(saved ? 204 : 409);
});

app.post("/api/auth/register", async (req: Request, res: Response) => {
    const body: unknown = req.body;

    const registrationData = validateRegistration(body);

    if (registrationData === null) {
        res.status(400).json({
            status: false,
            message: "Invalid registration information."
        });

        return;
    }

    try {
        const hashedPassword = await hashPassword(registrationData.password);

        await complaintPool.query(
            `WITH registered AS (INSERT INTO account (username,password_hash) VALUES ($1,$2) RETURNING acc_id)
             INSERT INTO normal_user (user_id) SELECT acc_id FROM registered`,
            [registrationData.username, hashedPassword]
        );

        res.status(201).json({
            status: true,
            message: "User registered successfully."
        });
    }
    catch (error) {

        if (error instanceof Error && "code" in error && error.code === "23505" && "constraint" in error && error.constraint === "uq_account_username_ci") {
            res.status(409).json({
                status: false,
                message: "Username already exists."
            });

            return;
        }

        res.status(500).json({
            status: false,
            message: "Registration failed due to an error."
        });
    }
});


app.post("/api/auth/login", async (req: Request, res: Response) => {

    res.set("Cache-Control", "no-store");

    if (req.get("Origin") !== frontendOrigin) {
        res.status(403).json({
            status: false,
            message: "Request origin is not permitted."
        });

        return;
    }

    const body: unknown = req.body;

    const loginData = validateRegistration(body);

    if (loginData === null) {
        res.status(400).json({
            status: false,
            message: "Invalid login information."
        });

        return;
    }

    try {

        const result = await complaintPool.query<AccountRecord>(
            `SELECT acc_id, username, password_hash, acc_status, role
            FROM account
            WHERE LOWER(username COLLATE "C") =
                LOWER($1::text COLLATE "C")`,
            [loginData.username]
        );

        const account = result.rows[0];

        if (account === undefined) {
            res.status(401).json({
                status: false,
                message: "Invalid username or password."
            });

            return;
        }

        const isPasswordValid = await verifyPassword(
            account.password_hash,
            loginData.password
        );

        if (!isPasswordValid) {
            res.status(401).json({
                status: false,
                message: "Invalid username or password."
            });

            return;
        }

        if (!account.acc_status) {
            res.status(403).json({
                status: false,
                message: "Your account has been deactivated."
            });

            return;
        }

        req.session.regenerate((error) => {

            if (error) {
                res.status(500).json({
                    status: false,
                    message: "Unable to create session."
                });

                return;
            }

            req.session.auth = {
                accountId: account.acc_id,
                username: account.username,
                role: account.role,
                expiresAt: Date.now() + sessionDuration
            };

            req.session.save((error) => {

                if (error) {
                    delete req.session.auth;

                    req.session.destroy(() => {
                        res.clearCookie(sessionCookieName, {
                            path: "/"
                        });

                        res.status(500).json({
                            status: false,
                            message: "Unable to save session."
                        });
                    });

                    return;
                }

                res.status(200).json({
                    status: true,
                    message: "Login successful.",
                    account: {
                        accountId: account.acc_id,
                        username: account.username,
                        role: account.role
                    }
                });
            });
        });

    } catch (error) {
        res.status(500).json({
            status: false,
            message: "Login failed due to an error."
        });
    }
});


app.get("/api/auth/session", (req: Request, res: Response) => {

    res.set("Cache-Control", "no-store");

    const auth = req.session.auth;

    if (auth === undefined) {
        res.status(401).json({
            status: false,
            message: "Authentication required."
        });

        return;
    }

    if (Date.now() >= auth.expiresAt) {

        req.session.destroy((error) => {

            if (error) {
                res.status(500).json({
                    status: false,
                    message: "Unable to destroy expired session."
                });

                return;
            }

            res.clearCookie(sessionCookieName, {
                path: "/"
            });

            res.status(401).json({
                status: false,
                message: "Session has expired."
            });
        });

        return;
    }

    res.status(200).json({
        status: true,
        message: "Session is valid.",
        account: {
            accountId: auth.accountId,
            username: auth.username,
            role: auth.role
        }
    });
});


function requireRole(role: AccountRole) {
    return (req: Request, res: Response, next: NextFunction) => {
        res.set("Cache-Control", "no-store");
        const auth = req.session.auth;
        if (!auth || Date.now() >= auth.expiresAt) {
            res.status(401).json({ message: "Please log in." });
            return;
        }
        if (auth.role !== role) {
            res.status(403).json({ message: "Access denied." });
            return;
        }
        next();
    };
}

const requireAuthoritative = requireRole("Authoritative");
app.get("/api/authoritative/submissions", requireAuthoritative, async (_req, res) => {
    const result = await complaintPool.query(`SELECT s.submission_id AS id, submission_type AS type,
        s.title, s.description, submitted_at AS "submittedAt", processing_status AS status,
        priority, resolution_details AS resolution,
        s.first_image AS "firstImage", s.image_count AS "imageCount",
        s.category, original.availability_status AS visibility, s.reactions,
        CASE WHEN original.availability_status='Public' AND submission_type='Suggestion' THEN
            (SELECT json_build_object('average',round(avg(rating_value),1),'count',count(rating_value))
             FROM rating WHERE suggestion_id=s.submission_id) END AS rating
        FROM submission_summary s JOIN submission original ON original.submission_id=s.submission_id
        WHERE review_status='Approved' ORDER BY submitted_at, s.submission_id`);
    res.json(result.rows);
});

app.get("/api/authoritative/submissions/:id/images", requireAuthoritative, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1 || id > 2147483647) return res.sendStatus(400);
    const { rows } = await complaintPool.query(`SELECT btrim(attachment_path) AS src
        FROM attachment JOIN submission USING (submission_id)
        WHERE submission_id=$1 AND moderation_status='Approved' AND nullif(btrim(attachment_path),'') IS NOT NULL
        ORDER BY attachment_id`, [id]);
    res.json(rows.map(row => row.src));
});

app.post("/api/authoritative/submissions/:id/status", requireAuthoritative, async (req, res) => {
    if (req.get("Origin") !== frontendOrigin) return res.sendStatus(403);
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1 || id > 2147483647) return res.sendStatus(404);
    const { status, resolution } = req.body ?? {};
    if (!["In Progress", "Solved", "Completed", "Closed", "Noted"].includes(status)) return res.sendStatus(400);
    if (status === "Solved" && (typeof resolution !== "string" || !resolution.trim()))
        return res.status(400).json({ message: "Enter how the complaint was resolved." });
    const saved = await inTransaction(async client => {
        const locked = await client.query("SELECT submission_id FROM submission WHERE submission_id=$1 AND moderation_status='Approved' FOR UPDATE", [id]);
        if (!locked.rowCount) return false;
        const { rows: [item] } = await client.query("SELECT submission_type, processing_status FROM submission_summary WHERE submission_id=$1", [id]);
        const complaint = item.submission_type === "Complaint";
        if (!complaint && item.submission_type !== "Suggestion") return false;
        const complete = complaint ? "Solved" : "Completed";
        const valid = item.processing_status === "Pending" && ["Noted","In Progress",complete,"Closed"].includes(status)
            || item.processing_status === "In Progress" && [complete,"Closed"].includes(status);
        if (!valid) return false;
        if (status === "Solved") await client.query("UPDATE complaint SET resolution_details=$2 WHERE submission_id=$1", [id, resolution.trim()]);
        await client.query("UPDATE submission SET authoritative_id=$2 WHERE submission_id=$1", [id, req.session.auth!.accountId]);
        await client.query("INSERT INTO status_history (submission_id,status,changed_time) VALUES ($1,$2,now())", [id,status]);
        return true;
    });
    if (!saved) return res.status(409).json({ message: "This action is no longer available. Refresh the dashboard." });
    res.json({ message: "Status updated." });
});

app.get("/api/moderator/submissions", requireModerator, async (_req, res) => {
    const result = await complaintPool.query(`SELECT submission_id AS id, title, submission_type AS type,
        category, submitted_at AS "submittedAt", public_requested AS "publicRequested",
        first_image AS "firstImage", image_count AS "imageCount"
        FROM submission_summary WHERE review_status = 'Pending' ORDER BY submitted_at DESC, submission_id DESC`);
    res.json(result.rows);
});

app.get("/api/moderator/submissions/:id", requireModerator, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1 || id > 2147483647) return res.sendStatus(404);
    const result = await complaintPool.query(`SELECT description,
        ARRAY(SELECT attachment_path FROM attachment WHERE submission_id=$1 ORDER BY attachment_id) AS images FROM submission
        WHERE submission_id = $1 AND moderation_status = 'Pending'`, [id]);
    if (!result.rows.length) return res.status(404).json({ message: "Submission is no longer available for review." });
    res.json(result.rows[0]);
});

app.post("/api/moderator/submissions/:id/review", requireModerator, async (req, res) => {
    if (req.get("Origin") !== frontendOrigin) return res.sendStatus(403);
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1 || id > 2147483647) return res.sendStatus(404);
    const { submission, publicity = null } = req.body ?? {};
    const publicityReason = typeof req.body?.publicityReason === "string" ? req.body.publicityReason.trim() : "";
    const submissionReason = typeof req.body?.submissionReason === "string" ? req.body.submissionReason.trim() : "";
    const decisions = ["Approved", "Declined"];
    if (!decisions.includes(submission) || (publicity !== null && !decisions.includes(publicity))) {
        return res.status(400).json({ message: "Choose a valid review decision." });
    }
    if (publicity === "Declined" && !publicityReason) {
        return res.status(400).json({ message: "Enter a reason for declining public display." });
    }
    if (submission === "Declined" && !submissionReason) {
        return res.status(400).json({ message: "Enter a reason for declining the submission." });
    }
    const saved = await inTransaction(async client => {
        const result = await client.query(`UPDATE submission SET moderation_status = $2::text, declined_reason = $3,
            moderator_id = $4, approved_time = CASE WHEN $2 = 'Approved' THEN now() END,
            availability_status = CASE WHEN $2 = 'Approved' AND (
                $5::text = 'Approved' OR EXISTS (SELECT 1 FROM feedback WHERE submission_id = $1)
            ) THEN 'Public' ELSE 'Private' END
            WHERE submission_id = $1 AND moderation_status = 'Pending'
            AND EXISTS (SELECT 1 FROM publicity_request WHERE complaint_id = $1 OR suggestion_id = $1) = ($5::text IS NOT NULL)`,
            [id, submission, submission === "Declined" ? submissionReason : null, req.session.auth!.accountId, publicity]);
        if (!result.rowCount) return false;
        if (publicity) await client.query(`UPDATE publicity_request SET publicity_status=$2, decision_reason=$3
            WHERE request_id=(SELECT max(request_id) FROM publicity_request WHERE complaint_id=$1 OR suggestion_id=$1)`,
            [id,publicity,publicity === "Declined" ? publicityReason : null]);
        await client.query("INSERT INTO status_history (submission_id,status,changed_time) VALUES ($1,$2,now())",[id,submission]);
        return true;
    });
    if (!saved) return res.status(409).json({ message: "Review could not be saved. Refresh the queue and check the publicity choice." });
    res.json({ message: "Review saved." });
});

const engagementTargets = {
    complaint: { table: "agreement", column: "agreement_type", choices: ["agree", "disagree"] },
    rating: { table: "rating", column: "rating_value", choices: ["1", "2", "3", "4", "5"] },
    feedback: { table: "reaction", column: "reaction_type", choices: ["like", "love", "support", "celebrate"] },
    announcement: { table: "reaction", column: "reaction_type", choices: ["like", "love", "support", "celebrate"] },
    notice: { table: "reaction", column: "reaction_type", choices: ["like", "love", "support", "celebrate"] }
};
type EngagementKind = keyof typeof engagementTargets;

// Both reads and saves return the same totals and the signed-in user's selection.
function engagementQuery(kind: EngagementKind, targetId: string, userId: string) {
    const { table, column, choices } = engagementTargets[kind];
    const target = kind === "rating" ? "suggestion" : kind;
    const normalized = table === "reaction" ? `CASE lower(btrim(${column}))
        WHEN '👍' THEN 'like' WHEN '❤️' THEN 'love' WHEN '❤' THEN 'love' WHEN '♥' THEN 'love'
        WHEN '♥️' THEN 'love' WHEN '🤝' THEN 'support' WHEN '🎉' THEN 'celebrate'
        ELSE lower(btrim(${column})) END` : `lower(btrim(${column}::text))`;
    const counts = choices.map(choice => `count(*) FILTER (WHERE value='${choice}')`).join(", ");
    return `(SELECT json_build_object('counts', json_build_array(${counts}),
        'selected', (array_agg(value ORDER BY entry_id DESC) FILTER (WHERE user_id=${userId}))[1]
        ${kind === "rating" ? ", 'average', round(avg(value::int),1), 'total', count(value)" : ""})
        FROM (SELECT ${normalized} AS value, user_id, ${table}_id AS entry_id
              FROM ${table} WHERE ${target}_id=${targetId}) entries)`;
}

function submissionEngagement() {
    return `CASE WHEN published_at IS NOT NULL THEN CASE submission_type
        WHEN 'Complaint' THEN ${engagementQuery("complaint","v.submission_id","$1")}
        WHEN 'Feedback' THEN ${engagementQuery("feedback","v.submission_id","$1")}
        END END AS engagement,
        CASE WHEN published_at IS NOT NULL AND submission_type='Suggestion'
        THEN ${engagementQuery("rating","v.submission_id","$1")} END AS "ratingEngagement"`;
}

app.put("/api/engagement/:kind/:id", requireUser, async (req, res) => {
    if (req.get("Origin") !== frontendOrigin) return res.sendStatus(403);
    if (typeof req.params.kind !== "string" || !Object.hasOwn(engagementTargets, req.params.kind)) return res.sendStatus(404);
    const kind = req.params.kind as EngagementKind;
    const id = Number(req.params.id);
    const targetType = kind === "rating" ? "suggestion" : kind;
    const userId = req.session.auth!.accountId;
    const choice = req.body?.choice;
    const { table, column, choices } = engagementTargets[kind];
    if (!Number.isInteger(id) || id < 1 || id > 2147483647 || (choice !== null && !choices.includes(choice))) {
        return res.sendStatus(400);
    }
    const engagement = await inTransaction(async client => {
        const bulletin = kind === "announcement" || kind === "notice";
        const target = bulletin
            ? `SELECT 1 FROM ${kind} WHERE ${kind}_id=$1 AND availability_status='Published' AND created_time <= now() FOR UPDATE`
            : `SELECT 1 FROM submission JOIN submission_summary v USING(submission_id)
               WHERE submission_id=$1 AND lower(v.submission_type)=$2 AND v.published_at IS NOT NULL FOR UPDATE OF submission`;
        const visible = await client.query(target, bulletin ? [id] : [id,targetType]);
        if (!visible.rowCount) return null;
        await client.query(`DELETE FROM ${table} WHERE ${targetType}_id=$1 AND user_id=$2`, [id,userId]);
        if (choice !== null) await client.query(`INSERT INTO ${table} (${targetType}_id,user_id,${column}) VALUES ($1,$2,$3)`, [id,userId,choice]);
        const result = await client.query(`SELECT ${engagementQuery(kind,"$1","$2")} AS engagement`, [id,userId]);
        return result.rows[0].engagement;
    });
    if (!engagement) return res.sendStatus(404);
    res.json(engagement);
});

app.get(["/api/announcements", "/api/notices"], requireUser, async (req: Request, res: Response) => {
    const limit = req.query.latest === "true" ? 1 : null;
    const kind = req.path.toLowerCase().replace(/\/$/, "") === "/api/notices" ? "notice" : "announcement";
    const result = await complaintPool.query(
        `SELECT ${kind}_id AS id, title, description, image_path AS "imageUrl",
                created_time AS "publishedAt", ${engagementQuery(kind,kind+"."+kind+"_id","$2")} AS engagement
         FROM ${kind}
         WHERE availability_status = 'Published' AND created_time <= CURRENT_TIMESTAMP
         ORDER BY created_time DESC, id DESC
         LIMIT $1`,
        [limit,req.session.auth!.accountId]
    );
    res.json(result.rows);
});

const publicReportEligibility = `v.account_id <> $1 AND NOT EXISTS (
    SELECT 1 FROM report WHERE submission_id=v.submission_id AND submitted_by=$1
) AS "canReport"`;

app.get("/api/submissions/public/:id", requireUser, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1 || id > 2147483647) return res.sendStatus(404);
    const { rows } = await complaintPool.query(`SELECT submission_id AS id, submission_type AS type,
        title, description, category, submitted_at AS "submittedAt", ${publicReportEligibility},
        ARRAY(SELECT btrim(attachment_path) FROM attachment WHERE submission_id=$2
            AND nullif(btrim(attachment_path),'') IS NOT NULL ORDER BY attachment_id) AS images,
        ${submissionEngagement()} FROM submission_summary v WHERE submission_id=$2 AND published_at IS NOT NULL`,
        [req.session.auth!.accountId,id]);
    if (!rows.length) return res.sendStatus(404);
    res.json(rows[0]);
});

app.post("/api/submissions/public/:id/report", requireUser, async (req, res) => {
    if (req.get("Origin") !== frontendOrigin) return res.sendStatus(403);
    const id = Number(req.params.id);
    const reason = req.body?.reason;
    if (!Number.isInteger(id) || id < 1 || id > 2147483647 || typeof reason !== "string" || !reason.trim()) return res.sendStatus(400);
    const userId = req.session.auth!.accountId;
    const status = await inTransaction(async client => {
        const visible = await client.query(`SELECT 1 FROM submission s JOIN submission_summary v USING(submission_id)
            WHERE submission_id=$1 AND v.account_id <> $2 AND published_at IS NOT NULL FOR UPDATE OF s`, [id,userId]);
        if (!visible.rowCount) return 404;
        const saved = await client.query(`INSERT INTO report(submission_id,submitted_by,reason,report_status)
            SELECT $1,$2,$3,'Pending' WHERE NOT EXISTS (SELECT 1 FROM report WHERE submission_id=$1 AND submitted_by=$2)`,
            [id,userId,reason.trim()]);
        return saved.rowCount ? 201 : 409;
    });
    res.sendStatus(status);
});

app.get("/api/submissions/public", requireUser, async (req: Request, res: Response) => {
    const result = await complaintPool.query(
        `SELECT submission_id AS id, submission_type AS type, title, description,
                published_at AS "publishedAt", first_image AS "firstImage", image_count AS "imageCount", reactions, votes,
                ${submissionEngagement()}, ${publicReportEligibility}
         FROM submission_summary v
         WHERE published_at IS NOT NULL
         ORDER BY published_at DESC, submission_id DESC`, [req.session.auth!.accountId]
    );
    res.json(result.rows);
});

app.post("/api/auth/logout", (req: Request, res: Response) => {

    res.set("Cache-Control", "no-store");

    if (req.get("Origin") !== frontendOrigin) {
        res.status(403).json({
            status: false,
            message: "Request origin is not permitted."
        });

        return;
    }

    req.session.destroy((error) => {

        if (error) {
            res.status(500).json({
                status: false,
                message: "Unable to log out."
            });

            return;
        }

        res.clearCookie(sessionCookieName, {
            path: "/"
        });

        res.status(200).json({
            status: true,
            message: "Logout successful."
        });
    });
});



app.get("/", (req: Request, res: Response) => {
    res.status(200).send("Route is working!");
});

app.post("/test", (req : Request, res: Response) => {
    res.status(200).json({
        message: "Test route is working!",
        status: true
    });
});

app.get("/test", (req : Request, res: Response) => {
    res.status(200).json({
        message: "Test route is working!",
        status: true
    });
});

app.use((error: unknown, req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
        next(error);
        return;
    }

    if (error instanceof Error && "status" in error) {
        if (error.status === 400) {
            res.status(400).json({
                status: false,
                message: "Invalid registration information."
            });

            return;
        }

        if (error.status === 413) {
            res.status(413).json({
                status: false,
                message: "Request body is too large."
            });

            return;
        }

        if (error.status === 415) {
            res.status(415).json({
                status: false,
                message: "Unsupported request format."
            });

            return;
        }
    }

    res.status(500).json({
        status: false,
        message: "Internal server error."
    });
});


async function startServer(): Promise<void> {
    await verifyComplaintDatabase();
    await setupDomain();
    app.listen(appPort, appHost, (error) => {
        if (error) {
            throw error;
        }

        console.log(`Server running at http://${appHost}:${appPort}`);
    });
}

startServer().catch((error: unknown) => {
    if (error instanceof Error) {
        console.error("Backend startup failed:", error.message);
    } else {
        console.error("Backend startup failed.");
    }

    process.exit(1);
});
