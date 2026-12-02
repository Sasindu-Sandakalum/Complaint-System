import { AttachmentCarousel, ReviewIcon } from "../../Moderator/Dashboard/SubmissionReview";
import SubmissionImage from "../../../components/SubmissionImage";
import SubmissionReactions from "../../../components/SubmissionReactions";
import { useEffect, useRef, useState } from "react";

const statuses = ["Pending", "In Progress", "Resolved"] as const;
type Status = typeof statuses[number];
type Item = {
    id: number; title: string; description: string; type: "Complaint" | "Feedback" | "Suggestion";
    status: Status | "Solved" | "Noted" | "Completed" | "Closed"; priority: string | null; resolution: string | null; submittedAt: string; firstImage: string | null; imageCount: number | null;
    category: string | null; visibility: "Public" | "Private";
    reactions: number[] | null; rating: { average: number | null; count: number } | null;
};
const url = "http://127.0.0.1:3000/api/authoritative/submissions";
const typeIcons = { Complaint: "aut-i-message-square-warning", Feedback: "aut-i-message-square", Suggestion: "aut-i-lightbulb" };

function ReviewImages({ item }: { item: Item }) {
    const [images, setImages] = useState<string[] | null>(null);
    const [failed, setFailed] = useState(false);
    useEffect(() => {
        if ((item.imageCount ?? 0) < 2) return;
        const controller = new AbortController();
        async function load() {
            try {
                const response = await fetch(url + "/" + item.id + "/images", {
                    credentials: "include", signal: controller.signal
                });
                if (response.status === 401) { window.location.replace("/login"); return; }
                if (!response.ok) throw new Error();
                setImages(await response.json());
            } catch { if (!controller.signal.aborted) setFailed(true); }
        }
        void load();
        return () => controller.abort();
    }, [item.id, item.imageCount]);
    if ((item.imageCount ?? 0) < 2) return item.firstImage ? <AttachmentCarousel images={[item.firstImage]} /> : null;
    if (failed) return <p role="alert">Unable to load attached images. Reopen the review to try again.</p>;
    if (!images) return <p role="status">Loading images…</p>;
    return images.length ? <AttachmentCarousel images={images} /> : null;
}

function ProcessingCard({ item, onUpdate }: { item: Item; onUpdate: (item: Item) => void }) {
    const [resolution, setResolution] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const dialog = useRef<HTMLDialogElement>(null);
    const [mode, setMode] = useState<"details" | "resolution" | null>(null);
    const actions = item.type === "Feedback" ? [] : item.status === "Pending"
        ? ["Noted", "Start Processing", "Complete", "Close"]
        : item.status === "In Progress" ? ["Complete", "Close"] : [];
    function open(mode: "details" | "resolution") {
        setMode(mode);
        if (!dialog.current?.open) dialog.current?.showModal();
    }
    async function update(next: Item["status"]) {
        if (saving || (next === "Solved" && !resolution.trim())) return;
        setSaving(true);
        setError("");
        try {
            const response = await fetch(url + "/" + item.id + "/status", {
                method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: next, resolution: resolution.trim() })
            });
            if (response.status === 401) { window.location.replace("/login"); return; }
            if (!response.ok) {
                setError(response.status === 409 ? "This submission has changed. Refresh to see its status." : "Unable to save the change. Please try again.");
                return;
            }
            onUpdate({ ...item, status: next, resolution: next === "Solved" ? resolution.trim() : null });
        } catch { setError("Unable to confirm the change. Please refresh."); }
        finally { setSaving(false); }
    }
    const timestamp = new Intl.DateTimeFormat("en-GB", {
        day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true
    }).format(new Date(item.submittedAt)).replace(/(am|pm)$/i, part => part.toUpperCase());
    const priority = item.type === "Complaint" ? (item.priority || "normal").toLowerCase() : undefined;
    const identity = <div className="db-card-top aut-identity">
            <span className={"aut-type db-" + item.type.toLowerCase()}>
                <svg className="db-icon" aria-hidden="true"><use href={"#" + typeIcons[item.type]} /></svg>{item.type}
            </span>
            {priority === "urgent" && <span className="aut-urgent">Urgent</span>}
            <span className="db-id">#{String(item.id).padStart(5, "0")}</span>
        </div>;
    const buttons = !!actions.length && <div className="aut-actions">{actions.map(action =>
                <button key={action} type="button" disabled={saving} onClick={() => {
                    if (action === "Complete" && item.type === "Complaint") open("resolution");
                    else void update(action === "Start Processing" ? "In Progress" : action === "Complete" ? "Completed" : action === "Close" ? "Closed" : "Noted");
                }}>{action}</button>)}</div>;
    return <article className="db-card db-submission aut-card" data-priority={priority}>
        {identity}
        <h2>{item.title}</h2>
        <p className="db-preview">{item.description}</p>
        <time dateTime={item.submittedAt}>{timestamp}</time>
        <SubmissionImage src={item.firstImage} count={item.imageCount} title={item.title} />
        <SubmissionReactions reactions={item.reactions} className="aut-reactions" />
        {item.rating && <div className="aut-rating"><svg className="db-icon" aria-label="Average rating"><use href="#aut-i-star" /></svg>
            {item.rating.average?.toFixed(1) ?? "—"} ({item.rating.count} {item.rating.count === 1 ? "rating" : "ratings"})</div>}
        {error && <p role="alert">{error}</p>}
        <footer className="aut-card-footer">
            <button className="db-link" type="button" onClick={() => open("details")}>Read More</button>
            {buttons}
        </footer>
        <dialog className="review-modal aut-review" ref={dialog} onClose={() => setMode(null)} aria-labelledby={"aut-details-" + item.id}>
            <header className="review-header">
                <h2 id={"aut-details-" + item.id}>{mode === "resolution" ? "Complete complaint" : "Submission Review"}</h2>
                <button type="button" className="db-icon-button" aria-label="Close dialog" onClick={() => dialog.current?.close()}>×</button>
            </header>
            {mode === "details" && <>
                <div className="review-body" tabIndex={0}>
                    {identity}
                    <h3 className="review-title">{item.title}</h3>
                    <div className="review-meta">
                        {item.category && <span><ReviewIcon name="tag" />{item.category}</span>}
                        <time dateTime={item.submittedAt}>{timestamp}</time>
                    </div>
                    <section className="review-section"><h4>Description</h4><p>{item.description}</p></section>
                    <ReviewImages item={item} />
                    <div className="review-section aut-visibility"><small>Visibility</small>
                        <span><ReviewIcon name={item.visibility === "Public" ? "globe" : "lock"} />{item.visibility}</span>
                    </div>
                    {item.visibility === "Public" && <div className="review-engagement">
                        <SubmissionReactions reactions={item.reactions} className="review-reactions" />
                        {item.type === "Suggestion" && item.rating && <span className="db-rating">
                            <svg className="db-icon" aria-label="Average rating"><use href="#aut-i-star" /></svg>
                            {item.rating.average?.toFixed(1) ?? "—"} ({item.rating.count})
                        </span>}
                    </div>}
                    {error && <p role="alert">{error}</p>}
                </div>
                {actions.length > 0 && <footer className="review-footer">{buttons}</footer>}
            </>}
            {mode === "resolution" && <div className="review-body">
                <label className="aut-resolution">How was this complaint resolved?
                    <textarea required value={resolution} onChange={e => setResolution(e.target.value)} /></label>
                <button type="button" disabled={saving || !resolution.trim()} onClick={() => void update("Solved")}>Complete</button>
                {error && <p role="alert">{error}</p>}
            </div>}
        </dialog>
    </article>;
}

export default function ProcessingQueue() {
    const [tab, setTab] = useState<Status>("Pending");
    const [priority, setPriority] = useState("all");
    const [items, setItems] = useState<Item[] | null>(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        async function load() {
            try {
                const response = await fetch(url, { credentials: "include", signal: controller.signal });
                if (response.status === 401) { window.location.replace("/login"); return; }
                if (!response.ok) throw new Error();
                setItems(await response.json());
            } catch { if (!controller.signal.aborted) setFailed(true); }
        }
        void load();
        return () => controller.abort();
    }, []);
    const visible = items?.filter(item => (item.status === "Pending" || item.status === "In Progress" ? item.status : "Resolved") === tab &&
        (priority === "all" || (item.type === "Complaint" && (item.priority || "normal").toLowerCase() === priority)));
    return <main id="aut-workspace" className="db-main aut-workspace" aria-label="Submission management">
        <div className="aut-tabs" role="group" aria-label="Processing status">{statuses.map(status =>
            <label key={status}><input type="radio" name="aut-status" checked={tab === status}
                onChange={() => setTab(status)} /><span>{status}</span></label>)}</div>
        <div className="aut-toolbar"><div className="aut-filter">
            <select aria-label="Complaint priority" value={priority} onChange={e => setPriority(e.target.value)}>
                <option value="all">All Priorities</option><option value="normal">Normal</option><option value="urgent">Urgent</option>
            </select>
            <svg className="db-icon" aria-hidden="true"><use href="#aut-i-chevron" /></svg>
        </div></div>

        {failed ? <p role="alert">Unable to load approved submissions. Please refresh.</p>
            : !visible ? <p role="status">Loading submissions…</p>
            : !visible.length ? <p className="aut-empty">No items available.</p>
            : <section className="aut-grid" aria-label={tab}>{visible.map(item => <ProcessingCard key={item.id} item={item}
                onUpdate={updated => setItems(current => current?.map(row => row.id === updated.id ? updated : row) ?? [])}
            />)}</section>}
    </main>;
}
