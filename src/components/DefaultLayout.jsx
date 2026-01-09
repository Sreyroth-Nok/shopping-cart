import React, { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation, useNavigate, Link } from "react-router-dom";
import { useStateContext } from "../contexts/ContextProvider";
import axiosClient from "../axios-client";

function DefaultLayout() {
  const { user, token, notification, setUser, setToken } = useStateContext();
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    axiosClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;

    axiosClient.get("/user")
      .then(({ data }) => {
        if (data.role !== "admin") {
          // Not an admin - force logout and redirect
          setToken(null);
          setUser(null);
          localStorage.clear();
          sessionStorage.clear();
          navigate("/login", { state: { error: "Admin access required" }, replace: true });
        } else {
          setUser(data);
          setIsAdmin(true);
        }
      })
      .catch(() => {
        // Invalid token or auth error
        setToken(null);
        setUser(null);
        localStorage.clear();
        sessionStorage.clear();
        navigate("/login", { state: { error: "Authentication failed" }, replace: true });
      })
      .finally(() => setLoading(false));
  }, [token, navigate, setToken, setUser]);

  const onLogout = (e) => {
    e.preventDefault();
    axiosClient.post("/logout").finally(() => {
      setUser(null);
      setToken(null);
      localStorage.clear();
      sessionStorage.clear();
      navigate("/login", { replace: true });
    });
  };

  const isActiveLink = (path) =>
    location.pathname === path ? "bg-blue-700 text-white" : "text-gray-300";

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
      </div>
    );
  }

  if (!token || !isAdmin) {
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname, error: "Admin access required" }}
        replace
      />
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-blue-900 text-white p-6 hidden md:block">
        <h2 className="text-xl font-bold mb-8">Admin Panel</h2>
        <ul className="space-y-2">
          {[
            { path: "/dashboard", name: "Dashboard" },
            { path: "/dashboard/users", name: "Users" },
            { path: "/dashboard/products", name: "Products" },
            { path: "/dashboard/cate", name: "Category" },
            { path: "/dashboard/order", name: "Orders" },
            { path: "/dashboard/order-item", name: "OrderItemList" },
            { path: "/dashboard/customer", name: "Customer" },
            { path: "/dashboard/pay", name: "Payment" },
          ].map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={`block px-4 py-2 rounded hover:bg-blue-700 ${isActiveLink(item.path)}`}
              >
                {item.name}
              </Link>
            </li>
          ))}
        </ul>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        <header className="bg-white shadow p-4 flex justify-between items-center">
          <span>Welcome, <strong>{user?.name}</strong></span>
          <button
            onClick={onLogout}
            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
          >
            Logout
          </button>
        </header>

        <main className="flex-1 p-6">
          {notification && (
            <div className="mb-4 p-4 bg-blue-100 text-blue-800 rounded">{notification}</div>
          )}
          <div className="bg-white p-6 rounded shadow">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default DefaultLayout;
