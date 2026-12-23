import { Outlet } from "react-router";
import Navbar from "../Navbar/Navbar";

import { userLinks } from "../../Navigations/UserLinks";
import "./Dashboard.css";

export default function Dashboard() {

    return (
        <div className="user-dashboard">

            <Navbar links={ userLinks } homePath="/user/dashboard"/>

            <Outlet/>

            

            

        </div>
    );

}
