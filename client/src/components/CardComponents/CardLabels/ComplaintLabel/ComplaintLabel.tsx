import "./ComplaintLabel.css";

export default function ComplaintLabel() {
  return (
    <span className="complaint-label">
      <svg
        className="complaint-label__icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M10.4 4.6a1.8 1.8 0 0 1 3.2 0l7.5 13a1.8 1.8 0 0 1-1.6 2.7h-15a1.8 1.8 0 0 1-1.6-2.7l7.5-13Z" />
        <path d="M12 9v4m0 3.5h.01" />
      </svg>
      Complaint
    </span>
  );
}
