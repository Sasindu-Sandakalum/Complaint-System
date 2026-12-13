import "../SubmissionCard/SubmissionCard.css";
import "./Announcementbar.css";

export default function Announcementbar() {
  return (
    <aside className="submission-card announcement-bar" aria-label="Announcement">
      <div className="announcement-bar__copy">
        <h2 className="submission-card__title announcement-bar__title">Campus notices</h2>
        <p className="submission-card__description">
          See the latest campus updates and reminders.
        </p>
      </div>
      <button className="announcement-bar__button" type="button" aria-label="View campus notices">
        <span className="announcement-bar__arrow" aria-hidden="true">→</span>
      </button>
    </aside>
  );
}
