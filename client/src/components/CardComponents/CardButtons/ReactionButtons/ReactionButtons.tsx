import "./ReactionButton.css";

export default function ReactionButtons() {
  return (
    <div className="reaction-buttons" role="group" aria-label="Reactions">
      <button className="reaction-buttons__button" type="button" aria-label="Like, 24">
        <span className="reaction-buttons__icon" aria-hidden="true">👍</span>
        <span className="reaction-buttons__count">24</span>
      </button>
      <button className="reaction-buttons__button" type="button" aria-label="Love, 12">
        <span className="reaction-buttons__icon" aria-hidden="true">❤️</span>
        <span className="reaction-buttons__count">12</span>
      </button>
      <button className="reaction-buttons__button" type="button" aria-label="Heart eyes, 8">
        <span className="reaction-buttons__icon" aria-hidden="true">😍</span>
        <span className="reaction-buttons__count">8</span>
      </button>
      <button className="reaction-buttons__button" type="button" aria-label="Sparkles, 5">
        <span className="reaction-buttons__icon" aria-hidden="true">✨</span>
        <span className="reaction-buttons__count">5</span>
      </button>
      <button className="reaction-buttons__button" type="button" aria-label="Raised hands, 3">
        <span className="reaction-buttons__icon" aria-hidden="true">🙌</span>
        <span className="reaction-buttons__count">3</span>
      </button>
    </div>
  );
}
