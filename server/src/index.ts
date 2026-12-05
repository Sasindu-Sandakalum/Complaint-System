import express from "express";
import cors from "cors";
import session from "express-session";
import dotenv from "dotenv";

import { complaintPool, verifyComplaintDatabase } from "./database.ts";
import { validateRegistration } from "./validation/registration.ts";
import { hashPassword, verifyPassword } from "./utils/password.ts";
import { randomBytes } from "node:crypto";

import type { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import { Pool } from "pg";

dotenv.config();

type AccountRole = "User" | "Moderator" | "Authoritative" | "Administrator";

type AccountRecord = {
    acc_id: number;
    password_hash: string;
    acc_status: boolean;
    role: AccountRole;
};

declare module "express-session" {
    interface SessionData {
        auth?: {
            accountId: number,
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
}));

app.use(express.json());

//session creation

app.use(session({
    // name: sessionCookieName,
    secret: randomBytes(32).toString("hex"),
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: "strict",
        // path: "/"
        maxAge: sessionDuration
    }
}));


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


app.post("/api/login", async (req, res) => {

    try{
        const {username, password} = req.body;

        if(!username || !password) {
            return res.status(400).json({
                success: false,
                message: "Username and password are required"
            });
        }

        if(typeof username !== "string" || typeof password !== "string"){
            return res.status(401).json({
                success: false,
                message: "Invalid username or password"
            });
        }

        const result = await complaintPool.query(
            `SELECT acc_id, username, password_hash, role, acc_status
            FROM account
            WHERE username = $1`,
            [username.trim()]
        );

        if(result.rows.length === 0){
            return res.status(401).json({
                success: false,
                message: "Invalid username or password"
            });
        };

        const account = result.rows[0];

        const isPasswordValid = await verifyPassword(
            account.password_hash,
            password
        );

        if(!isPasswordValid){
            return res.status(401).json({
                success: false,
                message: "Invalid username or password"
            });
        }

        if(!account.acc_status) {
            return res.status(403).json({
                success: false,
                message: "Your account is disabled"
            });
        }

        req.session.regenerate((error) => {

            if(error) {
                return res.status(500).json({
                    success: false,
                    message: "Unable to create session"
                });
            }

            req.session.acc_id = account.acc_id;

            req.session.save((error) => {

                if (error) {
                    return res.status(500).json({
                        success: false,
                        message: "Unable to save session"
                    });
                }

                return res.status(200).json({
                    success: true,
                    message: "Login successful",
                    user: {
                        acc_id: account.acc_id,
                        username: account.username,
                        role: account.role
                    }
                });
            });
        });

    } catch(error) {
        console.error("Login error : ", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }

    
})


// app.post("/api/auth/login", async (req: Request, res: Response) => {

//     res.set("Cache-Control", "no-store");

//     if (req.get("Origin") !== frontendOrigin) {
//         res.status(403).json({
//             status: false,
//             message: "Request origin is not permitted."
//         });

//         return;
//     }

//     const body: unknown = req.body;

//     const loginData = validateRegistration(body);

//     if (loginData === null) {
//         res.status(400).json({
//             status: false,
//             message: "Invalid login information."
//         });

//         return;
//     }

//     try {

//         const result = await complaintPool.query<AccountRecord>(
//             `SELECT acc_id, password_hash, acc_status, role
//             FROM account
//             WHERE LOWER(username COLLATE "C") =
//                 LOWER($1::text COLLATE "C")`,
//             [loginData.username]
//         );

//         const account = result.rows[0];

//         if (account === undefined) {
//             res.status(401).json({
//                 status: false,
//                 message: "Invalid username or password."
//             });

//             return;
//         }

//         const isPasswordValid = await verifyPassword(
//             account.password_hash,
//             loginData.password
//         );

//         if (!isPasswordValid) {
//             res.status(401).json({
//                 status: false,
//                 message: "Invalid username or password."
//             });

//             return;
//         }

//         if (!account.acc_status) {
//             res.status(403).json({
//                 status: false,
//                 message: "Your account has been deactivated."
//             });

//             return;
//         }

//         req.session.regenerate((error) => {

//             if (error) {
//                 res.status(500).json({
//                     status: false,
//                     message: "Unable to create session."
//                 });

//                 return;
//             }

//             req.session.auth = {
//                 accountId: account.acc_id,
//                 role: account.role,
//                 expiresAt: Date.now() + sessionDuration
//             };

//             req.session.save((error) => {

//                 if (error) {
//                     delete req.session.auth;

//                     req.session.destroy(() => {
//                         res.clearCookie(sessionCookieName, {
//                             path: "/"
//                         });

//                         res.status(500).json({
//                             status: false,
//                             message: "Unable to save session."
//                         });
//                     });

//                     return;
//                 }

//                 res.status(200).json({
//                     status: true,
//                     message: "Login successful.",
//                     account: {
//                         accountId: account.acc_id,
//                         role: account.role
//                     }
//                 });
//             });
//         });

//     } catch (error) {
//         res.status(500).json({
//             status: false,
//             message: "Login failed due to an error."
//         });
//     }
// });

app.get("/api/auth/me", async (req,res) => {

    try{
        if(!req.session.acc_id){
            return res.status(401).json({
                message: "Not authenticated"
            });
        }

        const result = await complaintPool.query(
            `SELECT acc_id, username, role, acc_status
            FROM account
            WHERE acc_id = $1`,
            [req.session.acc_id]
        );

        const account = result.rows[0];

        if(!account || account.acc_status){
            return res.status(401).json({
                success: false,
                message: "Account unavailable"
            });
        }

        return res.status(200).json({
            success: true,
            user: {
                acc_id: account.acc_id,
                username: account.username,
                role: account.role
            }
        });

    } catch (error) {
        
        console.error(error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
})


// app.get("/api/auth/session", (req: Request, res: Response) => {

//     res.set("Cache-Control", "no-store");

//     const auth = req.session.auth;

//     if (auth === undefined) {
//         res.status(401).json({
//             status: false,
//             message: "Authentication required."
//         });

//         return;
//     }

//     if (Date.now() >= auth.expiresAt) {

//         req.session.destroy((error) => {

//             if (error) {
//                 res.status(500).json({
//                     status: false,
//                     message: "Unable to destroy expired session."
//                 });

//                 return;
//             }

//             res.clearCookie(sessionCookieName, {
//                 path: "/"
//             });

//             res.status(401).json({
//                 status: false,
//                 message: "Session has expired."
//             });
//         });

//         return;
//     }

//     res.status(200).json({
//         status: true,
//         message: "Session is valid.",
//         account: {
//             accountId: auth.accountId,
//             role: auth.role
//         }
//     });
// });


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