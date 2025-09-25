import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from "react-router-dom";
import axios from "axios";

import Login from "./components/Login.jsx";
import Students from "./components/Students.jsx";
import Reports from "./components/Reports.jsx";
import Attendance from "./components/Attendance.jsx";
import Analytics from "./components/Analytics.jsx";

// Axios JWT interceptor
axios.interceptors.request.use(config => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Protected Route
const ProtectedRoute = ({ user, allowedRoles, children }) => {
  if (!user) return <Navigate to="/" />;
  if (!allowedRoles.includes(user.role.toLowerCase())) return <Navigate to="/" />;
  return children;
};

const App = () => {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return { username: payload.sub, role: payload.role.toLowerCase() };
    }
    return null;
  });

  if (!user) return <Login setUser={setUser} />;

  return (
    <Router>
      <div className="dashboard">
        {/* Sidebar */}
        <nav className="sidebar">
          <h3>Dashboard</h3>
          <p>{user.username} ({user.role})</p>
          <Link to="/students">Students</Link>
          <Link to="/reports">Reports</Link>
          <Link to="/attendance">Attendance</Link>
          <Link to="/analytics">Analytics</Link>
          <button
            className="btn-logout"
            onClick={() => {
              localStorage.removeItem("token");
              setUser(null);
            }}
          >
            Logout
          </button>
        </nav>

        {/* Main Content */}
        <main className="main-content">
          <Routes>
            <Route
              path="/students"
              element={
                <ProtectedRoute user={user} allowedRoles={["teacher", "student", "parent"]}>
                  <Students user={user} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/reports"
              element={
                <ProtectedRoute user={user} allowedRoles={["teacher", "student", "parent"]}>
                  <Reports user={user} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/attendance"
              element={
                <ProtectedRoute user={user} allowedRoles={["teacher", "student", "parent"]}>
                  <Attendance user={user} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/analytics"
              element={
                <ProtectedRoute user={user} allowedRoles={["teacher", "student", "parent"]}>
                  <Analytics user={user} />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/students" />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;
