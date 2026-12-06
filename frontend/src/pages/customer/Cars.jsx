
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";

import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";
import CarImage from "../../components/common/CarImage";

import { getCars } from "../../services/carService";

function Cars() {
    const [cars, setCars] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        const fetchCars = async () => {
            try {
                const data = await getCars();

                if (isMounted) {
                    setCars(data);
                }
            } catch (err) {
                console.error(err);

                if (isMounted) {
                    setError("Gagal mengambil data mobil.");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchCars();

        return () => {
            isMounted = false;
        };
    }, []);

    // SEARCH
    const filteredCars = cars.filter((car) => {
        const keyword = search.toLowerCase();

        return (
            car.name?.toLowerCase().includes(keyword) ||
            car.brand?.toLowerCase().includes(keyword) ||
            car.model?.toLowerCase().includes(keyword)
        );
    });

    return (
        <>
            <Navbar />

            <main className="min-h-screen bg-slate-50">

                {/* HEADER */}
                <section className="bg-slate-950 text-white py-16">
                    <div className="max-w-7xl mx-auto px-6">
                        <p className="text-blue-400 font-semibold">
                            KOLEKSI KENDARAAN
                        </p>

                        <h1 className="text-4xl font-bold mt-3">
                            Temukan Mobil Pilihanmu
                        </h1>

                        <p className="text-slate-300 mt-4">
                            Pilih kendaraan terbaik untuk perjalananmu.
                        </p>
                    </div>
                </section>

                <section className="max-w-7xl mx-auto px-6 py-12">

                    {/* SEARCH */}
                    <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3 mb-8">
                        <Search className="text-slate-400" />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama atau merek mobil..."
                            className="w-full outline-none"
                        />
                    </div>

                    {/* LOADING */}
                    {loading && (
                        <p className="text-center py-16 text-slate-500">
                            Memuat daftar mobil...
                        </p>
                    )}

                    {/* ERROR */}
                    {!loading && error && (
                        <p className="text-center py-16 text-red-600">
                            {error}
                        </p>
                    )}

                    {/* EMPTY */}
                    {!loading && !error && filteredCars.length === 0 && (
                        <div className="text-center py-16">
                            <h3 className="font-bold text-xl">
                                Mobil tidak ditemukan
                            </h3>

                            <p className="text-slate-500 mt-2">
                                Coba gunakan kata kunci pencarian lain.
                            </p>
                        </div>
                    )}

                    {/* CAR LIST */}
                    {!loading && !error && filteredCars.length > 0 && (
                        <>
                            <p className="text-slate-500 mb-6">
                                Menampilkan {filteredCars.length} mobil
                            </p>

                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">

                                {filteredCars.map((car) => (
                                    <div
                                        key={car.id}
                                        className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl transition"
                                    >
                                        {/* IMAGE */}
                                        <CarImage
                                            key={`${car.id}-${car.image || "no-image"}`}
                                            image={car.image}
                                            name={car.name}
                                            className="h-52"
                                        />

                                        <div className="p-5">

                                            <div className="flex justify-between items-center">
                                                <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold">
                                                    {car.category?.name || "Tanpa kategori"}
                                                </span>

                                                <span className={`text-sm font-semibold ${
                                                    car.status === "available"
                                                        ? "text-green-600"
                                                        : "text-slate-500"
                                                }`}>
                                                    {car.status}
                                                </span>
                                            </div>

                                            <h3 className="text-xl font-bold mt-4">
                                                {car.name}
                                            </h3>

                                            <p className="text-sm text-slate-500 mt-1">
                                                {car.brand} {car.model}
                                            </p>

                                            <div className="border-t mt-5 pt-5 flex justify-between items-center">
                                                <div>
                                                    <p className="text-xs text-slate-500">
                                                        Harga sewa
                                                    </p>

                                                    <p className="text-blue-700 font-bold">
                                                        Rp {Number(car.price_per_day).toLocaleString("id-ID")}

                                                        <span className="text-xs text-slate-500 font-normal">
                                                            /hari
                                                        </span>
                                                    </p>
                                                </div>

                                                <Link
                                                    to={`/cars/${car.id}`}
                                                    className="bg-blue-700 hover:bg-blue-800 text-white px-4 py-2 rounded-lg text-sm font-semibold transition"
                                                >
                                                    Detail
                                                </Link>
                                            </div>

                                        </div>
                                    </div>
                                ))}

                            </div>
                        </>
                    )}

                </section>
            </main>

            <Footer />
        </>
    );
}

export default Cars;
