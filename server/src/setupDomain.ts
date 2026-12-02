import { readFile } from "node:fs/promises";
import type { PoolClient } from "pg";
import { complaintPool } from "./database.ts";

export async function inTransaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await complaintPool.connect();
    try {
        await client.query("BEGIN");
        const result = await work(client);
        await client.query("COMMIT");
        return result;
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
}

export async function setupDomain() {
    await inTransaction(async client => {
        const run = async (file: string) => client.query(await readFile(new URL("../sql/" + file, import.meta.url), "utf8"));
        await client.query("SET LOCAL search_path TO public");
        await client.query("SELECT pg_advisory_xact_lock(6241001)");
        const { rows: [tables] } = await client.query(`SELECT to_regclass('normal_user') AS target,
            to_regclass('submission') AS submissions, to_regclass('announcement') AS announcements`);
        if (!tables.target) {
            const legacy = tables.submissions || tables.announcements;
            if (legacy) {
                // Bring earlier versions of the two legacy tables up to their final column layout.
                await run("submission.sql");
                await run("announcement.sql");
                await client.query("CREATE SCHEMA legacy_domain");
                await client.query("ALTER TABLE submission SET SCHEMA legacy_domain");
                await client.query("ALTER TABLE announcement SET SCHEMA legacy_domain");
            }
            await run("relational_schema.sql");
            if (legacy) await run("migrate_legacy.sql");
        }
        for (const [table, role] of [["normal_user","User"], ["moderator","Moderator"],
            ["authoritative","Authoritative"], ["administrator","Administrator"]]) {
            await client.query(`INSERT INTO ${table} (user_id) SELECT acc_id FROM account WHERE role = $1 ON CONFLICT DO NOTHING`, [role]);
        }
        await client.query(`ALTER TABLE publicity_request ADD COLUMN IF NOT EXISTS
            suggestion_id integer REFERENCES suggestion(submission_id)`);
        await run("submission_view.sql");
    });
}
