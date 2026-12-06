
import { Link } from "react-router-dom";
import {
    CarFront,
    CalendarDays,
    CreditCard,
    ArrowRight,
} from "lucide-react";

import { useAuth } from "../../context/useAuth";

function CustomerDashboard() {
    const { user } = useAuth();

    const features = [
        {
            title: "Jelajahi Mobil",
            description: "Cari kendaraan yang sesuai kebutuhanmu.",
            icon: CarFront,
            link: "/cars",
            button: "Lihat Mobil",
        },
        {
            title: "Booking Saya",
            description: "Pantau dan kelola penyewaan mobil.",
            icon: CalendarDays,
            comingSoon: true,
        },
        {
            title: "Pembayaran",
            description: "Pantau status pembayaran penyewaan.",
            icon: CreditCard,
            comingSoon: true,
        },
    ];

    return (
        <div className="space-y-8">

            {/* WELCOME */}
            <section className="bg-gradient-to-r from-blue-800 to-blue-600 rounded-2xl p-8 text-white">
                <p className="text-blue-200 text-sm">
                    CUSTOMER DASHBOARD
                </p>

                <h1 className="text-3xl font-bold mt-3">
                    Selamat datang, {user?.name || "Customer"}!
                </h1>

                <p className="text-blue-100 mt-3 max-w-xl">
                    Senang melihatmu kembali. Temukan kendaraan
                    terbaik untuk perjalanan berikutnya.
                </p>

                <Link
                    to="/cars"
                    className="inline-flex items-center gap-2 bg-white text-blue-800 font-semibold px-5 py-3 rounded-lg mt-6 hover:bg-blue-50 transition"
                >
                    Cari Mobil
                    <ArrowRight size={18} />
                </Link>
            </section>

            {/* FEATURE CARDS */}
            <section>
                <h2 className="text-xl font-bold text-slate-800 mb-5">
                    Menu Customer
                </h2>

                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                    {features.map((feature) => {
                        const Icon = feature.icon;

                        return (
                            <div
                                key={feature.title}
                                className="bg-white border border-slate-200 rounded-xl p-6 hover:shadow-lg transition"
                            >
                                <div className="w-12 h-12 bg-blue-50 text-blue-700 rounded-xl flex items-center justify-center">
                                    <Icon size={25} />
                                </div>

                                <h3 className="font-bold text-lg mt-5">
                                    {feature.title}
                                </h3>

                                <p className="text-sm text-slate-500 mt-2 min-h-10">
                                    {feature.description}
                                </p>

                                {feature.link ? (
                                    <Link
                                        to={feature.link}
                                        className="inline-flex items-center gap-2 text-blue-700 font-semibold text-sm mt-5"
                                    >
                                        {feature.button}
                                        <ArrowRight size={16} />
                                    </Link>
                                ) : (
                                    <span className="inline-block text-xs font-medium text-slate-500 bg-slate-100 px-3 py-2 rounded-lg mt-5">
                                        Akan tersedia pada tahap berikutnya
                                    </span>
                                )}
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* ACCOUNT INFORMATION */}
            <section className="bg-white border border-slate-200 rounded-xl p-6">
                <h2 className="font-bold text-lg">
                    Informasi Akun
                </h2>

                <div className="grid sm:grid-cols-2 gap-5 mt-5">
                    <div>
                        <p className="text-sm text-slate-500">
                            Nama
                        </p>
                        <p className="font-medium mt-1">
                            {user?.name || "-"}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-slate-500">
                            Email
                        </p>
                        <p className="font-medium mt-1">
                            {user?.email || "-"}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-slate-500">
                            Nomor Telepon
                        </p>
                        <p className="font-medium mt-1">
                            {user?.phone || "-"}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-slate-500">
                            Role
                        </p>
                        <p className="font-medium mt-1 capitalize">
                            {user?.role || "-"}
                        </p>
                    </div>
                </div>
            </section>

        </div>
    );
}

export default CustomerDashboard;
