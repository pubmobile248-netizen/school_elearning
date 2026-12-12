import React from "react";
import { Route, Routes } from "react-router-dom";
import LandingPage from "../pages/LandingPage.jsx";
import LoginPage from "../pages/LoginPage.jsx";
import AdminDashboard from "../pages/admin/AdminDashboard.jsx";
import GuruDashboard from "../pages/guru/GuruDashboard.jsx";
import MuridDashboard from "../pages/murid/MuridDashboard.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/admin/*"
        element={
          <ProtectedRoute roles={["Admin"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/guru/*"
        element={
          <ProtectedRoute roles={["Guru"]}>
            <GuruDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/murid/*"
        element={
          <ProtectedRoute roles={["Murid"]}>
            <MuridDashboard />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
