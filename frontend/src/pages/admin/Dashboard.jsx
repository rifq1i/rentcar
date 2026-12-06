import { useEffect, useState } from "react";

import {
  CarFront,
  Users,
  CalendarCheck,
  Wallet,
  RefreshCw,
  CalendarDays,
  TrendingUp,
  Clock,
} from "lucide-react";

import { getAdminDashboard } from "../../services/dashboardService";

function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // =====================================
  // FETCH DASHBOARD DATA
  // =====================================

  useEffect(() => {
    let isMounted = true;

    getAdminDashboard()
      .then((data) => {
        if (isMounted) {
          setDashboard(data);
          setError("");
        }
      })
      .catch((err) => {
        console.error(err);

        if (isMounted) {
          setError(
            err.response?.data?.message || "Gagal mengambil data dashboard.",
          );
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // =====================================
  // REFRESH
  // =====================================

  const handleRefresh = async () => {
    setRefreshing(true);
    setError("");

    try {
      const data = await getAdminDashboard();

      setDashboard(data);
    } catch (err) {
      console.error(err);

      setError(err.response?.data?.message || "Gagal memperbarui dashboard.");
    } finally {
      setRefreshing(false);
    }
  };

  // =====================================
  // FORMAT
  // =====================================

  const formatNumber = (value) => Number(value || 0).toLocaleString("id-ID");

  const formatPrice = (value) =>
    "Rp " + Number(value || 0).toLocaleString("id-ID");

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const bookingStatus = {
    pending: "bg-amber-100 text-amber-700",
    confirmed: "bg-blue-100 text-blue-700",
    ongoing: "bg-violet-100 text-violet-700",
    completed: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
  };

  // =====================================
  // LOADING
  // =====================================

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-80">
        <div className="text-center">
          <RefreshCw size={30} className="animate-spin mx-auto text-blue-700" />

          <p className="text-slate-500 mt-4">Memuat dashboard...</p>
        </div>
      </div>
    );
  }

  // =====================================
  // ERROR
  // =====================================

  if (error && !dashboard) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
        <p className="text-red-600 font-medium">{error}</p>

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="mt-5 bg-blue-700 text-white px-5 py-3 rounded-lg"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  if (!dashboard) return null;

  // =====================================
  // STATISTICS
  // =====================================

  const stats = [
    {
      title: "Total Mobil",
      value: formatNumber(dashboard.cars?.total),
      description: `${formatNumber(dashboard.cars?.available)} mobil tersedia`,
      icon: CarFront,
      iconStyle: "bg-blue-50 text-blue-700",
    },
    {
      title: "Total Customer",
      value: formatNumber(dashboard.customers?.total),
      description: "Customer terdaftar",
      icon: Users,
      iconStyle: "bg-violet-50 text-violet-700",
    },
    {
      title: "Total Booking",
      value: formatNumber(dashboard.bookings?.total),
      description: `${formatNumber(dashboard.bookings?.pending)} menunggu proses`,
      icon: CalendarCheck,
      iconStyle: "bg-amber-50 text-amber-700",
    },
    {
      title: "Total Pendapatan",
      value: formatPrice(dashboard.payments?.revenue),
      description: `${formatNumber(dashboard.payments?.paid)} pembayaran lunas`,
      icon: Wallet,
      iconStyle: "bg-green-50 text-green-700",
    },
  ];

  const monthly = dashboard.monthly || [];

  const maxBookings = Math.max(
    1,
    ...monthly.map((item) => Number(item.bookings || 0)),
  );

  const maxRevenue = Math.max(
    1,
    ...monthly.map((item) => Number(item.revenue || 0)),
  );

  const statusItems = [
    {
      label: "Pending",
      value: dashboard.bookings?.pending,
      color: "bg-amber-500",
    },
    {
      label: "Confirmed",
      value: dashboard.bookings?.confirmed,
      color: "bg-blue-500",
    },
    {
      label: "Ongoing",
      value: dashboard.bookings?.ongoing,
      color: "bg-violet-500",
    },
    {
      label: "Completed",
      value: dashboard.bookings?.completed,
      color: "bg-green-500",
    },
    {
      label: "Cancelled",
      value: dashboard.bookings?.cancelled,
      color: "bg-red-500",
    },
  ];

  // =====================================
  // MAIN RENDER
  // =====================================

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <p className="text-sm text-blue-700 font-semibold">OVERVIEW</p>

          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            Dashboard Admin
          </h1>

          <p className="text-slate-500 mt-1">
            Ringkasan aktivitas aplikasi RentCar.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 px-4 py-2.5 rounded-lg text-sm font-semibold"
        >
          <RefreshCw size={17} className={refreshing ? "animate-spin" : ""} />
          Refresh Data
        </button>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* STAT CARDS */}
      <section className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="bg-white border border-slate-200 rounded-xl p-6 hover:shadow-md transition"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-slate-500">{stat.title}</p>

                  <h2 className="text-2xl font-bold text-slate-900 mt-3 break-words">
                    {stat.value}
                  </h2>
                </div>

                <div className={`p-3 rounded-xl ${stat.iconStyle}`}>
                  <Icon size={24} />
                </div>
              </div>

              <p className="text-xs text-slate-500 mt-4">{stat.description}</p>
            </div>
          );
        })}
      </section>

      {/* CAR STATUS */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-center gap-2 mb-6">
          <CarFront className="text-blue-700" />

          <h2 className="font-bold text-lg">Status Ketersediaan Mobil</h2>
        </div>

        <div className="grid sm:grid-cols-3 gap-5">
          <div className="bg-green-50 rounded-xl p-5">
            <p className="text-sm text-green-700">Available</p>

            <h3 className="text-2xl font-bold text-green-800 mt-2">
              {formatNumber(dashboard.cars?.available)}
            </h3>
          </div>

          <div className="bg-amber-50 rounded-xl p-5">
            <p className="text-sm text-amber-700">Maintenance</p>

            <h3 className="text-2xl font-bold text-amber-800 mt-2">
              {formatNumber(dashboard.cars?.maintenance)}
            </h3>
          </div>

          <div className="bg-slate-100 rounded-xl p-5">
            <p className="text-sm text-slate-600">Inactive</p>

            <h3 className="text-2xl font-bold text-slate-800 mt-2">
              {formatNumber(dashboard.cars?.inactive)}
            </h3>
          </div>
        </div>
      </section>

      {/* BOOKING STATUS */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-center gap-2 mb-6">
          <CalendarCheck className="text-blue-700" />

          <h2 className="font-bold text-lg">Statistik Status Booking</h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {statusItems.map((item) => (
            <div
              key={item.label}
              className="border border-slate-200 rounded-xl p-4"
            >
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${item.color}`} />

                <span className="text-sm text-slate-500">{item.label}</span>
              </div>

              <h3 className="text-2xl font-bold mt-3">
                {formatNumber(item.value)}
              </h3>
            </div>
          ))}
        </div>
      </section>

      {/* CHARTS */}
      <section className="grid xl:grid-cols-2 gap-6">
        {/* BOOKING CHART */}
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-6">
            <CalendarDays className="text-blue-700" />

            <h2 className="font-bold text-lg">Booking Bulanan</h2>
          </div>

          <div className="h-56 flex items-end gap-3">
            {monthly.map((item) => {
              const value = Number(item.bookings || 0);

              const height =
                value > 0 ? Math.max(5, (value / maxBookings) * 100) : 0;

              return (
                <div
                  key={item.month}
                  className="flex-1 h-full flex flex-col justify-end items-center gap-2 min-w-0"
                >
                  <span className="text-xs font-semibold text-slate-600">
                    {value}
                  </span>

                  <div className="w-full flex-1 flex items-end">
                    <div
                      className="w-full bg-blue-600 hover:bg-blue-700 rounded-t-md transition"
                      style={{
                        height: `${height}%`,
                      }}
                      title={`${item.label}: ${value} booking`}
                    />
                  </div>

                  <span className="text-xs text-slate-500 truncate w-full text-center">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* REVENUE CHART */}
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="text-green-700" />

            <h2 className="font-bold text-lg">Pendapatan Bulanan</h2>
          </div>

          <div className="h-56 flex items-end gap-3">
            {monthly.map((item) => {
              const value = Number(item.revenue || 0);

              const height =
                value > 0 ? Math.max(5, (value / maxRevenue) * 100) : 0;

              return (
                <div
                  key={item.month}
                  className="flex-1 h-full flex flex-col justify-end items-center gap-2 min-w-0"
                >
                  <span className="text-xs font-semibold text-slate-600 truncate w-full text-center">
                    {value > 0 ? `${(value / 1000000).toFixed(1)} jt` : "0"}
                  </span>

                  <div className="w-full flex-1 flex items-end">
                    <div
                      className="w-full bg-green-500 hover:bg-green-600 rounded-t-md transition"
                      style={{
                        height: `${height}%`,
                      }}
                      title={`${item.label}: ${formatPrice(value)}`}
                    />
                  </div>

                  <span className="text-xs text-slate-500 truncate w-full text-center">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* RECENT BOOKINGS */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-6 border-b flex items-center gap-2">
          <Clock className="text-blue-700" />

          <h2 className="font-bold text-lg">Booking Terbaru</h2>
        </div>

        {dashboard.recent_bookings?.length === 0 ? (
          <p className="p-6 text-slate-500">Belum ada booking.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-5 py-4">Kode Booking</th>

                  <th className="px-5 py-4">Customer</th>

                  <th className="px-5 py-4">Mobil</th>

                  <th className="px-5 py-4">Tanggal</th>

                  <th className="px-5 py-4">Total</th>

                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {(dashboard.recent_bookings || []).map((booking) => (
                  <tr key={booking.id} className="border-t">
                    <td className="px-5 py-4 font-semibold">
                      {booking.booking_code}
                    </td>

                    <td className="px-5 py-4">{booking.user?.name || "-"}</td>

                    <td className="px-5 py-4">{booking.car?.name || "-"}</td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      {formatDate(booking.start_date)}
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      Rp {formatNumber(booking.total_price)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                          bookingStatus[booking.status] ||
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {booking.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
