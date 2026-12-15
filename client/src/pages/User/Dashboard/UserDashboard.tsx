import Announcementbar from "../../../components/Announcementbar/Announcementbar";
import Navbar from "../../../components/Navbar/Navbar";
import NoticeCard from "../../../components/NoticeCard/NoticeCard";
import SubmissionCard from "../../../components/SubmissionCard/SubmissionCard";

import { userLinks } from "../../../Navigations/UserLinks";
import "./UserDashboard.css";

export default function UserDashboard() {

    return (
        <div className="user-dashboard">

            <Navbar links={ userLinks } homePath="/user/dashboard"/>

            <div className="user-dashboard__header">
                <Announcementbar/>
                <button className="user-dashboard__add-submission" type="button">
                    <span className="user-dashboard__add-icon" aria-hidden="true">+</span>
                    Add Submission
                </button>
            </div>

            <div className="user-dashboard__feed">
                <SubmissionCard/>
                <NoticeCard/>
            </div>

            

        </div>
    );

}
