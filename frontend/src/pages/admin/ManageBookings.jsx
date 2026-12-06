import { useEffect, useState } from "react";
import {
  RefreshCw,
  CalendarDays,
  CarFront,
  CheckCircle,
  XCircle,
  PlayCircle,
  Flag,
} from "lucide-react";

import {
  getAdminBookings,
  updateBookingStatus,
} from "../../services/adminBookingService";

function ManageBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let isMounted = true;

    getAdminBookings()
      .then((data) => {
        if (isMounted) {
          setBookings(data);
        }
      })
      .catch((err) => {
        console.error(err);

        if (isMounted) {
          setError(
            err.response?.data?.message || "Gagal mengambil data booking.",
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

  const refreshBookings = async () => {
    setRefreshing(true);

    try {
      const data = await getAdminBookings();

      setBookings(data);
      setError("");
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message || "Gagal memperbarui data booking.",
      );
    } finally {
      setRefreshing(false);
    }
  };

  const handleStatusChange = async (booking, newStatus) => {
    const statusLabels = {
      confirmed: "mengonfirmasi",
      ongoing: "memulai penyewaan",
      completed: "menyelesaikan penyewaan",
      cancelled: "membatalkan",
    };

    const action = statusLabels[newStatus] || "mengubah";

    const confirmed = window.confirm(
      `Apakah kamu yakin ingin ${action} booking ${booking.booking_code}?`,
    );

    if (!confirmed) return;

    setProcessingId(booking.id);
    setError("");
    setSuccess("");

    try {
      const response = await updateBookingStatus(booking.id, newStatus);

      setSuccess(response.message || "Status booking berhasil diperbarui.");

      await refreshBookings();
    } catch (err) {
      console.error(err);

      const validationError = Object.values(
        err.response?.data?.errors || {},
      ).flat()[0];

      setError(
        validationError ||
          err.response?.data?.message ||
          "Gagal mengubah status booking.",
      );
    } finally {
      setProcessingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("id-ID");
  };

  const statusStyle = {
    pending: "bg-amber-100 text-amber-700",
    confirmed: "bg-blue-100 text-blue-700",
    ongoing: "bg-violet-100 text-violet-700",
    completed: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
  };

  const paymentStyle = {
    pending: "bg-amber-100 text-amber-700",
    paid: "bg-green-100 text-green-700",
    failed: "bg-red-100 text-red-700",
    refunded: "bg-slate-100 text-slate-700",
  };

  const renderActions = (booking) => {
    const isProcessing = processingId === booking.id;

    const hasPaidPayment = (booking.payments || []).some(
      (payment) => payment.status === "paid",
    );

    if (booking.status === "pending") {
      return (
        <div className="flex flex-col gap-2 min-w-36">
          {hasPaidPayment ? (
            <button
              disabled={isProcessing}
              onClick={() => handleStatusChange(booking, "confirmed")}
              className="flex items-center justify-center gap-2 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white px-3 py-2 rounded-lg text-xs font-semibold"
            >
              <CheckCircle size={15} />
              Konfirmasi
            </button>
          ) : (
            <p className="text-xs text-amber-700">Menunggu pembayaran</p>
          )}

          <button
            disabled={isProcessing}
            onClick={() => handleStatusChange(booking, "cancelled")}
            className="flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 disabled:opacity-50 text-red-600 px-3 py-2 rounded-lg text-xs font-semibold"
          >
            <XCircle size={15} />
            Batalkan
          </button>
        </div>
      );
    }

    if (booking.status === "confirmed") {
      return (
        <div className="flex flex-col gap-2 min-w-36">
          <button
            disabled={isProcessing}
            onClick={() => handleStatusChange(booking, "ongoing")}
            className="flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white px-3 py-2 rounded-lg text-xs font-semibold"
          >
            <PlayCircle size={15} />
            Mulai Sewa
          </button>

          <button
            disabled={isProcessing}
            onClick={() => handleStatusChange(booking, "cancelled")}
            className="flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 disabled:opacity-50 text-red-600 px-3 py-2 rounded-lg text-xs font-semibold"
          >
            <XCircle size={15} />
            Batalkan
          </button>
        </div>
      );
    }

    if (booking.status === "ongoing") {
      return (
        <button
          disabled={isProcessing}
          onClick={() => handleStatusChange(booking, "completed")}
          className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white px-3 py-2 rounded-lg text-xs font-semibold"
        >
          <Flag size={15} />
          Selesaikan
        </button>
      );
    }

    return <span className="text-xs text-slate-400">Tidak ada tindakan</span>;
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Manajemen Booking
          </h1>

          <p className="text-slate-500 mt-1">
            Pantau dan kelola seluruh penyewaan customer.
          </p>
        </div>

        <button
          onClick={refreshBookings}
          disabled={refreshing}
          className="inline-flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 px-4 py-2.5 rounded-lg text-sm font-semibold"
        >
          <RefreshCw size={17} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* ERROR */}
      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* SUCCESS */}
      {success && (
        <div className="bg-green-50 text-green-700 p-4 rounded-lg text-sm">
          {success}
        </div>
      )}

      {/* BOOKING TABLE */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-6 border-b flex justify-between items-center">
          <h2 className="font-bold text-lg">Daftar Booking</h2>

          <span className="text-sm text-slate-500">
            {bookings.length} booking
          </span>
        </div>

        {loading ? (
          <p className="p-6 text-slate-500">Memuat data booking...</p>
        ) : bookings.length === 0 ? (
          <div className="p-12 text-center">
            <CalendarDays size={45} className="mx-auto text-slate-300" />

            <h3 className="font-bold text-lg mt-4">Belum Ada Booking</h3>

            <p className="text-slate-500 mt-2 text-sm">
              Booking customer akan muncul di sini.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-5 py-4">Booking</th>

                  <th className="px-5 py-4">Customer</th>

                  <th className="px-5 py-4">Mobil</th>

                  <th className="px-5 py-4">Periode</th>

                  <th className="px-5 py-4">Total</th>

                  <th className="px-5 py-4">Pembayaran</th>

                  <th className="px-5 py-4">Status</th>

                  <th className="px-5 py-4">Aksi</th>
                </tr>
              </thead>

              <tbody>
                {bookings.map((booking) => {
                  const payments = booking.payments || [];

                  return (
                    <tr key={booking.id} className="border-t align-top">
                      {/* BOOKING CODE */}
                      <td className="px-5 py-4">
                        <p className="font-bold">{booking.booking_code}</p>

                        <p className="text-xs text-slate-500 mt-1">
                          {booking.total_days} hari
                        </p>
                      </td>

                      {/* CUSTOMER */}
                      <td className="px-5 py-4">
                        <p className="font-semibold">
                          {booking.user?.name || "-"}
                        </p>

                        <p className="text-xs text-slate-500 mt-1">
                          {booking.user?.email || ""}
                        </p>
                      </td>

                      {/* CAR */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <CarFront size={19} className="text-blue-600" />

                          <div>
                            <p className="font-semibold">
                              {booking.car?.name || "-"}
                            </p>

                            <p className="text-xs text-slate-500">
                              {booking.car?.brand || ""}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* DATE */}
                      <td className="px-5 py-4 whitespace-nowrap">
                        <p>{formatDate(booking.start_date)}</p>

                        <p className="text-xs text-slate-500 mt-1">
                          sampai {formatDate(booking.end_date)}
                        </p>
                      </td>

                      {/* TOTAL */}
                      <td className="px-5 py-4 whitespace-nowrap font-semibold">
                        Rp {formatPrice(booking.total_price)}
                      </td>

                      {/* PAYMENTS */}
                      <td className="px-5 py-4">
                        {payments.length === 0 ? (
                          <span className="text-slate-400">Belum ada</span>
                        ) : (
                          <div className="space-y-2">
                            {payments.map((payment) => (
                              <div key={payment.id}>
                                <p className="text-xs font-medium">
                                  {payment.payment_code}
                                </p>

                                <span
                                  className={`inline-block mt-1 px-2 py-1 rounded-full text-xs capitalize ${
                                    paymentStyle[payment.status] ||
                                    "bg-slate-100 text-slate-600"
                                  }`}
                                >
                                  {payment.status}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </td>

                      {/* BOOKING STATUS */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                            statusStyle[booking.status] ||
                            "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {booking.status}
                        </span>
                      </td>

                      {/* ACTION */}
                      <td className="px-5 py-4">{renderActions(booking)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default ManageBookings;
