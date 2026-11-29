import express from "express";
import cors from "cors";

import { complaintPool, verifyComplaintDatabase } from "./database.ts";
import { validateRegistration } from "./validation/registration.ts";
import { hashPassword } from "./utils/password.ts";

import type { Request, Response, NextFunction } from "express";

const app = express();

app.use(cors({
    origin: "http://localhost:5173"
}))

app.use(express.json());
const appPort : number = 3000;
const appHost : string = "127.0.0.1";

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