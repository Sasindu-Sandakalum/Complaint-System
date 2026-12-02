import SubmissionImage from "../../../components/SubmissionImage";
import { useEffect, useState } from "react";
import SubmissionReview, { SubmissionTime, SubmissionType, type ReviewDecision, type ReviewDetails, type ReviewItem } from "./SubmissionReview";

const queueUrl = "http://127.0.0.1:3000/api/moderator/submissions";
const lists = { Complaint: "mod-complaints-list", Feedback: "mod-feedback-list", Suggestion: "mod-suggestions-list" };
function PendingReview({ item, onSaved, onClose }: { item: ReviewItem; onSaved: () => void; onClose: () => void }) {
    const [details, setDetails] = useState<ReviewDetails | null>(null);
    const [error, setError] = useState("");
    useEffect(() => {
        const controller = new AbortController();
        async function load() {
            try {
                const response = await fetch(queueUrl + "/" + item.id, { credentials: "include", signal: controller.signal });
                if (!response.ok) throw new Error();
                setDetails(await response.json());
            } catch {
                if (!controller.signal.aborted) setError("Unable to load this submission. Refresh the queue and try again.");
            }
        }
        void load();
        return () => controller.abort();
    }, [item.id]);

    async function save(decision: ReviewDecision) {
        const response = await fetch(queueUrl + "/" + item.id + "/review", {
            method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
            body: JSON.stringify(decision)
        });
        if (!response.ok) {
            const result = await response.json();
            throw new Error(result.message || "Unable to save this review.");
        }
        onSaved();
    }

    return <SubmissionReview context="pending" item={item} details={details} error={error} onSave={save} onClose={onClose} />;
}

export default function PendingReviews() {
    const [items, setItems] = useState<ReviewItem[] | null>(null);
    const [failed, setFailed] = useState(false);
    const [selected, setSelected] = useState<ReviewItem | null>(null);
    useEffect(() => {
        const controller = new AbortController();
        async function load() {
            try {
                const response = await fetch(queueUrl, { credentials: "include", signal: controller.signal });
                if (response.status === 401) { window.location.replace("/login"); return; }
                if (!response.ok) throw new Error();
                setItems(await response.json());
            } catch { if (!controller.signal.aborted) setFailed(true); }
        }
        void load();
        return () => controller.abort();
    }, []);
    if (failed) return <p role="alert">Unable to load pending submissions. Please refresh.</p>;
    if (!items) return <p role="status">Loading pending submissions…</p>;
    return <>
        {Object.entries(lists).map(([type, id]) => <div className="mod-type-list" id={id} key={id}>
            <div className="db-feed mod-list">{items.filter(item => item.type === type).map(item =>
                <article className="db-card db-submission" key={item.id}>
                    <div className="db-card-top">
                        <span className={`db-type db-${type.toLowerCase()}`}><SubmissionType type={item.type} /></span>
                        <span className="db-id">#{String(item.id).padStart(5, "0")}</span>
                    </div>
                    <h2>{item.title}</h2>
                    <p className="db-card-copy">{item.category}</p>
                    <SubmissionImage src={item.firstImage} count={item.imageCount} title={item.title} />
                    <footer className="db-submission-footer">
                        <SubmissionTime value={item.submittedAt} />
                        <button className="db-link" type="button" aria-haspopup="dialog" onClick={() => setSelected(item)}>Review submission</button>
                    </footer>
                </article>)}</div>
            <p className="db-empty">No pending submissions.</p>
        </div>)}
        {selected && <PendingReview key={selected.id} item={selected} onClose={() => setSelected(null)}
            onSaved={() => setItems(current => current?.filter(item => item.id !== selected.id) ?? [])} />}
    </>;
}
