import OwnSubmissionDetails from "./OwnSubmissionDetails";
import SubmissionImage from "../../../components/SubmissionImage";
import { SubmissionEngagement, type SubmissionEngagementData } from "../../../components/DashboardEngagement";
import { type CardEngagement } from "../../../components/SubmissionReactions";
import { useEffect, useState } from "react";
import { useLocation } from "react-router";

export type Submission = CardEngagement & SubmissionEngagementData & {
    firstImage: string | null; imageCount: number;
    processingStatus: string | null; resolution: string | null;
    id: number; type: "Complaint" | "Feedback" | "Suggestion"; title: string; category: string | null; submittedAt: string;
    reviewStatus: "Pending" | "Declined" | "Approved"; publicRequested: boolean; publishedAt: string | null;
    publicityDecision: "Approved" | "Declined" | null; publicityReason: string | null; submissionReason: string | null;
};

export default function MySubmissions() {
    const [selected, setSelected] = useState<Submission | null>(null);
    const { state } = useLocation();
    const [items, setItems] = useState<Submission[] | null>(null);
    const [failed, setFailed] = useState(false);
    useEffect(() => {
        const controller = new AbortController();
        async function load() {
            try {
                const response = await fetch("http://127.0.0.1:3000/api/submissions/mine", {
                    credentials: "include", signal: controller.signal
                });
                if (response.status === 401) { window.location.replace("/login"); return; }
                if (!response.ok) throw new Error("Unable to load submissions");
                setItems(await response.json());
            } catch {
                if (!controller.signal.aborted) setFailed(true);
            }
        }
        void load();
        return () => controller.abort();
    }, []);
    return <section className="db-card submission-panel">
        <h1>My Submissions</h1>
        {state?.created && <p role="status">Your submission was received.</p>}
        {failed ? <p role="alert">Unable to load your submissions. Please refresh to try again.</p>
            : items === null ? <p>Loading submissions…</p>
                : items.length === 0 ? <p>You have no submissions yet.</p>
                    : items.map(item => <article key={item.id}>
                        <h2>{item.title}</h2>
                        <p>{item.type} · {item.category} · {item.reviewStatus} · {item.publishedAt ? "Published"
                            : item.type === "Feedback" && item.reviewStatus === "Pending" ? "Public on approval"
                            : item.publicRequested && item.reviewStatus === "Pending" ? "Awaiting public approval" : "Private"}</p>
                        <time dateTime={item.submittedAt}>{new Date(item.submittedAt).toLocaleString("en-GB")}</time>
                        <SubmissionImage src={item.firstImage} count={item.imageCount} title={item.title} />
                        {item.publishedAt && <SubmissionEngagement item={item} />}
                        {item.processingStatus && <p>Processing status: {item.processingStatus}</p>}
                        {item.processingStatus === "Solved" && <p><strong>Resolution:</strong> {item.resolution}</p>}
                        {item.publicityDecision && <p>Public display decision: {item.publicityDecision}</p>}
                        {item.publicityReason && <p><strong>Reason for declining public display:</strong> {item.publicityReason}</p>}
                        {item.submissionReason && <p><strong>Reason for declining the submission:</strong> {item.submissionReason}</p>}
                        <button type="button" className="db-link" onClick={() => setSelected(item)}>View details</button>
                    </article>)}
        {selected !== null && <OwnSubmissionDetails submission={selected} onClose={() => setSelected(null)} />}
    </section>;
}
