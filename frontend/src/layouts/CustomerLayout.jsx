import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CarFront,
  LogOut,
  Home,
  CalendarDays,
  CreditCard,
} from "lucide-react";

import { useAuth } from "../context/useAuth";

function CustomerLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const navClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-lg transition ${
      isActive ? "bg-blue-700 text-white" : "text-slate-600 hover:bg-slate-100"
    }`;

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* SIDEBAR */}
      <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col">
        <Link to="/" className="p-6 border-b">
          <h1 className="text-2xl font-bold text-slate-900">
            Rent<span className="text-blue-700">Car.</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">Customer Dashboard</p>
        </Link>

        <nav className="p-4 space-y-2 flex-1">
          <NavLink to="/customer/dashboard" className={navClass}>
            <LayoutDashboard size={19} />
            Dashboard
          </NavLink>

          <NavLink to="/cars" className={navClass}>
            <CarFront size={19} />
            Jelajahi Mobil
          </NavLink>

          <NavLink to="/" end className={navClass}>
            <Home size={19} />
            Homepage
          </NavLink>

          <NavLink to="/customer/bookings" className={navClass}>
            <CalendarDays size={19} />
            Booking Saya
          </NavLink>

          <NavLink to="/customer/payments" className={navClass}>
            <CreditCard size={19} />
            Pembayaran Saya
          </NavLink>
        </nav>

        <div className="p-4 border-t">
          <p className="font-semibold text-slate-800 truncate">
            {user?.name || "Customer"}
          </p>
          <p className="text-xs text-slate-500 truncate">{user?.email}</p>

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 text-red-600 hover:bg-red-50 w-full px-4 py-3 rounded-lg mt-4 transition"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 min-w-0">
        <header className="bg-white border-b px-6 py-4 flex justify-between items-center">
          <div>
            <h2 className="font-semibold text-slate-800">Customer Area</h2>
            <p className="text-sm text-slate-500">
              Kelola aktivitas penyewaan mobilmu.
            </p>
          </div>

          <span className="text-sm bg-blue-50 text-blue-700 px-3 py-2 rounded-full font-medium">
            Customer
          </span>
        </header>

        <div className="p-6 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default CustomerLayout;
