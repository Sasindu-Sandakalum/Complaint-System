import { Pool } from "pg";
import { databasePassword } from "./database.local.ts";

const complaintPool = new Pool({
    host: "127.0.0.1",
    port: 5432,
    database: "complaint_system",
    user: "postgres",
    password: databasePassword,
    max: 10,
    connectionTimeoutMillis: 5000
});

complaintPool.on("error", (error) => {
    console.error("Unexpected database connection error:", error.message);
});

async function verifyComplaintDatabase() : Promise<void> {
    const result = await complaintPool.query<{ database_name: string }>(
        "SELECT current_database() AS database_name"
    );

    if (result.rows[0]?.database_name !== "complaint_system") {
        throw new Error("Connected to an unexpected database.");
    }

    console.log(`Database connection successful : ${result.rows[0].database_name}`);
}

export { complaintPool, verifyComplaintDatabase };