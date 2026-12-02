type Props = { src?: string | null; count?: number | null; title: string };

export default function SubmissionImage({ src, count, title }: Props) {
    if (!src) return null;
    return <div className="db-photo">
        <img src={src} alt={"First attachment for " + title} />
        {count != null && count > 1 && <span className="submission-image-count" aria-label={`${count - 1} additional images`}>
            <svg className="db-icon" aria-hidden="true" viewBox="0 0 24 24">
                <rect x="7" y="3" width="14" height="14" rx="2" />
                <path d="m8 14 4-4 3 3 3-4 3 3M3 7v12a2 2 0 0 0 2 2h12" />
            </svg>+{count - 1}
        </span>}
    </div>;
}
