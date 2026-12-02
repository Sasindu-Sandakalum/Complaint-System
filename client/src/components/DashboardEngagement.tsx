import { useState } from "react";
import { emojis } from "./reactionOptions";

export type Engagement = {
    counts: number[];
    selected: string | null;
    average?: number | null;
    total?: number;
};
type Kind = "Complaint" | "Feedback" | "rating" | "announcement" | "notice";

export default function DashboardEngagement({ kind, id, initial, onChange, details }: { kind: Kind; id: number; initial: Engagement; onChange?: (value: Engagement) => void; details?: boolean }) {
    const [local, setLocal] = useState(initial);
    const engagement = onChange ? initial : local;
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    async function choose(value: string) {
        if (busy) return;
        setBusy(true);
        setError("");
        try {
            const response = await fetch(`http://127.0.0.1:3000/api/engagement/${kind.toLowerCase()}/${id}`, {
                method: "PUT", credentials: "include", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ choice: value === engagement.selected ? null : value })
            });
            if (response.status === 401) { window.location.replace("/login"); return; }
            if (!response.ok) throw new Error();
            const saved: Engagement = await response.json();
            setLocal(saved);
            onChange?.(saved);
        } catch { setError("Unable to save your choice. Refresh to check its current state."); }
        finally { setBusy(false); }
    }
    const options = kind === "Complaint"
        ? ["Agree", "Disagree"].map(label => ({ value: label.toLowerCase(), label, content: label }))
        : kind === "rating"
        ? [1, 2, 3, 4, 5].map(n => ({ value: String(n), label: `Rate ${n} out of 5`, content: n <= Number(engagement.selected) ? "★" : "☆" }))
        : emojis.map(({ label, icon }) => ({ value: label.toLowerCase(), label, content: icon }));
    return <>
        {details && kind === "rating" && <div className="db-rating public-rating"><svg className="db-icon" aria-label="Average rating"><use href="#db-i-star" /></svg>
            {(engagement.average ?? 0).toFixed(1)} ({engagement.total ?? 0} {engagement.total === 1 ? "rating" : "ratings"})</div>}
        <div className="db-engagement" role="group" aria-label={kind === "rating" ? "Rate suggestion" : kind === "Complaint" ? "Complaint agreement" : "Reactions"}>
            {options.map(({ value, label, content }, index) => <button type="button" key={value}
                className="db-reaction" disabled={busy} aria-pressed={engagement.selected === value}
                aria-label={kind === "rating" ? label : label + ", " + engagement.counts[index]}
                onClick={() => void choose(value)}>{content}{kind !== "rating" && " " + engagement.counts[index]}</button>)}
            {!details && kind === "rating" && <span className="db-rating">{engagement.average?.toFixed(1) ?? "—"} ({engagement.total} {engagement.total === 1 ? "rating" : "ratings"})</span>}
        </div>
        {error && <p role="alert">{error}</p>}
    </>;
}

export type SubmissionEngagementData = {
    type: "Complaint" | "Feedback" | "Suggestion"; id: number;
    engagement?: Engagement | null; ratingEngagement?: Engagement | null;
};

export function SubmissionEngagement({ item, onChange }: { item: SubmissionEngagementData; onChange?: (value: Engagement) => void }) {
    const rating = item.type === "Suggestion";
    const initial = rating ? item.ratingEngagement : item.engagement;
    return initial ? <DashboardEngagement kind={item.type === "Suggestion" ? "rating" : item.type}
        id={item.id} initial={initial} onChange={onChange} /> : null;
}
