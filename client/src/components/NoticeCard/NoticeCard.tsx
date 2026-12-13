import ReactionButtons from "../CardComponents/CardButtons/ReactionButtons/ReactionButtons";
import ReportIcon from "../ReportIcon/ReportIcon";
import "../SubmissionCard/SubmissionCard.css";
import "./NoticeCard.css";

export default function NoticeCard() {
  return (
    <article className="submission-card notice-card">
      <header className="submission-card__header">
        <div className="submission-card__meta">
          <time className="submission-card__date" dateTime="2026-12-11T09:30:00+05:30">
            <svg
              className="submission-card__calendar"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M7.5 3v4m9-4v4M3 10h18" />
            </svg>
            11 Dec 2026 · 9:30 AM
          </time>
          <span className="submission-card__id">#18124</span>
        </div>
        <h2 className="submission-card__title">Campus entrance maintenance</h2>
      </header>

      <details className="submission-card__details">
        <summary>
          <span className="submission-card__read-more">Read more…</span>
          <span className="submission-card__read-less">Read less</span>
        </summary>
        <p className="submission-card__description">
          Maintenance is scheduled near the main campus entrance this weekend.
          Please follow the signs to the temporary pedestrian entrance and allow extra time when arriving on campus.
        </p>
      </details>

      <figure className="submission-card__attachment">
        <img src="/nibm-colombo.jpg" alt="NIBM Colombo campus entrance" loading="lazy" />
        <figcaption className="submission-card__attachment-count">
          <span className="submission-card__image-icon" aria-hidden="true" />
          +2<span className="submission-card__screen-reader-text"> additional images</span>
        </figcaption>
      </figure>

      <footer className="submission-card__footer">
        <ReactionButtons />
        <ReportIcon />
      </footer>
    </article>
  );
}
