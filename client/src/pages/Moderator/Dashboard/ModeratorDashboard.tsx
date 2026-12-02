import DashboardHeader from "../../../components/DashboardHeader";
import "./ModeratorDashboard.css";
import { useState } from "react";
import PendingReviews from "./PendingReviews";
import ReportedReviews from "./ReportedReviews";

export default function ModeratorDashboard({ username = "Nethmi" }: { username?: string }) {
    const [loggingOut, setLoggingOut] = useState(false);
    const [logoutError, setLogoutError] = useState("");

    async function handleLogout() {
        if (loggingOut || !window.confirm("Are you sure you want to log out?")) return;
        setLoggingOut(true);
        setLogoutError("");
        try {
            const response = await fetch("http://127.0.0.1:3000/api/auth/logout", {
                method: "POST", credentials: "include"
            });
            if (!response.ok) throw new Error();
            window.location.replace("/login");
        } catch {
            setLogoutError("Unable to log out. Please try again.");
            setLoggingOut(false);
        }
    }

    return (
        <div className="db-page mod-page">
            <svg className="db-symbols" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <defs>
                    <symbol id="mod-i-brand" viewBox="0 0 24 24"><path fill="var(--nibm-blue)" stroke="none" d="M2 7a5 5 0 0 1 5-5h10a5 5 0 0 1 5 5v9a5 5 0 0 1-5 5h-5l-5 3v-3a5 5 0 0 1-5-5z" /><path stroke="white" strokeWidth="2" d="M7 8h10M7 12h7M7 16h4" /></symbol>
                    <symbol id="mod-i-bell" viewBox="0 0 24 24"><path d="M18 8a6 6 0 0 0-12 0c0 6-2 7-3 9h18c-1-2-3-3-3-9ZM10 20a2.2 2.2 0 0 0 4 0" /></symbol>
                    <symbol id="mod-i-menu" viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18" /></symbol>
                    <symbol id="mod-i-x" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18" /></symbol>
                    <symbol id="mod-i-chevron" viewBox="0 0 24 24"><path d="m7 10 5 5 5-5" /></symbol>
                    <symbol id="mod-i-logout" viewBox="0 0 24 24"><path d="M10 4H5v16h5m4-12 4 4-4 4m-6-4h10" /></symbol>
                    <symbol id="mod-i-message-square-warning" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H9l-6 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM12 6v4m0 3v.1" /></symbol>
                    <symbol id="mod-i-message-square" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H9l-6 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></symbol>
                    <symbol id="mod-i-lightbulb" viewBox="0 0 24 24"><path d="M9 18c0-4-4-4.4-4-9a7 7 0 1 1 14 0c0 4.6-4 5-4 9ZM10 21h4" /></symbol>
                    <symbol id="mod-i-calendar" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M7 3v5m10-5v5M3 11h18" /></symbol>
                    <symbol id="mod-i-image" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3" /><circle cx="8.5" cy="8.5" r="1" /><path d="m3 17 5-4 3 2 5-6 5 5" /></symbol>
                    <symbol id="mod-i-check" viewBox="0 0 24 24"><path d="m5 12 4 4L19 6" /></symbol>
                    <symbol id="mod-i-circle-check" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></symbol>
                    <symbol id="mod-i-lock" viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></symbol>
                    <symbol id="mod-i-star" viewBox="0 0 24 24"><path fill="currentColor" d="m12 2.8 2.8 5.8 6.4.9-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.6-4.5 6.4-.9Z" /></symbol>
                    <symbol id="mod-i-tag" viewBox="0 0 24 24"><path d="M3 4h8l10 10-7 7L3 10z" /><circle cx="7" cy="7.5" r=".8" /></symbol>
                    <symbol id="mod-i-images" viewBox="0 0 24 24"><rect x="7" y="3" width="14" height="14" rx="2" /><path d="m8 14 4-4 3 3 3-4 3 3M3 7v12a2 2 0 0 0 2 2h12" /></symbol>
                    <symbol id="mod-i-globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18" /></symbol>
                    <symbol id="mod-i-message-square-plus" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H9l-6 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM12 6v8M8 10h8" /></symbol>
                    <symbol id="mod-i-chevron-left" viewBox="0 0 24 24"><path d="m15 5-7 7 7 7" /></symbol>
                    <symbol id="mod-i-chevron-right" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7" /></symbol>
                </defs>
            </svg>
            <DashboardHeader>
                <div className="db-header-inner">
                    <button className="db-icon-button db-menu-toggle" type="button" popoverTarget="mod-drawer" aria-label="Open navigation"><svg className="db-icon" aria-hidden="true"><use href="#mod-i-menu" /></svg></button>
                    <a className="db-brand" href="/moderator/dashboard" aria-label="Anonymous Complaint System home"><svg className="db-icon" aria-hidden="true"><use href="#mod-i-brand" /></svg><span>Anonymous<br />Complaint System</span></a>
                    <nav className="db-nav" aria-label="Moderator navigation">
                        <a href="/moderator/dashboard" aria-current="page">Home</a>
                        <a href="#mod-pending-panel">Pending Review</a>
                        <a href="#mod-reported-panel">Reports</a>
                    </nav>
                    <div className="db-tools">
                        <button className="db-bell db-icon-button" type="button" popoverTarget="mod-notifications" aria-label="Notifications"><svg className="db-icon" aria-hidden="true"><use href="#mod-i-bell" /></svg></button>
                        <div id="mod-notifications" popover="auto" className="db-panel db-notifications">
                            <strong>Notifications</strong>
                            <ul><li>A new submission is awaiting review.</li></ul>
                        </div>
                        <button className="db-account" type="button" popoverTarget="mod-account" aria-label={`Account menu for ${username}`}>
                            <span className="db-initial">{username.charAt(0).toUpperCase()}</span>
                            <span className="db-username">{username}</span>
                            <svg className="db-icon" aria-hidden="true"><use href="#mod-i-chevron" /></svg>
                        </button>
                        <div id="mod-account" popover="auto" className="db-panel db-account-menu">
                            <strong>{username}</strong>
                            <button type="button" onClick={handleLogout} disabled={loggingOut}>
                                <svg className="db-icon" aria-hidden="true"><use href="#mod-i-logout" /></svg>
                                {loggingOut ? "Logging out…" : "Logout"}
                            </button>
                            {logoutError && <p role="alert">{logoutError}</p>}
                        </div>
                    </div>
                </div>
            </DashboardHeader>
            <nav id="mod-drawer" className="db-drawer" popover="auto" aria-label="Moderator mobile navigation">
                <div className="db-drawer-top">
                    <span className="db-brand"><svg className="db-icon" aria-hidden="true"><use href="#mod-i-brand" /></svg><span>Anonymous<br />Complaint System</span></span>
                    <button className="db-icon-button" type="button" popoverTarget="mod-drawer" popoverTargetAction="hide" aria-label="Close navigation"><svg className="db-icon" aria-hidden="true"><use href="#mod-i-x" /></svg></button>
                </div>
                <a href="/moderator/dashboard" aria-current="page">Home</a>
                <a href="#mod-pending-panel">Pending Review</a>
                <a href="#mod-reported-panel">Reports</a>
            </nav>
            <main className="db-main">
                <div className="mod-queues">
                    <section className="mod-panel" id="mod-pending-panel" aria-label="Pending Review">
                        <div className="mod-toolbar">
                            <div className="mod-type-tabs" role="group" aria-label="Pending submission type">
                                <label className="mod-choice">
                                    <input type="radio" id="mod-complaints" name="mod-type" aria-controls="mod-complaints-list" defaultChecked />
                                    <span>Complaints</span>
                                </label>
                                <label className="mod-choice">
                                    <input type="radio" id="mod-feedback" name="mod-type" aria-controls="mod-feedback-list" />
                                    <span>Feedback</span>
                                </label>
                                <label className="mod-choice">
                                    <input type="radio" id="mod-suggestions" name="mod-type" aria-controls="mod-suggestions-list" />
                                    <span>Suggestions</span>
                                </label>
                            </div>
                            <label className="mod-sort">
                                Sort by:
                                <span>
                                    <select defaultValue="newest">
                                        <option value="newest">Newest First</option>
                                        <option value="oldest">Oldest First</option>
                                    </select>
                                    <svg className="db-icon" aria-hidden="true"><use href="#mod-i-chevron" /></svg>
                                </span>
                            </label>
                        </div>
                        <PendingReviews />
                    </section>
                    <section className="mod-panel" id="mod-reported-panel" aria-label="Reports">
                        <div className="mod-toolbar">
                            <label className="mod-sort">
                                Sort by:
                                <span>
                                    <select defaultValue="newest">
                                        <option value="newest">Newest First</option>
                                        <option value="oldest">Oldest First</option>
                                    </select>
                                    <svg className="db-icon" aria-hidden="true"><use href="#mod-i-chevron" /></svg>
                                </span>
                            </label>
                        </div>
                        <ReportedReviews />
                    </section>
                </div>
            </main>
            <footer className="db-footer">
                <div>
                    <span>© 2026 NIBM. All rights reserved.</span>
                    <nav aria-label="Legal">
                        <a role="link" aria-disabled="true">Privacy Policy</a>
                        <a role="link" aria-disabled="true">Terms of Use</a>
                    </nav>
                </div>
            </footer>
        </div>
    );
}
