
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { CalendarDays, Clock, FileText } from "lucide-react";

import { useAuth } from "../../context/useAuth";
import { createBooking } from "../../services/bookingService";

// Menghasilkan tanggal hari ini dalam format YYYY-MM-DD
const getToday = () => {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

// Menghitung durasi sewa, termasuk tanggal mulai dan selesai
const calculateDays = (startDate, endDate) => {
    if (!startDate || !endDate) return 0;

    const [startYear, startMonth, startDay] =
        startDate.split("-").map(Number);

    const [endYear, endMonth, endDay] =
        endDate.split("-").map(Number);

    const start = Date.UTC(startYear, startMonth - 1, startDay);
    const end = Date.UTC(endYear, endMonth - 1, endDay);

    return Math.floor((end - start) / 86400000) + 1;
};

function BookingForm({ car }) {
    const navigate = useNavigate();
    const { isAuthenticated, user } = useAuth();

    const [form, setForm] = useState({
        start_date: "",
        end_date: "",
        pickup_time: "",
        return_time: "",
        notes: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const totalDays = calculateDays(
        form.start_date,
        form.end_date
    );

    const estimatedPrice =
        totalDays > 0
            ? totalDays * Number(car.price_per_day)
            : 0;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!isAuthenticated) {
            navigate("/login");
            return;
        }

        if (user?.role !== "customer") {
            setError("Hanya customer yang dapat membuat booking.");
            return;
        }

        if (car.status !== "available") {
            setError("Mobil ini sedang tidak tersedia.");
            return;
        }

        if (totalDays <= 0) {
            setError("Tanggal selesai harus sama atau setelah tanggal mulai.");
            return;
        }

        setLoading(true);

        try {
            await createBooking({
                car_id: car.id,
                start_date: form.start_date,
                end_date: form.end_date,
                pickup_time: form.pickup_time || null,
                return_time: form.return_time || null,
                notes: form.notes.trim() || null,
            });

            navigate("/customer/bookings", {
                replace: true,
                state: {
                    success: "Booking berhasil dibuat. Silakan periksa riwayat booking kamu.",
                },
            });

        } catch (err) {
            console.error(err);

            const validationError = Object.values(
                err.response?.data?.errors || {}
            ).flat()[0];

            setError(
                validationError ||
                err.response?.data?.message ||
                "Booking gagal dibuat. Silakan coba kembali."
            );
        } finally {
            setLoading(false);
        }
    };

    // Pengunjung yang belum login
    if (!isAuthenticated) {
        return (
            <section className="mt-8 border border-slate-200 rounded-xl p-6 bg-slate-50">
                <h3 className="font-bold text-lg">
                    Ingin menyewa mobil ini?
                </h3>

                <p className="text-sm text-slate-500 mt-2">
                    Silakan login terlebih dahulu untuk melakukan booking.
                </p>

                <Link
                    to="/login"
                    className="inline-block mt-5 bg-blue-700 hover:bg-blue-800 text-white px-5 py-3 rounded-lg font-semibold"
                >
                    Login untuk Booking
                </Link>
            </section>
        );
    }

    if (user?.role !== "customer") {
        return (
            <section className="mt-8 border border-slate-200 rounded-xl p-6">
                <p className="text-sm text-slate-500">
                    Fitur booking hanya tersedia untuk akun customer.
                </p>
            </section>
        );
    }

    return (
        <section className="mt-8 border border-slate-200 rounded-xl p-6">

            <h3 className="text-xl font-bold">
                Formulir Booking
            </h3>

            <p className="text-sm text-slate-500 mt-2">
                Tentukan jadwal penyewaan mobil kamu.
            </p>

            {error && (
                <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm mt-5">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5 mt-6">

                {/* START DATE */}
                <div>
                    <label className="block text-sm font-medium mb-2">
                        Tanggal Mulai
                    </label>

                    <div className="flex items-center gap-2 border rounded-lg px-3">
                        <CalendarDays size={18} className="text-blue-600" />

                        <input
                            type="date"
                            name="start_date"
                            min={getToday()}
                            value={form.start_date}
                            onChange={handleChange}
                            required
                            className="w-full py-3 outline-none"
                        />
                    </div>
                </div>

                {/* END DATE */}
                <div>
                    <label className="block text-sm font-medium mb-2">
                        Tanggal Selesai
                    </label>

                    <div className="flex items-center gap-2 border rounded-lg px-3">
                        <CalendarDays size={18} className="text-blue-600" />

                        <input
                            type="date"
                            name="end_date"
                            min={form.start_date || getToday()}
                            value={form.end_date}
                            onChange={handleChange}
                            required
                            className="w-full py-3 outline-none"
                        />
                    </div>
                </div>

                {/* PICKUP AND RETURN TIME */}
                <div className="grid sm:grid-cols-2 gap-4">

                    <div>
                        <label className="block text-sm font-medium mb-2">
                            Waktu Penjemputan
                        </label>

                        <div className="flex items-center gap-2 border rounded-lg px-3">
                            <Clock size={18} className="text-blue-600" />

                            <input
                                type="time"
                                name="pickup_time"
                                value={form.pickup_time}
                                onChange={handleChange}
                                className="w-full py-3 outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">
                            Waktu Pengembalian
                        </label>

                        <div className="flex items-center gap-2 border rounded-lg px-3">
                            <Clock size={18} className="text-blue-600" />

                            <input
                                type="time"
                                name="return_time"
                                value={form.return_time}
                                onChange={handleChange}
                                className="w-full py-3 outline-none"
                            />
                        </div>
                    </div>

                </div>

                {/* NOTES */}
                <div>
                    <label className="block text-sm font-medium mb-2">
                        Catatan Tambahan
                    </label>

                    <div className="flex items-start gap-2 border rounded-lg px-3">
                        <FileText size={18} className="text-blue-600 mt-3" />

                        <textarea
                            name="notes"
                            value={form.notes}
                            onChange={handleChange}
                            rows={3}
                            placeholder="Catatan tambahan (opsional)"
                            className="w-full py-3 outline-none resize-none"
                        />
                    </div>
                </div>

                {/* PRICE ESTIMATION */}
                <div className="bg-blue-50 rounded-xl p-5">
                    <p className="text-sm text-slate-600">
                        Estimasi biaya sewa
                    </p>

                    <div className="flex justify-between mt-3 text-sm">
                        <span>Harga per hari</span>

                        <span>
                            Rp {Number(car.price_per_day).toLocaleString("id-ID")}
                        </span>
                    </div>

                    <div className="flex justify-between mt-2 text-sm">
                        <span>Durasi sewa</span>

                        <span>
                            {totalDays > 0 ? `${totalDays} hari` : "-"}
                        </span>
                    </div>

                    <div className="border-t border-blue-200 mt-4 pt-4 flex justify-between items-center">
                        <span className="font-semibold">
                            Estimasi Total
                        </span>

                        <span className="text-blue-700 font-bold text-xl">
                            Rp {estimatedPrice.toLocaleString("id-ID")}
                        </span>
                    </div>

                    <p className="text-xs text-slate-500 mt-3">
                        Estimasi ini belum termasuk biaya tambahan atau diskon.
                        Harga final dihitung oleh server.
                    </p>
                </div>

                {/* SUBMIT */}
                <button
                    type="submit"
                    disabled={loading || car.status !== "available"}
                    className="w-full bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white py-3 rounded-lg font-semibold transition"
                >
                    {loading ? "Memproses Booking..." : "Buat Booking"}
                </button>

            </form>
        </section>
    );
}

export default BookingForm;
