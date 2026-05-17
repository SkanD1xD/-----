import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./hooks/useAuth";
import Schedule from "./pages/Schedule";
import Login from "./pages/Login";
import AdminPanel from "./pages/AdminPanel";
import MyBookings from "./pages/MyBookings";

const PrivateRoute = ({ children, roles = [] }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (roles.length > 0 && !roles.includes(user.role))
    return <Navigate to="/schedule" />;
  return children;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route
            path="/my-bookings"
            element={
              <PrivateRoute>
                <MyBookings />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <PrivateRoute roles={["admin", "trainer"]}>
                <AdminPanel />
              </PrivateRoute>
            }
          />
          <Route path="/" element={<Navigate to="/schedule" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
