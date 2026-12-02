import { useEffect, useRef, useState } from "react";
import { AttachmentCarousel, ReviewIcon } from "../../Moderator/Dashboard/SubmissionReview";
import DashboardEngagement, { type Engagement, type SubmissionEngagementData } from "../../../components/DashboardEngagement";
import SubmissionReactions from "../../../components/SubmissionReactions";

const url = "http://127.0.0.1:3000/api/submissions/public/";
type Details = SubmissionEngagementData & {
    title: string; category: string | null; submittedAt: string; description: string; images: string[]; canReport: boolean;
};

export function ReportFlag({ id, context, onReported }: { id: number; context: string; onReported: () => void }) {
    const panel = context + "-report-" + id;
    const [reason, setReason] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    async function submit() {
        if (!reason.trim() || busy) return;
        setBusy(true);
        setError("");
        try {
            const response = await fetch(url + id + "/report", { method: "POST", credentials: "include",
                headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reason }) });
            if (response.status === 401) { window.location.replace("/login"); return; }
            if (!response.ok && response.status !== 409) throw new Error();
            onReported();
        } catch { setError("Unable to submit your report. Please try again."); }
        finally { setBusy(false); }
    }
    return <div className="db-report"><button className="db-icon-button" type="button" aria-label={`Report submission ${id}`} popoverTarget={panel}>
        <svg className="db-icon" aria-hidden="true"><use href="#db-i-flag" /></svg></button>
        <div className="db-panel db-report-panel" popover="auto" id={panel}>
            <strong>Report submission</strong><label htmlFor={panel + "-reason"}>Reason for reporting</label>
            <textarea id={panel + "-reason"} rows={3} value={reason} onChange={e => setReason(e.target.value)} />
            {error && <p role="alert">{error}</p>}
            <button type="button" className="db-small-action" disabled={busy || !reason.trim()} onClick={submit}>Submit report</button>
        </div></div>;
}

const formatter = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Colombo", day: "2-digit", month: "short",
    year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true });

export default function PublicSubmissionDetails({ id, onClose, onRated, onReported }: {
    id: number; onClose: () => void; onRated: (value: Engagement) => void; onReported: () => void;
}) {
    const dialog = useRef<HTMLDialogElement>(null);
    const [item, setItem] = useState<Details | null>(null);
    const [error, setError] = useState("");
    useEffect(() => {
        if (!dialog.current?.open) dialog.current?.showModal();
        const controller = new AbortController();
        async function load() {
            try {
                const response = await fetch(url + id, { credentials: "include", signal: controller.signal });
                if (response.status === 401) { window.location.replace("/login"); return; }
                if (!response.ok) throw new Error();
                setItem(await response.json());
            } catch { if (!controller.signal.aborted) setError("Unable to load this public submission."); }
        }
        void load();
        return () => controller.abort();
    }, [id]);
    return <dialog className="review-modal public-details" ref={dialog} onClose={onClose} aria-labelledby="public-heading">
        <header className="review-header"><h2 id="public-heading">Submission Details</h2>
            <button aria-label="Close details" type="button" onClick={() => { dialog.current?.close(); onClose(); }}>
                <svg className="db-icon" aria-hidden="true"><use href="#db-i-close" /></svg></button></header>
        <div className="review-body" tabIndex={0}>
            {error ? <p role="alert">{error}</p> : !item ? <p role="status">Loading submission details…</p> : <>
                <div className="review-identity"><span><svg className="db-icon" aria-hidden="true">
                    <use href={item.type === "Feedback" ? "#own-message" : "#db-i-" + item.type.toLowerCase()} /></svg>{item.type}</span>
                    <span className="public-id">#{String(id).padStart(5, "0")}</span>
                    {item.canReport && <ReportFlag id={id} context="details" onReported={() => { setItem(current => current && ({ ...current, canReport: false })); onReported(); }} />}</div>
                <h3 className="review-title">{item.title}</h3>
                {item.category && <div className="review-meta"><span><ReviewIcon name="tag" />{item.category}</span></div>}
                {Number.isFinite(Date.parse(item.submittedAt)) && <time className="review-meta" dateTime={item.submittedAt}>
                    {formatter.format(new Date(item.submittedAt)).replace(/am|pm/i, part => part.toUpperCase())}</time>}
                <section className="review-section"><h4>Description</h4><p>{item.description}</p></section>
                {item.images.length > 0 && <AttachmentCarousel images={item.images} heading={null} />}
                {item.type === "Feedback" && item.engagement && <SubmissionReactions reactions={item.engagement.counts} className="review-reactions public-reactions" />}
                {item.type === "Suggestion" && item.ratingEngagement && <DashboardEngagement kind="rating" details id={id}
                    initial={item.ratingEngagement} onChange={value => { setItem(current => current && ({...current, ratingEngagement: value})); onRated(value); }} />}
            </>}
        </div>
    </dialog>;
}
