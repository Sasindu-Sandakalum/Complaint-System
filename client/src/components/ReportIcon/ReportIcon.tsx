import "./ReportIcon.css";

export default function ReportIcon() {
  return (
    <button className="report-icon" type="button" aria-label="Report submission">
      <span className="report-icon__flag" aria-hidden="true" />
    </button>
  );
}
