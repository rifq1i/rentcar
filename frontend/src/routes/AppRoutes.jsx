import { BrowserRouter, Routes, Route } from "react-router-dom";

// PUBLIC PAGES
import Home from "../pages/customer/Home";
import Cars from "../pages/customer/Cars";
import CarDetail from "../pages/customer/CarDetail";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

// CUSTOMER
import CustomerLayout from "../layouts/CustomerLayout";
import CustomerDashboard from "../pages/customer/CustomerDashboard";
import CreatePayment from "../pages/customer/CreatePayment";
import MyPayments from "../pages/customer/MyPayments";

// ADMIN
import AdminLayout from "../layouts/AdminLayout";
import AdminDashboard from "../pages/admin/Dashboard";
import ManageCars from "../pages/admin/ManageCars";
import ManageCategories from "../pages/admin/ManageCategories";
import ManagePayments from "../pages/admin/ManagePayments";

// PROTECTED ROUTE
import ProtectedRoute from "./ProtectedRoute";
import MyBookings from "../pages/customer/MyBookings";
import ManageBookings from "../pages/admin/ManageBookings";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* PUBLIC */}
        <Route path="/" element={<Home />} />
        <Route path="/cars" element={<Cars />} />
        <Route path="/cars/:id" element={<CarDetail />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* CUSTOMER */}
        <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>
          <Route path="/customer" element={<CustomerLayout />}>
            <Route path="dashboard" element={<CustomerDashboard />} />
            <Route path="bookings" element={<MyBookings />} />
            <Route path="bookings/:id/payment" element={<CreatePayment />} />
            <Route path="payments" element={<MyPayments />} />
          </Route>
        </Route>

        {/* ADMIN */}
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="payments" element={<ManagePayments />} />
            <Route path="cars" element={<ManageCars />} />
            <Route path="bookings" element={<ManageBookings />} />
            <Route path="categories" element={<ManageCategories />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
