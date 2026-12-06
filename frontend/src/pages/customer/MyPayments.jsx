
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { CreditCard, ArrowRight } from "lucide-react";

import { getMyPayments } from "../../services/paymentService";

function MyPayments() {
    const location = useLocation();

    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success] = useState(location.state?.success || "");

    useEffect(() => {
        let isMounted = true;

        getMyPayments()
            .then((data) => {
                if (isMounted) {
                    setPayments(data);
                }
            })
            .catch((err) => {
                console.error(err);

                if (isMounted) {
                    setError(
                        err.response?.data?.message ||
                        "Gagal mengambil riwayat pembayaran."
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

    const formatPrice = (price) =>
        Number(price || 0).toLocaleString("id-ID");

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleString("id-ID", {
            dateStyle: "medium",
            timeStyle: "short",
        });
    };

    const statusStyle = {
        pending: "bg-amber-100 text-amber-700",
        paid: "bg-green-100 text-green-700",
        failed: "bg-red-100 text-red-700",
        refunded: "bg-slate-100 text-slate-700",
    };

    return (
        <div className="space-y-6">

            <div>
                <h1 className="text-2xl font-bold text-slate-900">
                    Riwayat Pembayaran
                </h1>

                <p className="text-slate-500 mt-1">
                    Pantau status seluruh pembayaran booking kamu.
                </p>
            </div>

            {success && (
                <div className="bg-green-50 text-green-700 p-4 rounded-lg text-sm">
                    {success}
                </div>
            )}

            {error && (
                <div className="bg-red-50 text-red-700 p-4 rounded-lg text-sm">
                    {error}
                </div>
            )}

            {loading ? (
                <p className="text-slate-500 py-10">
                    Memuat riwayat pembayaran...
                </p>
            ) : payments.length === 0 ? (
                <div className="bg-white border rounded-xl p-10 text-center">
                    <CreditCard
                        size={48}
                        className="mx-auto text-slate-300"
                    />

                    <h2 className="font-bold text-xl mt-4">
                        Belum Ada Pembayaran
                    </h2>

                    <p className="text-slate-500 mt-2">
                        Pembayaran yang kamu buat akan muncul di sini.
                    </p>

                    <Link
                        to="/customer/bookings"
                        className="inline-flex items-center gap-2 bg-blue-700 text-white px-5 py-3 rounded-lg mt-6"
                    >
                        Lihat Booking
                        <ArrowRight size={17} />
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">

                    {payments.map((payment) => (
                        <div
                            key={payment.id}
                            className="bg-white border border-slate-200 rounded-xl p-6"
                        >

                            <div className="flex justify-between items-start gap-4">

                                <div>
                                    <p className="text-xs text-slate-500">
                                        Kode Pembayaran
                                    </p>

                                    <h3 className="font-bold text-lg mt-1">
                                        {payment.payment_code}
                                    </h3>
                                </div>

                                <span
                                    className={`px-3 py-2 rounded-full text-xs font-semibold capitalize ${
                                        statusStyle[payment.status] ||
                                        "bg-slate-100 text-slate-600"
                                    }`}
                                >
                                    {payment.status}
                                </span>

                            </div>

                            <div className="border-t border-b my-5 py-5 grid sm:grid-cols-2 gap-5">

                                <div>
                                    <p className="text-xs text-slate-500">
                                        Kode Booking
                                    </p>

                                    <p className="font-semibold mt-1">
                                        {payment.booking?.booking_code || "-"}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-500">
                                        Mobil
                                    </p>

                                    <p className="font-semibold mt-1">
                                        {payment.booking?.car?.name || "-"}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-500">
                                        Metode Pembayaran
                                    </p>

                                    <p className="font-semibold mt-1 capitalize">
                                        {payment.method}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-500">
                                        Tanggal Dibayar
                                    </p>

                                    <p className="font-semibold mt-1">
                                        {formatDate(payment.paid_at)}
                                    </p>
                                </div>

                            </div>

                            <div className="flex justify-between items-center">
                                <div>
                                    <p className="text-xs text-slate-500">
                                        Nominal Pembayaran
                                    </p>

                                    <p className="font-bold text-xl text-blue-700 mt-1">
                                        Rp {formatPrice(payment.amount)}
                                    </p>
                                </div>

                                <span className="text-xs text-slate-500">
                                    {payment.status === "pending"
                                        ? "Menunggu verifikasi admin"
                                        : payment.status === "paid"
                                            ? "Pembayaran telah diverifikasi"
                                            : "Periksa status pembayaran"
                                    }
                                </span>
                            </div>

                        </div>
                    ))}

                </div>
            )}

        </div>
    );
}

export default MyPayments;
