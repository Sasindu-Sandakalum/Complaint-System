import { useEffect, useRef, useState } from "react";

export type ReviewItem = {
    firstImage?: string | null; imageCount?: number;
    id: number;
    type: "Complaint" | "Feedback" | "Suggestion";
    title: string;
    category?: string;
    submittedAt: string;
    publicRequested: boolean;
};

export type ReviewDetails = {
    description: string;
    images: string[];
    responses?: { text: string; submittedAt: string }[];
    reasons?: string[];
    reactions?: { like: number; love: number; support: number; celebrate: number };
    rating?: { average: number; count: number };
};

export type Decision = "Approved" | "Declined";
export type ReviewDecision = {
    submission: Decision;
    publicity: Decision | null;
    submissionReason: string;
    publicityReason: string;
};

const typeIcons = { Complaint: "message-square-warning", Feedback: "message-square", Suggestion: "lightbulb" };
const reactionIcons = { like: "👍", love: "❤️", support: "🤝", celebrate: "🎉" } as const;

export function ReviewIcon({ name }: { name: string }) {
    return <svg className="db-icon" aria-hidden="true"><use href={`#mod-i-${name}`} /></svg>;
}

export function SubmissionType({ type }: { type: ReviewItem["type"] }) {
    return <><ReviewIcon name={typeIcons[type]} /> {type}</>;
}

export function SubmissionTime({ value, withIcon = false }: { value: string; withIcon?: boolean }) {
    const date = new Date(value);
    const timeZone = "Asia/Colombo";
    const day = date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone });
    const time = date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", timeZone });
    return <time dateTime={value}>{withIcon && <ReviewIcon name="calendar" />}{day}, {time}</time>;
}

export function Reactions({ counts }: { counts: NonNullable<ReviewDetails["reactions"]> }) {
    return <div className="review-reactions">
        {(Object.keys(reactionIcons) as (keyof typeof reactionIcons)[]).map(kind =>
            <span key={kind} className="db-reaction"><span role="img" aria-label={kind}>{reactionIcons[kind]}</span> {counts[kind]}</span>)}
    </div>;
}

export function AttachmentCarousel({ images, heading }: { images: string[]; heading?: string | null }) {
    const [index, setIndex] = useState(0);
    return <section className="review-section">
        {heading !== null && <h4>{heading ?? <><ReviewIcon name="images" /> Attached Images</>}</h4>}
        <div className="review-photo">
            <img src={images[index]} alt={`Submission attachment ${index + 1} of ${images.length}`} />
            <button type="button" aria-label="Previous image" disabled={index === 0} onClick={() => setIndex(index - 1)}><ReviewIcon name="chevron-left" /></button>
            <button type="button" aria-label="Next image" disabled={index + 1 === images.length} onClick={() => setIndex(index + 1)}><ReviewIcon name="chevron-right" /></button>
        </div>
        <div className="review-position" aria-live="polite">{index + 1} / {images.length}</div>
    </section>;
}

type Props = {
    item: ReviewItem;
    details: ReviewDetails | null;
    context: "pending" | "reported";
    onClose: () => void;
    onSave?: (decision: ReviewDecision) => Promise<void>;
    error?: string;
};

export default function SubmissionReview({ item, details, context, error, onSave, onClose }: Props) {
    const dialog = useRef<HTMLDialogElement>(null);
    const [publicity, setPublicity] = useState<Decision | null>(null);
    const [publicityReason, setPublicityReason] = useState("");
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState("");
    const pending = context === "pending";
    const responses = [...(details?.responses ?? [])].sort((a, b) => Date.parse(b.submittedAt) - Date.parse(a.submittedAt));
    const reasons = [...new Set(details?.reasons)];
    const reactions = !pending && item.type === "Feedback" && details?.reactions;
    const rating = !pending && item.type === "Suggestion" && details?.rating;

    useEffect(() => {
        dialog.current?.showModal();
    }, []);

    function choosePublicity(choice: Decision) {
        if (choice === "Declined") {
            const reason = window.prompt("Reason for declining public display", publicityReason)?.trim();
            if (!reason) return;
            setPublicityReason(reason);
        } else {
            setPublicityReason("");
        }
        setPublicity(choice);
    }

    async function decide(submission: Decision) {
        if (!onSave || saving || !details || (item.publicRequested && !publicity)) return;
        const submissionReason = submission === "Declined" ? window.prompt("Reason for declining the submission")?.trim() : "";
        if (submission === "Declined" && !submissionReason) return;
        setSaving(true);
        setSaveError("");
        try {
            await onSave({ submission, publicity, publicityReason, submissionReason: submissionReason || "" });
            dialog.current?.close();
        } catch (cause) {
            setSaveError(cause instanceof Error ? cause.message : "Unable to save this review.");
        } finally {
            setSaving(false);
        }
    }

    const canDecide = Boolean(details && onSave && !saving && (!item.publicRequested || publicity));
    return <dialog ref={dialog} className="review-modal" aria-labelledby="review-heading" onClose={onClose}
        onCancel={event => { if (saving) event.preventDefault(); }}>
        <header className="review-header">
            <h2 id="review-heading">Submission Review</h2>
            <button type="button" className="db-icon-button" aria-label="Close submission review" disabled={saving} onClick={() => dialog.current?.close()}><ReviewIcon name="x" /></button>
        </header>
        <div className="review-body" tabIndex={0} aria-label="Submission details">
            <div className="review-identity">
                <span className={`db-${item.type.toLowerCase()}`}><SubmissionType type={item.type} /></span>
                <span className="db-id">#{String(item.id).padStart(5, "0")}</span>
            </div>
            <h3 className="review-title">{item.title}</h3>
            <div className="review-meta">
                {item.category && <span><ReviewIcon name="tag" /> {item.category}</span>}
                <SubmissionTime value={item.submittedAt} />
            </div>
            {!details && !error && <p role="status">Loading submission…</p>}
            {details && <>
                <section className="review-section"><h4>Description</h4><p>{details.description}</p></section>
                {details.images.length > 0 && <AttachmentCarousel images={details.images} />}
                <div className="review-state">
                    <span className={pending ? "review-badge review-pending" : "review-badge review-approved"}>{pending ? "Pending Review" : "Approved"}</span>
                    <span className={pending ? "review-private" : "review-public"}><ReviewIcon name={pending ? "lock" : "globe"} /> {pending ? "Private" : "Public"}</span>
                </div>
                {item.type === "Feedback"
                    ? pending && <span className="review-badge review-requested">Public on approval</span>
                    : <span className={item.publicRequested ? "review-badge review-requested" : "review-badge"}>{item.publicRequested ? "Public visibility requested" : "No public visibility request"}</span>}
                {item.publicRequested && <div className="mod-actions review-publicity" role="group" aria-label="Public visibility request">
                    <button className="mod-positive" type="button" aria-label="Approve public visibility" title="Approve public visibility"
                        aria-pressed={publicity === "Approved"} disabled={saving} onClick={() => choosePublicity("Approved")}><ReviewIcon name="check" /></button>
                    <button className="mod-negative" type="button" aria-label="Reject public visibility" title="Reject public visibility"
                        aria-pressed={publicity === "Declined"} disabled={saving} onClick={() => choosePublicity("Declined")}><ReviewIcon name="x" /></button>
                </div>}
                {responses.length > 0 && <section className="review-section review-entries"><h4>Additional Information</h4>
                    {responses.map((response, index) => <p key={index}>{response.text}</p>)}
                </section>}
                {reasons.length > 0 && <section className="review-section review-entries review-report-reasons"><h4>Report Reasons</h4>
                    {reasons.map(reason => <p key={reason}>{reason}</p>)}
                </section>}
                {(reactions || rating) && <div className="review-engagement">
                    {reactions && <Reactions counts={reactions} />}
                    {rating && <span className="db-rating"><ReviewIcon name="star" /> {rating.average} ({rating.count} ratings)</span>}
                </div>}
                {pending && item.type === "Complaint" && <label className="review-priority">
                    Urgent Priority <input type="checkbox" role="switch" title="Preview priority for this review" />
                </label>}
            </>}
            {(error || saveError) && <p role="alert">{error || saveError}</p>}
        </div>
        <footer className="review-footer mod-actions">
            {pending ? <>
                <button className="review-amber" type="button" disabled><ReviewIcon name="message-square-plus" /> Request Clarification</button>
                <div>
                    <button className="mod-positive" type="button" disabled={!canDecide} onClick={() => decide("Approved")}><ReviewIcon name="check" /> Approve</button>
                    <button className="mod-negative" type="button" disabled={!canDecide} onClick={() => decide("Declined")}><ReviewIcon name="x" /> Reject</button>
                </div>
            </> : <div>
                <button className="mod-positive" type="button" disabled><ReviewIcon name="circle-check" /> Dismiss</button>
                <button className="review-amber" type="button" disabled><ReviewIcon name="lock" /> Make Private</button>
            </div>}
        </footer>
    </dialog>;
}
