import Login from "./pages/Authentication/Login/Login";
import Register from "./pages/Authentication/Register/Register";
import Dashboard from "./components/Dashboard/Dashboard";
import ModDashboard from "./pages/Moderator/Dashboard/ModDashboard";
import AuthDashboard from "./pages/Authoritative/Dashboard/AuthDashboard";
import AdminDashboard from "./pages/Administrator/Dashboard/AdminDashboard";
import UserComplaints from "./pages/User/UserComplaints/UserComplaints";
import UserSuggestions from "./pages/User/UserSuggestions/UserSuggestions";
import UserFeedbacks from "./pages/User/UserFeedbacks/UserFeedbacks";
import UserNotices from "./pages/User/UserNotices/UserNotices";
import MySubmissions from "./pages/User/MySubmission/MySubmission";
import CreateSubmission from "./pages/User/CreateSubmission/CreateSubmission";

import ProtectedRoute from "./components/ProtectedRoute";

import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import UserDashboard from "./pages/User/UserDashboard/UserDashboard";

function App() {

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login/>}/>
        <Route path="/register" element={<Register/>}/>

        <Route 
          path="/user" 
          element={
            <ProtectedRoute allowedRole="User">
              <Dashboard/>
            </ProtectedRoute>
          }
        >

          <Route
            path="/user/dashboard"
            element={
              <ProtectedRoute allowedRole="User">
                <UserDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/user/complaints"
            element={
              <ProtectedRoute allowedRole="User">
                <UserComplaints />
              </ProtectedRoute>
            }
          />

          <Route
            path="/user/suggestions"
            element={
              <ProtectedRoute allowedRole="User">
                <UserSuggestions />
              </ProtectedRoute>
            }
          />

          <Route
            path="/user/feedback"
            element={
              <ProtectedRoute allowedRole="User">
                <UserFeedbacks />
              </ProtectedRoute>
            }
          />

          <Route
            path="/user/notices"
            element={
              <ProtectedRoute allowedRole="User">
                <UserNotices />
              </ProtectedRoute>
            }
          />

          <Route
            path="/user/mysubmissions"
            element={
              <ProtectedRoute allowedRole="User">
                <MySubmissions />
              </ProtectedRoute>
            }
          />

          <Route
            path="/user/createsubmission"
            element={
              // <ProtectedRoute allowedRole="User">
                <CreateSubmission />
              // </ProtectedRoute>
            }
          />          
          </Route>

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

        
        
      </Routes>
    </BrowserRouter>
  )
}

export default App
