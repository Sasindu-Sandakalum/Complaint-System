import Login from "./pages/Authentication/Login/Login";
import Register from "./pages/Authentication/Register/Register";
import UserDashboard from "./pages/User/Dashboard/UserDashboard";
import ModDashboard from "./pages/Moderator/Dashboard/ModDashboard";
import AuthDashboard from "./pages/Authoritative/Dashboard/AuthDashboard";
import AdminDashboard from "./pages/Administrator/Dashboard/AdminDashboard";
import UserComplaints from "./pages/User/UserComplaints/UserComplaints";
import UserSuggestions from "./pages/User/UserSuggestions/UserSuggestions";
import UserFeedbacks from "./pages/User/UserFeedbacks/UserFeedbacks";
import UserNotices from "./pages/User/UserNotices/UserNotices";
import MySubmissions from "./pages/User/MySubmission/MySubmission";

import ProtectedRoute from "./components/ProtectedRoute";

import { BrowserRouter, Routes, Route, Navigate } from "react-router";

function App() {

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login/>}/>
        <Route path="/register" element={<Register/>}/>

        <Route 
          path="/user/dashboard" 
          element={
            <ProtectedRoute allowedRole="User">
              <UserDashboard/>
            </ProtectedRoute>
          }
        />

        <Route 
          path="/moderator/dashboard" 
          element={
            <ProtectedRoute allowedRole="Moderator">
              <ModDashboard/>
            </ProtectedRoute>
          }
        />

        <Route 
          path="/authoritative/dashboard" 
          element={
            <ProtectedRoute allowedRole="Authoritative">
              <AuthDashboard/>
            </ProtectedRoute>
          }
        />

        <Route 
          path="/administrator/dashboard" 
          element={
            <ProtectedRoute allowedRole="Administrator">
              <AdminDashboard/>
            </ProtectedRoute>
          }
        />

        <Route
          path="/user/dashboard/complaints"
          element={
            <ProtectedRoute allowedRole="User">
              <UserComplaints />
            </ProtectedRoute>
          }
        />

        <Route
          path="/user/dashboard/suggestions"
          element={
            <ProtectedRoute allowedRole="User">
              <UserSuggestions />
            </ProtectedRoute>
          }
        />

        <Route
          path="/user/dashboard/feedback"
          element={
            <ProtectedRoute allowedRole="User">
              <UserFeedbacks />
            </ProtectedRoute>
          }
        />

        <Route
          path="/user/dashboard/notices"
          element={
            <ProtectedRoute allowedRole="User">
              <UserNotices />
            </ProtectedRoute>
          }
        />

        <Route
          path="/user/dashboard/mysubmissions"
          element={
            <ProtectedRoute allowedRole="User">
              <MySubmissions />
            </ProtectedRoute>
          }
        />
        
      </Routes>
    </BrowserRouter>
  )
}

export default App
