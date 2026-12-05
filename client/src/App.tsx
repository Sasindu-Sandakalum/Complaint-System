import Login from "./pages/Authentication/Login/Login";
import Register from "./pages/Authentication/Register/Register";
import UserDashboard from "./pages/User/Dashboard/UserDashboard";
import ModeratorDashboard from "./pages/Moderator/Dashboard/ModDashboard";
import AuthoritativeDashboard from "./pages/Authoritative/Dashboard/AuthDashboard";
import AdministratorDashboard from "./pages/Administrator/Dashboard/AdminDashboard";

import { Routes, Route, Navigate } from "react-router-dom";

function App() {

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />}/>
      <Route path="/login" element={<Login/>}/>
      <Route path="/register" element={<Register/>}/>
      <Route path="/user/dashboard" element={<UserDashboard/>}/>
      <Route path="/moderator/dashboard" element={<ModeratorDashboard/>}/>
      <Route path="/authoritative/dashboard" element={<AuthoritativeDashboard/>}/>
      <Route path="/administrator/dashboard" element={<AdministratorDashboard/>}/>
    </Routes>
  )
}

export default App
