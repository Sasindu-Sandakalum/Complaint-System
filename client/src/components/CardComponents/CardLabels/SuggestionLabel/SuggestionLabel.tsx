import "./SuggestionLabel.css";

export default function SuggestionLabel() {
  return (
    <span className="suggestion-label">
      <svg
        className="suggestion-label__icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M9 17v-1a3 3 0 0 0-1.4-2.6 6 6 0 1 1 8.8 0A3 3 0 0 0 15 16v1H9Z" />
        <path d="M9 20h6m-5 2h4" />
      </svg>
      Suggestion
    </span>
  );
}
