import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute({ children, roles }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (roles && roles.length > 0 && !roles.includes(user.role)) {
    if (user.role === "Admin") return <Navigate to="/admin" replace />;
    if (user.role === "Guru") return <Navigate to="/guru" replace />;
    if (user.role === "Murid") return <Navigate to="/murid" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
}
