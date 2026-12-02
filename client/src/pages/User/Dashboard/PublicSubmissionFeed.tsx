import PublicSubmissionDetails, { ReportFlag } from "./PublicSubmissionDetails";
import SubmissionImage from "../../../components/SubmissionImage";
import { SubmissionEngagement, type SubmissionEngagementData } from "../../../components/DashboardEngagement";
import { useEffect, useState } from "react";

export type PublishedSubmission = SubmissionEngagementData & {
    firstImage: string | null; imageCount: number;
    id: number;
    type: "Complaint" | "Feedback" | "Suggestion";
    title: string;
    description: string;
    publishedAt: string; canReport: boolean;
};

const pageSize = 3;

export default function PublicSubmissionFeed() {
    const [submissions, setSubmissions] = useState<PublishedSubmission[] | null>(null);
    const [error, setError] = useState("");
    const [selected, setSelected] = useState<number | null>(null);
    function update(id: number, fields: Partial<PublishedSubmission>) {
        setSubmissions(rows => rows?.map(row => row.id === id ? { ...row, ...fields } : row) ?? null);
    }
    const [limit, setLimit] = useState(pageSize);

    useEffect(() => {
        const controller = new AbortController();
        async function loadFeed() {
            try {
                const response = await fetch("http://127.0.0.1:3000/api/submissions/public", {
                    credentials: "include", signal: controller.signal
                });
                if (controller.signal.aborted) return;
                if (response.status === 401) {
                    window.location.replace("/login");
                    return;
                }
                if (!response.ok) throw new Error("Feed unavailable");
                setSubmissions(await response.json());
            } catch {
                if (!controller.signal.aborted) setError("Unable to load submissions. Please refresh to try again.");
            }
        }
        void loadFeed();
        return () => controller.abort();
    }, []);

    if (error) return <p role="alert">{error}</p>;
    if (submissions === null) return <p role="status">Loading submissions…</p>;

    return (
        <section className="db-stream" aria-label="Public community submissions">
            <div className="db-feed">
                {submissions.slice(0, limit).map(item => {
                    const type = item.type.toLowerCase();
                    const published = new Date(item.publishedAt).toLocaleString("en-GB");
                    return (
                        <article key={item.id} className="db-card db-submission">
                            <div className="db-card-top">
                                <span className={`db-type db-${type}`}>
                                    <svg className="db-icon" aria-hidden="true"><use href={`#db-i-${type}`} /></svg>
                                    {item.type}
                                </span>
                                <span className="db-id">#{String(item.id).padStart(5, "0")}</span>
                                {item.canReport && <ReportFlag id={item.id} context="card" onReported={() => update(item.id, { canReport: false })} />}
                            </div>
                            <h2>{item.title}</h2>
                            <p className="db-preview">{item.description}</p>
                            <SubmissionImage src={item.firstImage} count={item.imageCount} title={item.title} />
                            <SubmissionEngagement item={item} onChange={value => update(item.id, item.type === "Suggestion" ? { ratingEngagement: value } : { engagement: value })} />
                            <footer className="db-submission-footer">
                                <time dateTime={item.publishedAt}>Published {published}</time>
                                <button type="button" className="db-link" aria-haspopup="dialog" onClick={() => setSelected(item.id)}>Read More</button>
                            </footer>
                        </article>
                    );
                })}
            </div>
            {selected !== null && <PublicSubmissionDetails key={selected} id={selected} onClose={() => setSelected(null)}
                onRated={value => update(selected, { ratingEngagement: value })} onReported={() => update(selected, { canReport: false })} />}
            {submissions.length === 0 && <p className="db-empty">No public submissions yet.</p>}
            {limit < submissions.length && (
                <button type="button" className="db-link" onClick={() => setLimit(current => current + pageSize)}>
                    Load more
                </button>
            )}
        </section>
    );
}
