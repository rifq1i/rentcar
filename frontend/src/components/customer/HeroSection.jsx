
import { Search, MapPin, CalendarDays } from "lucide-react";

function HeroSection() {
    return (
        <section className="bg-slate-950 text-white">
            <div className="max-w-7xl mx-auto px-6 py-20">

                <div className="grid md:grid-cols-2 gap-12 items-center">

                    {/* Text */}
                    <div>
                        <span className="inline-block bg-blue-500/20 text-blue-300 px-4 py-2 rounded-full text-sm mb-6">
                            Rental Mobil Mudah & Terpercaya
                        </span>

                        <h1 className="text-4xl md:text-6xl font-bold leading-tight">
                            Perjalanan Lebih
                            <span className="text-blue-400"> Nyaman </span>
                            Bersama Kami.
                        </h1>

                        <p className="text-slate-300 mt-6 leading-relaxed max-w-lg">
                            Temukan mobil terbaik untuk perjalanan bisnis,
                            liburan, maupun kebutuhan harianmu dengan proses
                            pemesanan yang mudah dan cepat.
                        </p>

                        <div className="flex gap-4 mt-8">
                            <a
                                href="#cars"
                                className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-semibold transition"
                            >
                                Jelajahi Mobil
                            </a>

                            <a
                                href="#about"
                                className="border border-slate-600 hover:bg-slate-800 px-6 py-3 rounded-lg font-semibold transition"
                            >
                                Pelajari Kami
                            </a>
                        </div>
                    </div>

                    {/* Image */}
                    <div className="relative">
                        <img
                            src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1000"
                            alt="Mobil rental"
                            className="w-full h-80 md:h-[430px] object-cover rounded-2xl shadow-2xl"
                        />
                    </div>

                </div>

                {/* Search Box */}
                <div className="bg-white text-slate-900 rounded-2xl p-6 mt-16 shadow-xl">
                    <h3 className="font-bold text-xl mb-5">
                        Temukan Mobil Impianmu
                    </h3>

                    <div className="grid md:grid-cols-4 gap-4">

                        <div>
                            <label className="text-sm text-slate-500">
                                Lokasi
                            </label>
                            <div className="flex items-center gap-2 border rounded-lg px-3 py-3 mt-2">
                                <MapPin size={18} className="text-blue-600" />
                                <input
                                    type="text"
                                    placeholder="Lokasi penjemputan"
                                    className="w-full outline-none text-sm"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-sm text-slate-500">
                                Tanggal Mulai
                            </label>
                            <div className="flex items-center gap-2 border rounded-lg px-3 py-3 mt-2">
                                <CalendarDays size={18} className="text-blue-600" />
                                <input
                                    type="date"
                                    className="w-full outline-none text-sm"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-sm text-slate-500">
                                Tanggal Selesai
                            </label>
                            <div className="flex items-center gap-2 border rounded-lg px-3 py-3 mt-2">
                                <CalendarDays size={18} className="text-blue-600" />
                                <input
                                    type="date"
                                    className="w-full outline-none text-sm"
                                />
                            </div>
                        </div>

                        <div className="flex items-end">
                            <button className="w-full bg-blue-700 hover:bg-blue-800 text-white py-3 rounded-lg font-semibold flex justify-center items-center gap-2 transition">
                                <Search size={18} />
                                Cari Mobil
                            </button>
                        </div>

                    </div>
                </div>

            </div>
        </section>
    );
}

export default HeroSection;
