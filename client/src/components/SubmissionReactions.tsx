import { emojis } from "./reactionOptions";

export type CardEngagement = {
    reactions: number[] | null;
    votes?: { agree: number; disagree: number } | null;
};

export default function SubmissionReactions({ reactions, votes, className = "db-engagement" }:
    CardEngagement & { className?: string }) {
    if (votes) return <div className={className}>
        <span className="db-vote"><svg className="db-icon" aria-hidden="true"><use href="#db-i-agree" /></svg>Agree <b>{votes.agree}</b></span>
        <span className="db-vote db-disagree"><svg className="db-icon" aria-hidden="true"><use href="#db-i-agree" /></svg>Disagree <b>{votes.disagree}</b></span>
    </div>;
    if (!reactions) return null;
    return <div className={className}>
        {emojis.map(({ label, icon }, index) => <span key={label}>
            <span role="img" aria-label={label}>{icon}</span> {reactions[index]}
        </span>)}
    </div>;
}
