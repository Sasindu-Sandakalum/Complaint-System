import "./AgreementButtons.css";

export default function AgreementButtons() {
  return (
    <div className="agreement-buttons" role="group" aria-label="Reactions">
      <button className="agreement-buttons__button" type="button" aria-label="Agree, 24">
        <span className="agreement-buttons__icon" aria-hidden="true">👍</span>
        <span className="agreement-buttons__count">24</span>
      </button>
      <button className="agreement-buttons__button" type="button" aria-label="Disagree, 3">
        <span className="agreement-buttons__icon" aria-hidden="true">👎</span>
        <span className="agreement-buttons__count">3</span>
      </button>
    </div>
  );
}
