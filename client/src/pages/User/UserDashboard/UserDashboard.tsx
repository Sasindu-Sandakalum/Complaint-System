import { useNavigate } from "react-router";
import Announcementbar from "../../../components/Announcementbar/Announcementbar";
import NoticeCard from "../../../components/NoticeCard/NoticeCard";
import SubmissionCard from "../../../components/SubmissionCard/SubmissionCard";

export default function UserDashboard() {

    const navigate = useNavigate();

    return (
        <div>
            <div className="user-dashboard__header">
                <Announcementbar/>
                <button className="user-dashboard__add-submission" type="button" onClick={() => navigate("/user/createsubmission")}>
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