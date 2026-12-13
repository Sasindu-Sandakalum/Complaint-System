import "./RatingButtons.css";

const starIcon = (
  <svg className="rating-buttons__star" viewBox="0 0 24 24" aria-hidden="true">
    <path d="m12 2.5 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z" />
  </svg>
);

export default function RatingButtons() {
  return (
    <div className="rating-buttons">
      <div className="rating-buttons__stars" role="group" aria-label="Star rating">
        <button className="rating-buttons__button" type="button" aria-label="Rate 1 star">
          {starIcon}
        </button>
        <button className="rating-buttons__button" type="button" aria-label="Rate 2 stars">
          {starIcon}
        </button>
        <button className="rating-buttons__button" type="button" aria-label="Rate 3 stars">
          {starIcon}
        </button>
        <button className="rating-buttons__button" type="button" aria-label="Rate 4 stars">
          {starIcon}
        </button>
        <button className="rating-buttons__button" type="button" aria-label="Rate 5 stars">
          {starIcon}
        </button>
      </div>
      <p className="rating-buttons__summary">
        <strong className="rating-buttons__average">4.1</strong>
        <span className="rating-buttons__count">(128 ratings)</span>
      </p>
    </div>
  );
}
