
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Users, Settings2 } from "lucide-react";

import { getCars } from "../../services/carService";
import CarImage from "../common/CarImage";

function FeaturedCars() {
    const [cars, setCars] = useState([]);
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

    return (
        <section id="cars" className="bg-slate-50 py-20">
            <div className="max-w-7xl mx-auto px-6">

                {/* HEADER */}
                <div className="flex justify-between items-end mb-10">
                    <div>
                        <p className="text-blue-700 font-semibold">
                            PILIHAN TERBAIK
                        </p>

                        <h2 className="text-3xl font-bold mt-2">
                            Mobil Populer
                        </h2>

                        <p className="text-slate-500 mt-2">
                            Temukan kendaraan yang cocok untuk perjalananmu.
                        </p>
                    </div>

                    <Link
                        to="/cars"
                        className="hidden sm:block text-blue-700 font-semibold hover:text-blue-900"
                    >
                        Lihat Semua →
                    </Link>
                </div>

                {/* LOADING */}
                {loading && (
                    <p className="text-center py-16 text-slate-500">
                        Memuat data mobil...
                    </p>
                )}

                {/* ERROR */}
                {!loading && error && (
                    <p className="text-center py-16 text-red-600">
                        {error}
                    </p>
                )}

                {/* EMPTY */}
                {!loading && !error && cars.length === 0 && (
                    <p className="text-center py-16 text-slate-500">
                        Belum ada mobil tersedia.
                    </p>
                )}

                {/* CAR LIST */}
                {!loading && !error && cars.length > 0 && (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">

                        {cars.slice(0, 6).map((car) => (
                            <div
                                key={car.id}
                                className="bg-white rounded-2xl overflow-hidden border border-slate-200 hover:shadow-xl transition"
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

                                        <span className="text-green-600 text-sm font-semibold">
                                            Tersedia
                                        </span>
                                    </div>

                                    <h3 className="text-xl font-bold mt-4">
                                        {car.name}
                                    </h3>

                                    <p className="text-sm text-slate-500 mt-1">
                                        {car.brand} {car.model}
                                    </p>

                                    <div className="flex justify-between text-slate-500 text-sm mt-5">

                                        <span className="flex items-center gap-1">
                                            <Users size={16} />
                                            Informasi mobil
                                        </span>

                                        <span className="flex items-center gap-1">
                                            <Settings2 size={16} />
                                            {car.transmission}
                                        </span>

                                    </div>

                                    <div className="border-t mt-5 pt-5 flex items-center justify-between">
                                        <div>
                                            <p className="text-xs text-slate-500">
                                                Harga sewa
                                            </p>

                                            <p className="text-blue-700 font-bold text-lg">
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
                )}

            </div>
        </section>
    );
}

export default FeaturedCars;
