import DashboardHeader from "../../../components/DashboardHeader";
import ProcessingQueue from "./ProcessingQueue";
import { useState } from "react";
import "./AuthoritativeDashboard.css";

export default function AuthoritativeDashboard({ username }: { username: string }) {
    const [logoutError, setLogoutError] = useState("");
    async function logout() {
        if (!window.confirm("Are you sure you want to log out?")) return;
        try {
            const response = await fetch("http://127.0.0.1:3000/api/auth/logout", { method: "POST", credentials: "include" });
            if (!response.ok) throw new Error();
            window.location.replace("/login");
        } catch { setLogoutError("Unable to log out. Please try again."); }
    }
    return (
        <div className="db-page aut-page">
            <svg className="db-symbols" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <defs>
                    <symbol id="aut-i-brand" viewBox="0 0 24 24"><path fill="var(--nibm-blue)" stroke="none" d="M2 7a5 5 0 0 1 5-5h10a5 5 0 0 1 5 5v9a5 5 0 0 1-5 5h-5l-5 3v-3a5 5 0 0 1-5-5z" /><path stroke="white" strokeWidth="2" d="M7 8h10M7 12h7M7 16h4" /></symbol>
                    <symbol id="aut-i-bell" viewBox="0 0 24 24"><path d="M18 8a6 6 0 0 0-12 0c0 6-2 7-3 9h18c-1-2-3-3-3-9ZM10 20a2.2 2.2 0 0 0 4 0" /></symbol>
                    <symbol id="aut-i-chevron" viewBox="0 0 24 24"><path d="m7 10 5 5 5-5" /></symbol>
                    <symbol id="aut-i-message-square-warning" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H9l-6 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM12 6v4m0 3v.1" /></symbol>
                    <symbol id="aut-i-message-square" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H9l-6 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></symbol>
                    <symbol id="aut-i-lightbulb" viewBox="0 0 24 24"><path d="M9 18c0-4-4-4.4-4-9a7 7 0 1 1 14 0c0 4.6-4 5-4 9ZM10 21h4" /></symbol>
                    <symbol id="aut-i-images" viewBox="0 0 24 24"><rect x="7" y="3" width="14" height="14" rx="2" /><path d="m8 14 4-4 3 3 3-4 3 3M3 7v12a2 2 0 0 0 2 2h12" /></symbol>
                    <symbol id="aut-i-star" viewBox="0 0 24 24"><path fill="currentColor" d="m12 2.8 2.8 5.8 6.4.9-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.6-4.5 6.4-.9Z" /></symbol>
                    <symbol id="mod-i-lock" viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></symbol>
                    <symbol id="mod-i-tag" viewBox="0 0 24 24"><path d="M3 4h8l10 10-7 7L3 10z" /><circle cx="7" cy="7.5" r=".8" /></symbol>
                    <symbol id="mod-i-images" viewBox="0 0 24 24"><rect x="7" y="3" width="14" height="14" rx="2" /><path d="m8 14 4-4 3 3 3-4 3 3M3 7v12a2 2 0 0 0 2 2h12" /></symbol>
                    <symbol id="mod-i-globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18" /></symbol>
                    <symbol id="mod-i-chevron-left" viewBox="0 0 24 24"><path d="m15 5-7 7 7 7" /></symbol>
                    <symbol id="mod-i-chevron-right" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7" /></symbol>
                </defs>
            </svg>
            <DashboardHeader>
                <div className="db-header-inner">
                    <a className="db-brand" href="#aut-workspace" aria-label="Anonymous Complaint System home">
                        <svg className="db-icon" aria-hidden="true"><use href="#aut-i-brand" /></svg>
                        <span>Anonymous<br />Complaint System</span>
                    </a>
                    <div className="db-tools">
                        <button type="button" className="db-bell db-icon-button" popoverTarget="aut-notifications" aria-label="Notifications"><svg className="db-icon" aria-hidden="true"><use href="#aut-i-bell" /></svg></button>
                        <div id="aut-notifications" popover="auto" className="db-panel db-notifications">
                            <strong>Notifications</strong>
                            <p>No notifications.</p>
                        </div>
                        <button type="button" className="db-account" popoverTarget="aut-account" aria-label={`Account menu for ${username}`}>
                            <span className="db-initial">{username.charAt(0).toUpperCase()}</span><span className="db-username">{username}</span><svg className="db-icon" aria-hidden="true"><use href="#aut-i-chevron" /></svg>
                        </button>
                        <div id="aut-account" popover="auto" className="db-panel db-account-menu">
                            <strong>{username}</strong>
                            <button type="button" onClick={logout}>Logout</button>
                            {logoutError && <p role="alert">{logoutError}</p>}
                        </div>
                    </div>
                </div>
            </DashboardHeader>
            <ProcessingQueue />
            <footer className="db-footer">
                <div>
                    <span>© 2026 NIBM. All rights reserved.</span>
                    <nav aria-label="Legal"><a role="link" aria-disabled="true">Privacy Policy</a><a role="link" aria-disabled="true">Terms of Use</a></nav>
                </div>
            </footer>
        </div>
    );
}
