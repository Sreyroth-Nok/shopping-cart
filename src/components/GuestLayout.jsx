import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useStateContext } from "../contexts/ContextProvider";

function GuestLayout() {
  const { token } = useStateContext();
  
  // If user is already authenticated, redirect based on role
  if (token) {
    const role = localStorage.getItem('role');
    if (role === "admin") {
      return <Navigate to="/dashboard" />;
    } else {
      return <Navigate to="/home" />;
    }
  }

  return (
    <div className="login-signup-form">
      <div className="form">
        <Outlet />
      </div>
    </div>
  );
}

export default GuestLayout;
