import SubmissionImage from "../../../components/SubmissionImage";
import { useState } from "react";
import SubmissionReview, { Reactions, ReviewIcon, SubmissionTime, SubmissionType, type ReviewItem, type ReviewDetails } from "./SubmissionReview";

type Report = ReviewItem & ReviewDetails & { reasons: string[] };

const reports: Report[] = [
    {
        id: 118, type: "Suggestion", title: "Open the study rooms on Saturdays",
        category: "Facilities and Maintenance", submittedAt: "2026-11-23T11:45:00+05:30", publicRequested: false,
        description: "Several assignment groups meet on Saturdays but have trouble finding a quiet space with a whiteboard. Could one of the study rooms be made available through the usual booking system? Our group understood that Saturday access had already been approved for the next term.",
        images: [], reasons: [
            "The claim about approved Saturday access has not been confirmed by the library.",
            "The suggested booking arrangements differ from the current library guidance."
        ],

    },
    {
        id: 116, type: "Feedback", title: "Conflicting advice about printing credits",
        category: "IT Services", submittedAt: "2026-11-22T15:10:00+05:30", publicRequested: false,
        description: "At the help desk I was told that unused printing credits would carry over to the next term. Other students heard a different explanation during orientation. It would help to have the policy posted beside the printer so we know which advice to follow.",
        images: [], reasons: [
            "The description of the credit policy could mislead new students."
        ],
        reactions: { like: 6, love: 1, support: 4, celebrate: 0 }
    },
    {
        id: 112, type: "Complaint", title: "Change to the evening shuttle pickup",
        category: "Student Services", submittedAt: "2026-11-21T18:25:00+05:30", publicRequested: false,
        description: "Our group waited at the usual pickup point after the last lecture, but the shuttle left from the other gate. A message in the class chat said the change was permanent. Several students missed the bus while trying to find the new stop.",
        images: [], reasons: [
            "The pickup point changed for one evening only. The post describes it as a permanent change."
        ],

    }
];

export default function ReportedReviews() {
    const [selected, setSelected] = useState<Report | null>(null);
    return <>
        <div className="db-feed mod-list">
            {reports.map(item => <article className="db-card db-submission" aria-labelledby={`title-${item.id}`} key={item.id}>
                <div className="db-card-top">
                    <span className={`db-type db-${item.type.toLowerCase()}`}><SubmissionType type={item.type} /></span>
                    <span className="db-id">#{String(item.id).padStart(5, "0")}</span>
                </div>
                <h2 id={`title-${item.id}`}>{item.title}</h2>
                <p className="db-preview">{item.description}</p>
                <SubmissionImage src={item.images[0]} count={item.images.length} title={item.title} />
                <div className="db-card-meta"><SubmissionTime value={item.submittedAt} withIcon /></div>
                <div className="db-engagement">
                    {item.reactions && <Reactions counts={item.reactions} />}
                    {item.rating && <span className="db-rating"><ReviewIcon name="star" /> {item.rating.average} ({item.rating.count} ratings)</span>}
                </div>
                <section className="mod-reasons" aria-labelledby={`reasons-${item.id}`}>
                    <h3 id={`reasons-${item.id}`}>Reporting Reasons</h3>
                    <ul>{item.reasons.map(reason => <li key={reason}>{reason}</li>)}</ul>
                </section>
                <footer className="db-submission-footer mod-card-footer">
                    <button className="db-link" type="button" aria-haspopup="dialog" onClick={() => setSelected(item)}>Review submission</button>
                    <div className="mod-actions">
                        <button className="mod-positive" type="button" disabled><ReviewIcon name="circle-check" /> Dismiss Report</button>
                        <button className="mod-negative" type="button" disabled><ReviewIcon name="lock" /> Make Private</button>
                    </div>
                </footer>
            </article>)}
        </div>
        <p className="db-empty">No items available.</p>
        {selected && <SubmissionReview item={selected} details={selected} context="reported" onClose={() => setSelected(null)} />}
    </>;
}
