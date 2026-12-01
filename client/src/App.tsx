import Login from "./pages/Login/Login";
import Register from "./pages/Register/Register";
import UserDashboard from "./pages/User/Dashboard/UserDashboard";

import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Routes, Route } from "react-router";
import type { AuthResponse } from "./types/auth";

import type { BulletinSection } from "./pages/User/Dashboard/Bulletins";

type DashboardAccess = "checking" | "signed-out" | "denied" | "error" | { username: string };

function UserDashboardRoute({ section }: { section?: BulletinSection | "create" | "mine" }) {
  const [access, setAccess] = useState<DashboardAccess>("checking");

  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const response = await fetch("http://127.0.0.1:3000/api/auth/session", {
          credentials: "include"
        });
        if (!active) return;
        if (response.status === 401) {
          setAccess("signed-out");
          return;
        }
        if (!response.ok) {
          setAccess("error");
          return;
        }

        const session: AuthResponse = await response.json();
        if (!active) return;
        if (!session.status || !session.account?.role || !session.account.username) {
          setAccess("error");
          return;
        }
        setAccess(session.account.role === "User" ? { username: session.account.username } : "denied");
      } catch {
        if (active) setAccess("error");
      }
    }

    void checkSession();
    return () => { active = false; };
  }, []);

  if (access === "signed-out") return <Navigate to="/login" replace />;
  if (access === "denied") return <main><h1>403 Access Denied</h1></main>;
  if (access === "error") {
    return <main><p role="alert">Unable to check your session. Please refresh to try again.</p></main>;
  }
  if (access === "checking") return <main><p role="status">Checking your session…</p></main>;
  return <UserDashboard username={access.username} section={section} />;
}

function App() {

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login/>}/>
        <Route path="/register" element={<Register/>}/>
        <Route path="/user/dashboard" element={<UserDashboardRoute/>}/>
        <Route path="/submissions/new" element={<UserDashboardRoute section="create"/>}/>
        <Route path="/my-submissions" element={<UserDashboardRoute section="mine"/>}/>
        <Route path="/announcements" element={<UserDashboardRoute section="announcements"/>}/>
        <Route path="/notices" element={<UserDashboardRoute section="notices"/>}/>
        <Route path="/userDashboard" element={<Navigate to="/user/dashboard" replace/>}/>
      </Routes>
    </BrowserRouter>
  )
}

export default App
