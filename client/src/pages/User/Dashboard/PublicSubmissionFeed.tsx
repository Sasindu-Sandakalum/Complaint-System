import { useEffect, useState } from "react";

export type PublishedSubmission = {
    id: number;
    type: "Complaint" | "Feedback" | "Suggestion";
    title: string;
    description: string;
    publishedAt: string;
};

const pageSize = 3;

export default function PublicSubmissionFeed() {
    const [submissions, setSubmissions] = useState<PublishedSubmission[] | null>(null);
    const [error, setError] = useState("");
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
                    const detailsId = `db-details-${item.id}`;
                    const published = new Date(item.publishedAt).toLocaleString("en-GB");
                    return (
                        <article key={item.id} className="db-card db-submission">
                            <div className="db-card-top">
                                <span className={`db-type db-${type}`}>
                                    <svg className="db-icon" aria-hidden="true"><use href={`#db-i-${type}`} /></svg>
                                    {item.type}
                                </span>
                                <span className="db-id">#{String(item.id).padStart(5, "0")}</span>
                                <div className="db-report">
                                    <button type="button" className="db-icon-button" aria-label={`Report submission ${item.id}`} popoverTarget={`report-${item.id}`}>
                                        <svg className="db-icon" aria-hidden="true"><use href="#db-i-flag" /></svg>
                                    </button>
                                    <div id={`report-${item.id}`} popover="auto" className="db-panel db-report-panel">
                                        <strong>Report submission</strong>
                                        <label htmlFor={`reason-${item.id}`}>Reason for reporting</label>
                                        <textarea id={`reason-${item.id}`} rows={3} />
                                        <button type="button" className="db-small-action" disabled>Submit report</button>
                                    </div>
                                </div>
                            </div>
                            <h2>{item.title}</h2>
                            <p className="db-preview">{item.description}</p>
                            <div className="db-card-meta">
                                <time dateTime={item.publishedAt}>Published {published}</time>
                                <button type="button" className="db-link" aria-haspopup="dialog" aria-controls={detailsId}
                                    {...{ command: "show-modal", commandfor: detailsId }}>Read More</button>
                            </div>
                            <dialog className="db-dialog" id={detailsId} aria-labelledby={`${detailsId}-title`}>
                                <form method="dialog"><button className="db-icon-button" aria-label="Close details">×</button></form>
                                <h2 id={`${detailsId}-title`}>{item.title}</h2>
                                <time dateTime={item.publishedAt}>Published {published}</time>
                                <p>{item.description}</p>
                            </dialog>
                        </article>
                    );
                })}
            </div>
            {submissions.length === 0 && <p className="db-empty">No public submissions yet.</p>}
            {limit < submissions.length && (
                <button type="button" className="db-link" onClick={() => setLimit(current => current + pageSize)}>
                    Load more
                </button>
            )}
        </section>
    );
}
