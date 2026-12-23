import express from "express";
import cors from "cors";
import session from "express-session";
import dotenv from "dotenv";

import { complaintPool, verifyComplaintDatabase } from "./database.ts";
import { validateRegistration } from "./validation/registration.ts";
import { hashPassword, verifyPassword } from "./utils/password.ts";
import { randomBytes } from "node:crypto";

import type { Request, Response, NextFunction } from "express";

dotenv.config();

type AccountRole = "User" | "Moderator" | "Authoritative" | "Administrator";

declare module "express-session" {
    interface SessionData {
        acc_id?: number;
    }
}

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
const sessionDuration = 60 * 60 * 1000;

app.use(cors({
    origin: frontendOrigin,
    credentials: true
}));

app.use(express.json());

//session creation

app.use(session({
    secret: randomBytes(32).toString("hex"),
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: sessionDuration
    }
}));

function requireRole(allowedRole: AccountRole) {

    return async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {

        if (!req.session.acc_id) {

            res.status(401).json({
                message: "Not authenticated"
            });

            return;
        }

        try {

            const result = await complaintPool.query(
                `SELECT role, acc_status
                 FROM account
                 WHERE acc_id = $1`,
                [req.session.acc_id]
            );

            const account = result.rows[0];

            if (
                !account ||
                !account.acc_status ||
                account.role !== allowedRole
            ) {

                res.status(403).json({
                    message: "Access denied"
                });

                return;
            }

            next();

        } catch (error) {

            console.error(error);

            res.status(500).json({
                message: "Internal server error"
            });

        }

    };

};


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

                    account: {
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

});


app.post("/api/submit", async (req: Request, res: Response) => {
    const body: unknown = req.body;
})


app.get("/api/auth/me", async (req, res) => {

    if(!req.session.acc_id) {

        return res.status(401).json({
            success: false,
            message: "Not authenticated"
        });
    }

    try{

        const result = await complaintPool.query(
            `SELECT acc_id, username, role, acc_status
             FROM account
             WHERE acc_id = $1`,
            [req.session.acc_id]
        );

        const account = result.rows[0];

        if(!account || !account.acc_status) {

            return res.status(403).json({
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
    }

    catch(error) {

        console.error("Authentication error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
});


app.post("/api/auth/logout", (req,res) => {
    req.session.destroy((error) => {

        if(error) {
            return res.status(500).json({
                success: false,
                message: "Logout Failed"
            });
        }

        res.clearCookie("connect.sid", {
            path: "/",
            httpOnly: true,
            secure: false,
            sameSite: "lax"
        });

        return res.status(200).json({
            success: true,
            message: "Logout successful"
        });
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