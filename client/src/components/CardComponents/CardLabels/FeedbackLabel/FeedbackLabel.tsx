import "./FeedbackLabel.css";

export default function FeedbackLabel() {
  return (
    <span className="feedback-label">
      <svg
        className="feedback-label__icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M8 4h8a5 5 0 0 1 5 5v3a5 5 0 0 1-5 5h-5l-6 4 1.4-4.3A5 5 0 0 1 3 12V9a5 5 0 0 1 5-5Z" />
        <path d="M8 9h8m-8 4h5" />
      </svg>
      Feedback
    </span>
  );
}
