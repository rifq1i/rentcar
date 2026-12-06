import { useEffect, useState } from "react";
import { CheckCircle, CreditCard } from "lucide-react";

import { getAdminPayments, verifyPayment } from "../../services/paymentService";

function ManagePayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Mengambil data pembayaran
  const loadPayments = async () => {
    try {
      const data = await getAdminPayments();

      setPayments(data);
      setError("");
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message || "Gagal mengambil data pembayaran.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    getAdminPayments()
      .then((data) => {
        if (isMounted) {
          setPayments(data);
        }
      })
      .catch((err) => {
        console.error(err);

        if (isMounted) {
          setError(
            err.response?.data?.message || "Gagal mengambil data pembayaran.",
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

  // Verifikasi pembayaran
  const handleVerify = async (payment) => {
    const confirmed = window.confirm(
      `Verifikasi pembayaran ${payment.payment_code}?`,
    );

    if (!confirmed) return;

    setProcessingId(payment.id);
    setError("");
    setSuccess("");

    try {
      await verifyPayment(payment.id);

      setSuccess(`Pembayaran ${payment.payment_code} berhasil diverifikasi.`);

      await loadPayments();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message || "Gagal memverifikasi pembayaran.",
      );
    } finally {
      setProcessingId(null);
    }
  };

  const formatPrice = (price) => Number(price || 0).toLocaleString("id-ID");

  const statusStyle = {
    pending: "bg-amber-100 text-amber-700",
    paid: "bg-green-100 text-green-700",
    failed: "bg-red-100 text-red-700",
    refunded: "bg-slate-100 text-slate-700",
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Manajemen Pembayaran
        </h1>

        <p className="text-slate-500 mt-1">
          Periksa dan verifikasi pembayaran customer.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-lg text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-50 text-green-700 p-4 rounded-lg text-sm">
          {success}
        </div>
      )}

      {/* TABLE */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-6 border-b flex items-center gap-3">
          <CreditCard className="text-blue-700" />

          <h2 className="font-bold text-lg">Daftar Pembayaran</h2>
        </div>

        {loading ? (
          <p className="p-6 text-slate-500">Memuat pembayaran...</p>
        ) : payments.length === 0 ? (
          <p className="p-6 text-slate-500">Belum ada pembayaran.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-5 py-4">Kode Pembayaran</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Booking</th>
                  <th className="px-5 py-4">Metode</th>
                  <th className="px-5 py-4">Nominal</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Aksi</th>
                </tr>
              </thead>

              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id} className="border-t">
                    <td className="px-5 py-4 font-semibold">
                      {payment.payment_code}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium">
                        {payment.booking?.user?.name || "-"}
                      </p>

                      <p className="text-xs text-slate-500">
                        {payment.booking?.user?.email || ""}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      {payment.booking?.booking_code || "-"}
                    </td>

                    <td className="px-5 py-4 capitalize">{payment.method}</td>

                    <td className="px-5 py-4 whitespace-nowrap font-semibold">
                      Rp {formatPrice(payment.amount)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                          statusStyle[payment.status] ||
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {payment.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      {payment.status === "pending" ? (
                        <button
                          onClick={() => handleVerify(payment)}
                          disabled={processingId === payment.id}
                          className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white px-3 py-2 rounded-lg text-xs font-semibold"
                        >
                          <CheckCircle size={15} />

                          {processingId === payment.id
                            ? "Memproses..."
                            : "Verifikasi"}
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">Selesai</span>
                      )}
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

export default ManagePayments;
