import express from "express";
import { readFile } from "node:fs/promises";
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


app.post("/api/submissions", requireUser, express.json({ limit: "9mb" }), async (req, res) => {
    if (req.get("Origin") !== frontendOrigin) {
        res.status(403).json({ message: "Request origin is not permitted." });
        return;
    }
    const { type, category, title, description, publicRequested, images } = req.body ?? {};
    const categories = ["Academic Services", "Facilities and Maintenance", "IT Services", "Student Services", "Other"];
    if (!["Complaint", "Feedback", "Suggestion"].includes(type) || !categories.includes(category) ||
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
            res.status(400).json({ message: "Choose JPEG or PNG images up to 2 MB each." });
            return;
        }
    }
    await complaintPool.query(
        `INSERT INTO submission (account_id, submission_type, category, title, description, public_requested, images)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [req.session.auth!.accountId, type, category, title.trim(), description.trim(), publicRequested, images]
    );
    res.status(201).json({ message: "Submission received." });
});

app.get("/api/submissions/mine", requireUser, async (req, res) => {
    const result = await complaintPool.query(
        `SELECT submission_id AS id, submission_type AS type, title, category, submitted_at AS "submittedAt",
                public_requested AS "publicRequested", published_at AS "publishedAt"
         FROM submission WHERE account_id = $1 ORDER BY submitted_at DESC, submission_id DESC`,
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
        `SELECT description, images FROM submission WHERE submission_id = $1 AND account_id = $2`,
        [id, req.session.auth!.accountId]
    );
    if (!result.rows[0]) {
        res.status(404).json({ message: "Submission not found." });
        return;
    }
    res.json(result.rows[0]);
});

app.use(express.json());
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
            "INSERT INTO account (username, password_hash) VALUES ($1, $2)",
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


function requireUser(req: Request, res: Response, next: NextFunction) {
    res.set("Cache-Control", "no-store");
    const auth = req.session.auth;
    if (!auth || Date.now() >= auth.expiresAt) {
        res.status(401).json({ message: "Please log in." });
        return;
    }
    if (auth.role !== "User") {
        res.status(403).json({ message: "Access denied." });
        return;
    }
    next();
}

app.get(["/api/announcements", "/api/notices"], requireUser, async (req: Request, res: Response) => {
    const limit = req.query.latest === "true" ? 1 : null;
    const kind = req.path.toLowerCase().replace(/\/$/, "") === "/api/notices" ? "notice" : "announcement";
    const result = await complaintPool.query(
        `SELECT announcement_id AS id, title, description, image_url AS "imageUrl",
                published_at AS "publishedAt"
         FROM announcement
         WHERE kind = $2 AND published_at <= CURRENT_TIMESTAMP
         ORDER BY published_at DESC, announcement_id DESC
         LIMIT $1`,
        [limit, kind]
    );
    res.json(result.rows);
});

app.get("/api/submissions/public", requireUser, async (_req: Request, res: Response) => {
    const result = await complaintPool.query(
        `SELECT submission_id AS id, submission_type AS type, title, description,
                published_at AS "publishedAt"
         FROM submission
         WHERE public_requested AND published_at IS NOT NULL
         ORDER BY published_at DESC, submission_id DESC`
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
    const schema = await readFile(new URL("../sql/submission.sql", import.meta.url), "utf8");
    await complaintPool.query(schema);
    await complaintPool.query(await readFile(new URL("../sql/announcement.sql", import.meta.url), "utf8"));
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
