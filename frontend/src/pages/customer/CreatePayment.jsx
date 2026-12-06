
import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { CreditCard, ArrowLeft } from "lucide-react";

import { getBookingById } from "../../services/bookingService";
import { createPayment } from "../../services/paymentService";

function CreatePayment() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [booking, setBooking] = useState(null);
    const [method, setMethod] = useState("transfer bank");
    const [notes, setNotes] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");

    // Mengambil detail booking
    useEffect(() => {
        let isMounted = true;

        getBookingById(id)
            .then((data) => {
                if (isMounted) {
                    setBooking(data);
                }
            })
            .catch((err) => {
                console.error(err);

                if (isMounted) {
                    setError(
                        err.response?.data?.message ||
                        "Gagal mengambil detail booking."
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
    }, [id]);

    const formatPrice = (price) => {
        return Number(price || 0).toLocaleString("id-ID");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setError("");

        try {
            await createPayment({
                booking_id: booking.id,
                method,
                notes: notes.trim() || null,
            });

            navigate("/customer/payments", {
                replace: true,
                state: {
                    success: "Pembayaran berhasil dibuat. Status menunggu verifikasi.",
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
                "Gagal membuat pembayaran."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <p className="text-slate-500">
                Memuat detail booking...
            </p>
        );
    }

    if (error && !booking) {
        return (
            <div className="bg-red-50 text-red-700 p-5 rounded-xl">
                {error}
                <div>
                    <Link
                        to="/customer/bookings"
                        className="text-blue-700 font-semibold mt-3 inline-block"
                    >
                        Kembali ke Booking
                    </Link>
                </div>
            </div>
        );
    }

    if (!booking) return null;

    if (["cancelled", "completed"].includes(booking.status)) {
        return (
            <div className="bg-amber-50 text-amber-800 p-5 rounded-xl">
                Booking ini tidak dapat dibuatkan pembayaran.
            </div>
        );
    }

    return (
        <div className="max-w-3xl space-y-6">

            <Link
                to="/customer/bookings"
                className="inline-flex items-center gap-2 text-slate-600 hover:text-blue-700"
            >
                <ArrowLeft size={18} />
                Kembali ke Booking
            </Link>

            <div>
                <h1 className="text-2xl font-bold text-slate-900">
                    Pembayaran Booking
                </h1>

                <p className="text-slate-500 mt-1">
                    Periksa tagihan dan pilih metode pembayaran.
                </p>
            </div>

            {/* BOOKING SUMMARY */}
            <section className="bg-white border border-slate-200 rounded-xl p-6">

                <h2 className="font-bold text-lg mb-5">
                    Ringkasan Booking
                </h2>

                <div className="space-y-4">

                    <div className="flex justify-between gap-4">
                        <span className="text-slate-500">
                            Kode Booking
                        </span>

                        <strong>
                            {booking.booking_code}
                        </strong>
                    </div>

                    <div className="flex justify-between gap-4">
                        <span className="text-slate-500">
                            Mobil
                        </span>

                        <strong>
                            {booking.car?.name || "-"}
                        </strong>
                    </div>

                    <div className="flex justify-between gap-4">
                        <span className="text-slate-500">
                            Durasi
                        </span>

                        <strong>
                            {booking.total_days} hari
                        </strong>
                    </div>

                    <div className="border-t pt-4 flex justify-between gap-4">
                        <span className="font-semibold">
                            Total Tagihan
                        </span>

                        <strong className="text-blue-700 text-xl">
                            Rp {formatPrice(booking.total_price)}
                        </strong>
                    </div>

                </div>
            </section>

            {/* PAYMENT FORM */}
            <section className="bg-white border border-slate-200 rounded-xl p-6">

                <div className="flex items-center gap-3 mb-6">
                    <div className="bg-blue-50 text-blue-700 p-3 rounded-xl">
                        <CreditCard size={24} />
                    </div>

                    <div>
                        <h2 className="font-bold text-lg">
                            Metode Pembayaran
                        </h2>

                        <p className="text-sm text-slate-500">
                            Pilih metode pembayaran yang tersedia.
                        </p>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm mb-5">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">

                    <div>
                        <label className="block text-sm font-medium mb-2">
                            Metode Pembayaran
                        </label>

                        <select
                            value={method}
                            onChange={(e) => setMethod(e.target.value)}
                            className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        >
                            <option value="transfer bank">
                                Transfer Bank
                            </option>

                            <option value="tunai">
                                Tunai
                            </option>

                            <option value="payment gateway">
                                Payment Gateway
                            </option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">
                            Catatan Pembayaran
                        </label>

                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            rows={3}
                            placeholder="Catatan tambahan (opsional)"
                            className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div className="bg-blue-50 p-4 rounded-lg">
                        <p className="text-sm text-blue-800">
                            Nominal pembayaran dihitung oleh server
                            berdasarkan total booking kamu.
                        </p>
                    </div>

                    <button
                        type="submit"
                        disabled={saving}
                        className="w-full bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white py-3 rounded-lg font-semibold"
                    >
                        {saving
                            ? "Memproses..."
                            : "Buat Pembayaran"
                        }
                    </button>

                </form>
            </section>

        </div>
    );
}

export default CreatePayment;
