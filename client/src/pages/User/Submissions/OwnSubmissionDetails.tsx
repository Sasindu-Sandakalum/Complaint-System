import { useEffect, useRef, useState } from "react";
import { AttachmentCarousel, ReviewIcon } from "../../Moderator/Dashboard/SubmissionReview";
import SubmissionReactions from "../../../components/SubmissionReactions";
import "../../Moderator/Dashboard/ModeratorDashboard.css";
import "./Submissions.css";
import type { Submission } from "./MySubmissions";

type Details = {
    type: "Complaint" | "Feedback" | "Suggestion"; title: string; category: string | null;
    description: string; submittedAt: string; images: string[]; status: string; visibility: string;
    history: { status: string; at: string | null; remark: string | null }[];
    request: { id: number; message: string; deadline: string | null } | null;
    reactions: number[] | null; rating: { average: number | null; count: number } | null;
};

const formatter = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Asia/Colombo" });

function historyFromSummary(submission: Submission): Details["history"] {
    const history: Details["history"] = [{ status: "Submitted", at: submission.submittedAt, remark: null }];
    if (submission.reviewStatus === "Approved" || submission.reviewStatus === "Declined") {
        history.unshift({ status: submission.reviewStatus, at: null,
            remark: submission.reviewStatus === "Declined" ? submission.submissionReason : null });
    }
    if (submission.processingStatus && submission.processingStatus !== "Pending") {
        history.unshift({ status: submission.processingStatus, at: null,
            remark: submission.processingStatus === "Solved" ? submission.resolution : null });
    }
    return history;
}
function timestamp(value: string) {
    const date = new Date(value);
    if (!value || !Number.isFinite(date.getTime())) return null;
    return <time dateTime={value}>{formatter.format(date).replace(/am|pm/i, part => part.toUpperCase())}</time>;
}

export default function OwnSubmissionDetails({ submission, onClose }: { submission: Submission; onClose: () => void }) {
    const id = submission.id;
    const dialog = useRef<HTMLDialogElement>(null);
    const [details, setDetails] = useState<Details | null>(null);
    const [error, setError] = useState("");
    const [responding, setResponding] = useState(false);
    const [message, setMessage] = useState("");
    const [saving, setSaving] = useState(false);
    const [reload, setReload] = useState(0);
    const url = "http://127.0.0.1:3000/api/submissions/mine/" + id;

    useEffect(() => { if (!dialog.current?.open) dialog.current?.showModal(); }, []);
    useEffect(() => {
        const controller = new AbortController();
        async function load() {
            try {
                const response = await fetch(url, { credentials: "include", signal: controller.signal });
                if (response.status === 401) { window.location.replace("/login"); return; }
                if (!response.ok) throw new Error();
                const data: Partial<Details> | null = await response.json();
                if (!data || typeof data.description !== "string") throw new Error();
                // Earlier servers return only the description and attachments here.
                const type = data.type ?? submission.type;
                if (!["Complaint", "Feedback", "Suggestion"].includes(type)) throw new Error();
                const submittedAt = data.submittedAt ?? submission.submittedAt;
                setDetails({
                    type, submittedAt, description: data.description,
                    title: data.title ?? submission.title, category: data.category ?? submission.category,
                    status: data.status ?? (submission.reviewStatus === "Approved" && submission.processingStatus === "Pending"
                        ? "Under Authoritative Review" : submission.processingStatus ?? submission.reviewStatus),
                    visibility: data.visibility ?? (submission.publishedAt ? "Public" : "Private"),
                    images: Array.isArray(data.images) ? data.images.filter(image => typeof image === "string" && image.trim()) : [],
                    history: Array.isArray(data.history) ? data.history.filter(record => record && typeof record.status === "string")
                        : historyFromSummary(submission),
                    request: data.request ?? null, rating: data.rating ?? null,
                    reactions: data.reactions ?? submission.reactions
                });
            } catch { if (!controller.signal.aborted) setError("Unable to load submission details."); }
        }
        void load();
        return () => controller.abort();
    }, [url, reload, submission]);

    async function respond() {
        if (!details?.request || saving || !message.trim()) return;
        setSaving(true);
        setError("");
        try {
            const response = await fetch(url + "/respond", { method: "POST", credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ requestId: details.request.id, message }) });
            if (response.status === 401) { window.location.replace("/login"); return; }
            if (!response.ok) throw new Error();
            setDetails(null);
            setResponding(false);
            setMessage("");
            setReload(n => n + 1);
        } catch { setError("Unable to save your response. Reopen the submission to check its current state."); }
        finally { setSaving(false); }
    }
    return <dialog ref={dialog} className="review-modal own-details" onClose={onClose} aria-labelledby="own-details-title">
        <header className="review-header"><h2 id="own-details-title">{responding ? "Respond" : "Submission Details"}</h2>
            <button type="button" className="db-icon-button" aria-label="Close dialog" onClick={() => dialog.current?.close()}>&times;</button>
        </header>
        <div className="review-body" tabIndex={0}>
            {error && <p role="alert">{error}</p>}
            {!details && !error && <p role="status">Loading submission details…</p>}
            {details && (responding ? <form onSubmit={event => { event.preventDefault(); void respond(); }}>
                <p>{details.request?.message}</p>
                <label>Your response<textarea required value={message} onChange={event => setMessage(event.target.value)} /></label>
                <button type="submit" disabled={saving || !message.trim()}>Send response</button>
                <button type="button" disabled={saving} onClick={() => setResponding(false)}>Cancel</button>
            </form> : <>
                <div className="review-identity"><span><svg className="db-icon" aria-hidden="true"><use href={details.type === "Feedback" ? "#own-message" : "#db-i-" + details.type.toLowerCase()} /></svg>{details.type}</span>
                    <span>#{String(id).padStart(5, "0")}</span></div>
                <h3 className="review-title">{details.title}</h3>
                <div className="review-meta">{details.category && <span><ReviewIcon name="tag" />{details.category}</span>}{timestamp(details.submittedAt)}</div>
                <section className="review-section"><h4>Description</h4><p>{details.description}</p></section>
                {details.images.length > 0 && <AttachmentCarousel images={details.images} heading="Attachments" />}
                <div className="review-state"><span className="review-badge">{details.status}</span>
                    <span><ReviewIcon name={details.visibility === "Public" ? "globe" : "lock"} />{details.visibility}</span></div>
                <section className="review-section"><h4>Progress History</h4>
                    <ol className="own-history">{details.history.map((record, index) =>
                        <li key={index} data-status={record.status}><strong>{record.status}</strong>
                            {record.at && timestamp(record.at)}{record.remark && <p>{record.remark}</p>}</li>)}</ol>
                </section>
                {details.request && <section className="review-section"><h4><svg className="db-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 3v.1"/></svg>Additional Information Required</h4>
                    <p>{details.request.message}</p>
                    {details.request.deadline && <p><strong>Response deadline:</strong> {timestamp(details.request.deadline)}</p>}
                    <button type="button" className="own-respond" disabled={!details.request.deadline || Date.parse(details.request.deadline) < Date.now()} onClick={() => setResponding(true)}>
                        <svg className="db-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 14v5H8l-5 3V4h11m5 2-4 4 4 4m-4-4h8"/></svg>Respond</button></section>}
                {details.visibility === "Public" && details.type !== "Complaint" && <div className="review-engagement">
                    {details.type === "Feedback" && <SubmissionReactions reactions={details.reactions} className="review-reactions" />}
                    {details.type === "Suggestion" && details.rating && <span className="db-rating"><svg className="db-icon" aria-label="Average rating"><use href="#db-i-star"/></svg>
                        {typeof details.rating.average === "number" ? details.rating.average.toFixed(1) : "—"} ({details.rating.count} {details.rating.count === 1 ? "rating" : "ratings"})</span>}</div>}
            </>)}
        </div>
    </dialog>;
}
