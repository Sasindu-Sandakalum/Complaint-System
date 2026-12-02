import DashboardHeader from "../../../components/DashboardHeader";
import "./UserDashboard.css";
import Bulletins, { type BulletinSection } from "./Bulletins";
import PublicSubmissionFeed from "./PublicSubmissionFeed";
import CreateSubmission from "../Submissions/CreateSubmission";
import MySubmissions from "../Submissions/MySubmissions";
import { useState } from "react";

export default function UserDashboard({ username, section }: { username: string; section?: BulletinSection | "create" | "mine" }) {
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [logoutError, setLogoutError] = useState("");

    async function handleLogout() {
        if (isLoggingOut || !window.confirm("Are you sure you want to log out?")) return;

        setLogoutError("");
        setIsLoggingOut(true);
        try {
            const response = await fetch("http://127.0.0.1:3000/api/auth/logout", {
                method: "POST",
                credentials: "include"
            });
            if (response.ok) {
                window.location.replace("/login");
                return;
            }
            setLogoutError("Unable to log out. Please try again.");
        } catch {
            setLogoutError("Unable to connect to the server. Please try again.");
        }
        setIsLoggingOut(false);
    }

    return (
        <div className="db-page">
            <svg className="db-symbols" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <defs>
                    <symbol id="db-i-brand" viewBox="0 0 24 24"><path fill="var(--nibm-blue)" stroke="none" d="M2 7a5 5 0 0 1 5-5h10a5 5 0 0 1 5 5v9a5 5 0 0 1-5 5h-5l-5 3v-3a5 5 0 0 1-5-5z" /><path stroke="#ffffff" strokeWidth="2" d="M7 8h10M7 12h7M7 16h4" /></symbol>
                    <symbol id="db-i-bell" viewBox="0 0 24 24"><path d="M18 8a6 6 0 0 0-12 0c0 6-2 7-3 9h18c-1-2-3-3-3-9ZM10 20a2.2 2.2 0 0 0 4 0" /></symbol>
                    <symbol id="db-i-menu" viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18" /></symbol>
                    <symbol id="db-i-close" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18" /></symbol>
                    <symbol id="db-i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></symbol>
                    <symbol id="db-i-chevron" viewBox="0 0 24 24"><path d="m7 10 5 5 5-5" /></symbol>
                    <symbol id="db-i-logout" viewBox="0 0 24 24"><path d="M10 4H5v16h5m4-12 4 4-4 4m-6-4h10" /></symbol>
                    <symbol id="db-i-complaint" viewBox="0 0 24 24"><path d="M20 14a3 3 0 0 1-3 3h-6l-5 4v-4a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3Z" /><path d="M11.5 6.5v4m0 2.6v.2" /></symbol>
                    <symbol id="own-message" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H9l-6 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></symbol><symbol id="db-i-feedback" viewBox="0 0 24 24"><path d="M21 11a8.5 8.5 0 0 1-8.8 8.5 11 11 0 0 1-3.3-.5L4 21l.9-4.5A8 8 0 0 1 3 11a9 9 0 0 1 18 0Z" /><path d="M8.5 12.5a4 4 0 0 0 7 0M9 8.3v.3m6-.3v.3" /></symbol>
                    <symbol id="db-i-suggestion" viewBox="0 0 24 24"><path d="M9 18c0-4-4-4.4-4-9a7 7 0 1 1 14 0c0 4.6-4 5-4 9ZM10 21h4" /></symbol>
                    <symbol id="db-i-flag" viewBox="0 0 24 24"><path d="M5 21V4c5-4 9 4 14 0v10c-5 4-9-4-14 0" /></symbol>
                    <symbol id="db-i-calendar" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M7 3v5m10-5v5M3 11h18" /></symbol>
                    <symbol id="db-i-images" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3" /><circle cx="8.5" cy="8.5" r="1" /><path d="m3 17 5-4 3 2 5-6 5 5" /></symbol>
                    <symbol id="db-i-agree" viewBox="0 0 24 24"><path d="M7 10v11H3V10Zm1 0 5-7c2.5.5 2 4 .8 7H19a2 2 0 0 1 2 2.5l-1.5 6A3 3 0 0 1 17 21h-5l-4-1" /></symbol>
                    <symbol id="db-i-star" viewBox="0 0 24 24"><path fill="currentColor" d="m12 2.8 2.8 5.8 6.4.9-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.6-4.5 6.4-.9Z" /></symbol>
                    <symbol id="db-i-announcement" viewBox="0 0 24 24"><path d="m4 9 7-1 9-4v15l-9-4-7-1Zm3 6 2 6h3l-2-6m1-7v7" /></symbol>
                    <symbol id="db-i-notice" viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6Zm8 0v5h5M9 12h7m-7 4h5" /></symbol>
                    <symbol id="db-poster" viewBox="0 0 400 156">
                        <rect width="400" height="156" fill="var(--ink)" />
                        <g fill="none" stroke="#46558e" strokeWidth="1">
                            <circle cx="339" cy="61" r="102" /><circle cx="339" cy="61" r="88" /><circle cx="339" cy="61" r="74" /><circle cx="339" cy="61" r="60" />
                            <path d="m206 156 82-156m-64 156L306 0m-65 156L323 0" opacity=".45" />
                        </g>
                        <g fill="#ffffff" fontFamily="Manrope, Arial, sans-serif" fontSize="33" fontWeight="750" letterSpacing="-1.5">
                            <text x="23" y="64">Student</text><text x="23" y="104">Voice Forum</text>
                        </g>
                        <g transform="translate(237 31) rotate(-9 60 40)">
                            <path d="M18 0h88q13 0 13 13v42q0 13-13 13H64L43 85V68H18Q5 68 5 55V13Q5 0 18 0Z" fill="#c0cef0" />
                            <path d="M25 21h63m-63 12h47m-47 12h34" fill="none" stroke="var(--nibm-blue)" strokeWidth="4" strokeLinecap="round" />
                        </g>
                        <path d="M317 80h52q7 0 7 7v25q0 7-7 7h-5v10l-13-10h-34q-7 0-7-7V87q0-7 7-7Z" fill="var(--nibm-red)" />
                        <g fill="#ffffff"><circle cx="329" cy="100" r="3" /><circle cx="342" cy="100" r="3" /><circle cx="355" cy="100" r="3" /></g>
                    </symbol>
                    <symbol id="mod-i-message-square" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H9l-6 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></symbol>
                    <symbol id="mod-i-lock" viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></symbol>
                    <symbol id="mod-i-tag" viewBox="0 0 24 24"><path d="M3 4h8l10 10-7 7L3 10z" /><circle cx="7" cy="7.5" r=".8" /></symbol>
                    <symbol id="mod-i-globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18" /></symbol>
                    <symbol id="mod-i-chevron-left" viewBox="0 0 24 24"><path d="m15 5-7 7 7 7" /></symbol>
                    <symbol id="mod-i-chevron-right" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7" /></symbol>
                </defs>
            </svg>
            <DashboardHeader>
                <div className="db-header-inner">
                    <button className="db-icon-button db-menu-toggle" type="button" popoverTarget="db-drawer" aria-label="Open navigation"><svg className="db-icon" aria-hidden="true"><use href="#db-i-menu" /></svg></button>
                    <a className="db-brand" href="/user/dashboard" aria-label="Anonymous Complaint System home">
                        <svg className="db-icon" aria-hidden="true"><use href="#db-i-brand" /></svg>
                        <span>Anonymous<br />Complaint System</span>
                    </a>
                    <nav className="db-nav" aria-label="Main navigation">
                        <a className={section ? undefined : "db-current"} href="/user/dashboard" aria-current={section ? undefined : "page"}>Home</a>
                        <button type="button" popoverTarget="db-explore">Explore</button>
                        <div id="db-explore" popover="auto" className="db-panel db-nav-panel">
                            <strong>Explore</strong>
                            <a href="/complaints">Complaints</a>
                            <a href="/feedback">Feedback</a>
                            <a href="/suggestions">Suggestions</a>
                            <a href="/announcements" aria-current={section === "announcements" ? "page" : undefined}>Announcements</a>
                            <a href="/notices" aria-current={section === "notices" ? "page" : undefined}>Notices</a>
                        </div>
                        <button type="button" popoverTarget="db-personal">My Submissions</button>
                        <div id="db-personal" popover="auto" className="db-panel db-nav-panel">
                            <strong>My Submissions</strong>
                            <a href="/my-submissions">My Submissions</a>
                            <a href="/my-submissions/need-attention">Need Attention</a>
                        </div>
                    </nav>
                    <div className="db-tools">
                        <button className="db-bell db-icon-button" type="button" popoverTarget="db-notifications" aria-label="Notifications, unread messages"><svg className="db-icon" aria-hidden="true"><use href="#db-i-bell" /></svg></button>
                        <div id="db-notifications" popover="auto" className="db-panel db-notifications">
                            <strong>Notifications</strong>
                            <ul><li>A new campus announcement is available.</li></ul>
                            <p className="db-empty">No notifications.</p>
                        </div>
                        <button className="db-account" type="button" popoverTarget="db-account-menu" aria-label={`Account menu for ${username}`}>
                            <span className="db-initial">{username.charAt(0).toUpperCase()}</span>
                            <span className="db-username">{username}</span>
                            <svg className="db-icon" aria-hidden="true"><use href="#db-i-chevron" /></svg>
                        </button>
                        <div id="db-account-menu" popover="auto" className="db-panel db-account-menu">
                            <strong>{username}</strong>
                            <button type="button" onClick={handleLogout} disabled={isLoggingOut}>
                                <svg className="db-icon" aria-hidden="true"><use href="#db-i-logout" /></svg>
                                {isLoggingOut ? "Logging out…" : "Logout"}
                            </button>
                            {logoutError && <p role="alert">{logoutError}</p>}
                        </div>
                    </div>
                </div>
            </DashboardHeader>
            <nav id="db-drawer" className="db-drawer" popover="auto" aria-label="Mobile navigation">
                <div className="db-drawer-top"><span className="db-brand"><svg className="db-icon" aria-hidden="true"><use href="#db-i-brand" /></svg><span>Anonymous<br />Complaint System</span></span><button className="db-icon-button" type="button" popoverTarget="db-drawer" popoverTargetAction="hide" aria-label="Close navigation"><svg className="db-icon" aria-hidden="true"><use href="#db-i-close" /></svg></button></div>
                <a href="/user/dashboard" aria-current={section ? undefined : "page"}>Home</a>
                <strong>Explore</strong>
                <a href="/complaints">Complaints</a>
                <a href="/feedback">Feedback</a>
                <a href="/suggestions">Suggestions</a>
                <a href="/announcements" aria-current={section === "announcements" ? "page" : undefined}>Announcements</a>
                <a href="/notices" aria-current={section === "notices" ? "page" : undefined}>Notices</a>
                <strong>My Submissions</strong>
                <a href="/my-submissions">My Submissions</a>
                <a href="/my-submissions/need-attention">Need Attention</a>
            </nav>
            <main className="db-main">
                {section === "create" ? <CreateSubmission /> : section === "mine" ? <MySubmissions />
                    : section ? <Bulletins key={section} section={section} latest={false} /> : <>
                <section className="db-welcome" aria-labelledby="db-welcome">
                    <div>
                        <h1 id="db-welcome">Welcome, {username}!</h1>
                        <p>Share your voice and stay updated with the NIBM community.</p>
                    </div>
                    <a className="db-primary" href="/submissions/new"><svg className="db-icon" aria-hidden="true"><use href="#db-i-plus" /></svg>New Submission</a>
                </section>
                <div className="db-columns">
                    <PublicSubmissionFeed />
                    <aside className="db-aside">
                        <Bulletins section="announcements" latest />
                        <Bulletins section="notices" latest />
                    </aside>
                </div>
                </>}
            </main>
            <footer className="db-footer">
                <div><span>© 2026 NIBM. All rights reserved.</span><nav aria-label="Legal"><a role="link" aria-disabled="true">Privacy Policy</a><a role="link" aria-disabled="true">Terms of Use</a></nav></div>
            </footer>

        </div>
    );
}

