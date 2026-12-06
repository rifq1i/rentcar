import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, CarFront, ArrowRight } from "lucide-react";

import { getMyBookings } from "../../services/bookingService";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchBookings = async () => {
      try {
        const data = await getMyBookings();

        if (isMounted) {
          setBookings(data);
        }
      } catch (err) {
        console.error(err);

        if (isMounted) {
          setError(
            err.response?.data?.message || "Gagal mengambil riwayat booking.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchBookings();

    return () => {
      isMounted = false;
    };
  }, []);

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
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

  return (
    <>
      <div className=""></div>

      <main className="min-h-screen bg-slate-50">
        <section className="bg-slate-950 text-white py-14">
          <div className="max-w-7xl mx-auto px-6">
            <p className="text-blue-400 font-semibold">CUSTOMER AREA</p>

            <h1 className="text-3xl md:text-4xl font-bold mt-3">
              Riwayat Booking
            </h1>

            <p className="text-slate-300 mt-3">
              Pantau semua aktivitas penyewaan mobilmu.
            </p>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-6 py-12">
          <div className="flex justify-between items-center mb-8">
            <h2 className="font-bold text-xl">Daftar Penyewaan</h2>

            <Link
              to="/customer/dashboard"
              className="text-blue-700 font-semibold text-sm"
            >
              Dashboard
            </Link>
          </div>

          {/* LOADING */}
          {loading && (
            <p className="text-center py-16 text-slate-500">
              Memuat riwayat booking...
            </p>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="bg-red-50 text-red-700 p-5 rounded-xl">{error}</div>
          )}

          {/* EMPTY */}
          {!loading && !error && bookings.length === 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
              <CarFront size={55} className="mx-auto text-slate-300" />

              <h3 className="text-xl font-bold mt-5">Belum Ada Booking</h3>

              <p className="text-slate-500 mt-2">
                Kamu belum melakukan penyewaan mobil.
              </p>

              <Link
                to="/cars"
                className="inline-flex items-center gap-2 bg-blue-700 hover:bg-blue-800 text-white px-5 py-3 rounded-lg mt-6 font-semibold"
              >
                Cari Mobil
                <ArrowRight size={18} />
              </Link>
            </div>
          )}

          {/* BOOKING LIST */}
          {!loading && !error && bookings.length > 0 && (
            <div className="space-y-5">
              {bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="bg-white border border-slate-200 rounded-xl p-6"
                >
                  <div className="flex flex-wrap justify-between gap-4">
                    <div>
                      <p className="text-xs text-slate-500">Kode Booking</p>

                      <h3 className="font-bold text-lg mt-1">
                        {booking.booking_code}
                      </h3>
                    </div>

                    <span
                      className={`px-3 py-2 rounded-full text-xs font-semibold capitalize h-fit ${
                        statusStyle[booking.status] ||
                        "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <div className="border-t border-b my-5 py-5 grid md:grid-cols-3 gap-5">
                    <div>
                      <p className="text-xs text-slate-500">Mobil</p>

                      <p className="font-semibold mt-2">
                        {booking.car?.name || "Mobil"}
                      </p>

                      <p className="text-sm text-slate-500">
                        {booking.car?.brand || ""} {booking.car?.model || ""}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">
                        <CalendarDays size={15} className="inline mr-1" />
                        Periode Sewa
                      </p>

                      <p className="font-medium mt-2 text-sm">
                        {formatDate(booking.start_date)}
                      </p>

                      <p className="text-sm text-slate-500">
                        sampai {formatDate(booking.end_date)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Total Hari</p>

                      <p className="font-semibold mt-2">
                        {booking.total_days} hari
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-between items-center gap-4">
                    <div>
                      <p className="text-xs text-slate-500">Total Biaya</p>

                      <p className="text-blue-700 font-bold text-xl mt-1">
                        Rp {formatPrice(booking.total_price)}
                      </p>
                    </div>

                    <Link
                      to={`/customer/bookings/${booking.id}`}
                      className="text-blue-700 font-semibold text-sm hover:text-blue-900"
                    >
                      Detail Booking →
                    </Link>

                    {booking.status === "pending" && (
                      <Link
                        to={`/customer/bookings/${booking.id}/payment`}
                        className="inline-block bg-blue-700 hover:bg-blue-800 text-white px-4 py-2 rounded-lg text-sm font-semibold mt-4"
                      >
                        Buat Pembayaran
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <div className=""></div>
    </>
  );
}

export default MyBookings;
