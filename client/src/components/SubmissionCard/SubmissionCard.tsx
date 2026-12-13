import RatingButtons from "../CardComponents/CardButtons/RatingButtons/RatingButtons";
import SuggestionLabel from "../CardComponents/CardLabels/SuggestionLabel/SuggestionLabel";
import ReportIcon from "../ReportIcon/ReportIcon";
import "./SubmissionCard.css";

export default function SubmissionCard() {
  return (
    <article className="submission-card">
      <header className="submission-card__header">
        <div className="submission-card__meta">
          <SuggestionLabel />
          <time className="submission-card__date" dateTime="2026-12-10T09:30:00+05:30">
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
            10 Dec 2026 · 9:30 AM
          </time>
          <span className="submission-card__id">#17825</span>
        </div>
        <h2 className="submission-card__title">Add more seating near the campus entrance</h2>
      </header>

      <details className="submission-card__details">
        <summary>
          <span className="submission-card__read-more">Read more…</span>
          <span className="submission-card__read-less">Read less</span>
        </summary>
        <p className="submission-card__description">
          A few benches near the main entrance would give students a place to sit between classes.
          The sheltered area beside the entrance would be a good spot, especially for students waiting for transport on rainy days.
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
        <RatingButtons />
        <ReportIcon />
      </footer>
    </article>
  );
}
