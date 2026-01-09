import { createBrowserRouter, Navigate } from "react-router-dom";

import { Login } from "./views/Login";
import Signup from "./views/Signup";
import NotFound from "./views/NotFound";

import DefaultLayout from "./components/DefaultLayout";
import PublicLayout from "./components/PublicLayout";
import GuestLayout from "./components/GuestLayout";


import Dashboard from "./views/Dashboard";
import Users from "./views/Users";
import Product from "./dashboard/products/Product";
import Category from "./dashboard/category/Category";
import Order from "./dashboard/order/Order";
import OrderItemList from "./dashboard/orderItem/OrderItemList";
import Customer from "./dashboard/Customer";
import Payment from "./dashboard/Payment";

import Home from "./page/Home";
import About from "./page/About";
import Contact from "./page/Contact";
import Shop from "./page/Shop";
import Checkout from "./page/Checkout";
import OrderDetails from "./page/OrderDetails";
import Account from "./views/Account";
import CartPage from "./page/CartPage";
import OrderHistory from './page/OrderHistory';
import ProductDetail from './page/ProductDetail';



const router = createBrowserRouter([
  { 
    path: "/", 
    element: <Navigate to="/home" replace /> 
  },

  // Guest routes (unauthenticated only)
  {
    path: "/",
    element: <GuestLayout />,
    children: [
      { path: "login", element: <Login /> },
      { path: "signup", element: <Signup /> },
    ],
  },

  // Public routes (accessible to all)
  {
    path: "/",
    element: <PublicLayout />,
    children: [
      { path: "home", element: <Home /> },
      { path: "about", element: <About /> },
      { path: "contact", element: <Contact /> },
      { path: "products", element: <Shop /> },
      {path: "cart", element: <CartPage />},
      { path: "checkout", element: <Checkout /> },
      { path: "orders/:orderId", element: <OrderDetails /> },
      { path: "orders", element: <OrderHistory /> },
      { path: "account", element: <Account /> },
    ],
  },

  // Admin routes (require admin role)
  {
    path: "/dashboard",
    element: <DefaultLayout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: "users", element: <Users /> },
      { path: "products", element: <Product /> },
      { path: "cate", element: <Category /> },
      { path: "order", element: <Order /> },
      { path: "order-item", element: <OrderItemList /> },
      { path: "customer", element: <Customer /> },
      { path: "pay", element: <Payment /> },
      { path: 'orders', element: <OrderHistory /> }
    ],
  },

  // 404
  { path: "*", element: <NotFound /> },

  {
    path: '/products/:id',
    element: <ProductDetail />
  },
]);

export default router;
