
import { useEffect, useState } from "react";
import { CarFront, Car, Truck } from "lucide-react";

import { getCategories } from "../../services/categoryService";

function CategorySection() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const data = await getCategories();
                setCategories(data);
            } catch (error) {
                console.error(error);
                setError("Gagal mengambil kategori mobil.");
            } finally {
                setLoading(false);
            }
        };

        fetchCategories();
    }, []);

    const getIcon = (name) => {
        const category = name.toLowerCase();

        if (category.includes("pickup")) return Truck;
        if (category.includes("mpv")) return Car;
        return CarFront;
    };

    if (loading) {
        return (
            <section className="max-w-7xl mx-auto px-6 py-20">
                <p className="text-center text-slate-500">
                    Memuat kategori...
                </p>
            </section>
        );
    }

    if (error) {
        return (
            <section className="max-w-7xl mx-auto px-6 py-20">
                <p className="text-center text-red-600">{error}</p>
            </section>
        );
    }

    return (
        <section
            id="categories"
            className="max-w-7xl mx-auto px-6 py-20"
        >
            <div className="text-center mb-12">
                <p className="text-blue-700 font-semibold">
                    KATEGORI MOBIL
                </p>

                <h2 className="text-3xl font-bold mt-2">
                    Pilih Mobil Sesuai Kebutuhan
                </h2>

                <p className="text-slate-500 mt-3">
                    Beragam pilihan kendaraan untuk setiap perjalanan.
                </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                {categories.map((category) => {
                    const Icon = getIcon(category.name);

                    return (
                        <div
                            key={category.id}
                            className="bg-white border border-slate-200 rounded-xl p-6 text-center hover:shadow-lg transition"
                        >
                            <div className="bg-blue-50 text-blue-700 w-14 h-14 rounded-xl flex items-center justify-center mx-auto">
                                <Icon size={28} />
                            </div>

                            <h3 className="font-bold text-lg mt-4">
                                {category.name}
                            </h3>

                            <p className="text-sm text-slate-500 mt-2">
                                {category.description || "Pilihan kendaraan untuk perjalananmu."}
                            </p>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}

export default CategorySection;
