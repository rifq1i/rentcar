
import {
    useEffect,
    useState,
    useCallback,
} from "react";

import {
    Pencil,
    Trash2,
    Plus,
    X,
    CarFront,
} from "lucide-react";

import {
    getAdminCars,
    createCar,
    updateCar,
    deleteCar,
} from "../../services/carService";

import {
    getAdminCategories,
} from "../../services/categoryService";

const BACKEND_URL =
    import.meta.env.VITE_BACKEND_URL ||
    "http://127.0.0.1:8000";

const initialForm = {
    car_category_id: "",
    name: "",
    brand: "",
    model: "",
    license_plate: "",
    transmission: "manual",
    price_per_day: "",
    status: "available",
    image: null,
};

function ManageCars() {
    const [cars, setCars] = useState([]);
    const [categories, setCategories] = useState([]);

    const [form, setForm] = useState(initialForm);

    const [editingId, setEditingId] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // =================================
    // FETCH CARS AND CATEGORIES
    // =================================
    const fetchData = useCallback(async () => {
        try {
            const [carData, categoryData] = await Promise.all([
                getAdminCars(),
                getAdminCategories(),
            ]);

            setCars(carData);
            setCategories(categoryData);

            setError("");

        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                "Gagal mengambil data mobil."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    
useEffect(() => {
    let isMounted = true;

    Promise.all([
        getAdminCars(),
        getAdminCategories(),
    ])
        .then(([carData, categoryData]) => {
            if (!isMounted) return;

            setCars(carData);
            setCategories(categoryData);
            setError("");
        })
        .catch((err) => {
            if (!isMounted) return;

            console.error(err);

            setError(
                err.response?.data?.message ||
                "Gagal mengambil data mobil."
            );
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


    // =================================
    // HANDLE INPUT
    // =================================
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // =================================
    // HANDLE IMAGE
    // =================================
    const handleImageChange = (e) => {
        const file = e.target.files?.[0] || null;

        setForm((prev) => ({
            ...prev,
            image: file,
        }));
    };

    // =================================
    // RESET FORM
    // =================================
    const resetForm = () => {
        setForm(initialForm);
        setEditingId(null);

        const input = document.getElementById("car-image");

        if (input) {
            input.value = "";
        }
    };

    // =================================
    // SUBMIT FORM
    // =================================
    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const formData = new FormData();

            Object.entries(form).forEach(([key, value]) => {
                if (value !== null && value !== "") {
                    formData.append(key, value);
                }
            });

            if (editingId) {
                await updateCar(editingId, formData);

                setSuccess("Data mobil berhasil diperbarui.");
            } else {
                await createCar(formData);

                setSuccess("Mobil berhasil ditambahkan.");
            }

            resetForm();

            // Refresh setelah penyimpanan
            setLoading(true);
            await fetchData();

        } catch (err) {
            console.error(err);

            const validationError = Object.values(
                err.response?.data?.errors || {}
            ).flat()[0];

            setError(
                validationError ||
                err.response?.data?.message ||
                "Gagal menyimpan data mobil."
            );
        } finally {
            setSaving(false);
        }
    };

    // =================================
    // EDIT CAR
    // =================================
    const handleEdit = (car) => {
        setEditingId(car.id);

        setForm({
            car_category_id: String(car.car_category_id),
            name: car.name || "",
            brand: car.brand || "",
            model: car.model || "",
            license_plate: car.license_plate || "",
            transmission: car.transmission || "manual",
            price_per_day: car.price_per_day || "",
            status: car.status || "available",
            image: null,
        });

        setError("");
        setSuccess("");

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    // =================================
    // DELETE CAR
    // =================================
    const handleDelete = async (car) => {
        const confirmed = window.confirm(
            `Apakah kamu yakin ingin menghapus ${car.name}?`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");

        try {
            await deleteCar(car.id);

            setSuccess("Mobil berhasil dihapus.");

            // Refresh setelah penghapusan
            setLoading(true);
            await fetchData();

        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                "Gagal menghapus mobil."
            );
        }
    };

    // =================================
    // FORMAT PRICE
    // =================================
    const formatPrice = (price) => {
        return Number(price).toLocaleString("id-ID");
    };

    // =================================
    // RENDER
    // =================================
    return (
        <div className="space-y-6">

            {/* HEADER */}
            <div>
                <h1 className="text-2xl font-bold text-slate-900">
                    Manajemen Mobil
                </h1>

                <p className="text-slate-500 mt-1">
                    Tambah, ubah, dan kelola kendaraan RentCar.
                </p>
            </div>

            {/* ERROR */}
            {error && (
                <div className="bg-red-50 text-red-700 p-4 rounded-lg text-sm">
                    {error}
                </div>
            )}

            {/* SUCCESS */}
            {success && (
                <div className="bg-green-50 text-green-700 p-4 rounded-lg text-sm">
                    {success}
                </div>
            )}

            {/* FORM */}
            <section className="bg-white border border-slate-200 rounded-xl p-6">

                <div className="flex justify-between items-center mb-6">

                    <h2 className="font-bold text-lg">
                        {editingId
                            ? "Edit Data Mobil"
                            : "Tambah Mobil"
                        }
                    </h2>

                    {editingId && (
                        <button
                            type="button"
                            onClick={resetForm}
                            className="text-slate-500 hover:text-red-600"
                        >
                            <X size={20} />
                        </button>
                    )}

                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5"
                >

                    <div className="grid md:grid-cols-2 gap-5">

                        {/* CATEGORY */}
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Kategori
                            </label>

                            <select
                                name="car_category_id"
                                value={form.car_category_id}
                                onChange={handleChange}
                                required
                                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">
                                    Pilih kategori
                                </option>

                                {categories.map((category) => (
                                    <option
                                        key={category.id}
                                        value={category.id}
                                    >
                                        {category.name}
                                    </option>
                                ))}

                            </select>
                        </div>

                        {/* NAME */}
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Nama Mobil
                            </label>

                            <input
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                required
                                placeholder="Contoh: Toyota Avanza"
                                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        {/* BRAND */}
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Merek
                            </label>

                            <input
                                type="text"
                                name="brand"
                                value={form.brand}
                                onChange={handleChange}
                                required
                                placeholder="Contoh: Toyota"
                                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        {/* MODEL */}
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Model
                            </label>

                            <input
                                type="text"
                                name="model"
                                value={form.model}
                                onChange={handleChange}
                                required
                                placeholder="Contoh: Avanza Veloz"
                                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        {/* LICENSE PLATE */}
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Nomor Polisi
                            </label>

                            <input
                                type="text"
                                name="license_plate"
                                value={form.license_plate}
                                onChange={handleChange}
                                required
                                placeholder="B 1234 ABC"
                                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        {/* TRANSMISSION */}
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Transmisi
                            </label>

                            <select
                                name="transmission"
                                value={form.transmission}
                                onChange={handleChange}
                                required
                                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="manual">
                                    Manual
                                </option>

                                <option value="matic">
                                    Matic
                                </option>
                            </select>
                        </div>

                        {/* PRICE */}
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Harga Sewa per Hari
                            </label>

                            <input
                                type="number"
                                name="price_per_day"
                                value={form.price_per_day}
                                onChange={handleChange}
                                min="0"
                                required
                                placeholder="350000"
                                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        {/* STATUS */}
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Status Mobil
                            </label>

                            <select
                                name="status"
                                value={form.status}
                                onChange={handleChange}
                                required
                                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="available">
                                    Available
                                </option>

                                <option value="maintenance">
                                    Maintenance
                                </option>

                                <option value="inactive">
                                    Inactive
                                </option>
                            </select>
                        </div>

                    </div>

                    {/* IMAGE */}
                    <div>
                        <label className="block text-sm font-medium mb-2">
                            Gambar Mobil
                        </label>

                        <input
                            id="car-image"
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={handleImageChange}
                            className="w-full border rounded-lg px-4 py-3 text-sm"
                        />

                        <p className="text-xs text-slate-500 mt-2">
                            Format JPG, JPEG, PNG, atau WEBP.
                            Maksimal 2 MB.
                        </p>

                        {form.image && (
                            <p className="text-sm text-blue-700 mt-2">
                                File dipilih: {form.image.name}
                            </p>
                        )}
                    </div>

                    {/* SUBMIT */}
                    <button
                        type="submit"
                        disabled={saving || categories.length === 0}
                        className="inline-flex items-center gap-2 bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white px-5 py-3 rounded-lg font-semibold"
                    >
                        <Plus size={18} />

                        {saving
                            ? "Menyimpan..."
                            : editingId
                                ? "Simpan Perubahan"
                                : "Tambah Mobil"
                        }
                    </button>

                </form>
            </section>

            {/* CAR TABLE */}
            <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">

                <div className="p-6 border-b">
                    <h2 className="font-bold text-lg">
                        Daftar Mobil
                    </h2>
                </div>

                {loading ? (
                    <p className="p-6 text-slate-500">
                        Memuat data mobil...
                    </p>
                ) : cars.length === 0 ? (
                    <p className="p-6 text-slate-500">
                        Belum ada data mobil.
                    </p>
                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full text-sm text-left">

                            <thead className="bg-slate-50 text-slate-600">
                                <tr>
                                    <th className="px-5 py-4">Gambar</th>
                                    <th className="px-5 py-4">Mobil</th>
                                    <th className="px-5 py-4">Kategori</th>
                                    <th className="px-5 py-4">Nomor Polisi</th>
                                    <th className="px-5 py-4">Harga/Hari</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4">Aksi</th>
                                </tr>
                            </thead>

                            <tbody>
                                {cars.map((car) => (
                                    <tr
                                        key={car.id}
                                        className="border-t"
                                    >

                                        {/* IMAGE */}
                                        <td className="px-5 py-4">
                                            {car.image ? (
                                                <img
                                                    src={`${BACKEND_URL}/storage/${car.image}`}
                                                    alt={car.name}
                                                    className="w-20 h-14 object-cover rounded-lg"
                                                />
                                            ) : (
                                                <div className="w-20 h-14 bg-slate-100 rounded-lg flex items-center justify-center">
                                                    <CarFront className="text-slate-400" />
                                                </div>
                                            )}
                                        </td>

                                        {/* CAR NAME */}
                                        <td className="px-5 py-4">
                                            <p className="font-semibold">
                                                {car.name}
                                            </p>

                                            <p className="text-xs text-slate-500">
                                                {car.brand} {car.model}
                                            </p>
                                        </td>

                                        {/* CATEGORY */}
                                        <td className="px-5 py-4">
                                            {car.category?.name || "-"}
                                        </td>

                                        {/* LICENSE */}
                                        <td className="px-5 py-4">
                                            {car.license_plate}
                                        </td>

                                        {/* PRICE */}
                                        <td className="px-5 py-4 whitespace-nowrap">
                                            Rp {formatPrice(car.price_per_day)}
                                        </td>

                                        {/* STATUS */}
                                        <td className="px-5 py-4">
                                            <span className="capitalize">
                                                {car.status}
                                            </span>
                                        </td>

                                        {/* ACTION */}
                                        <td className="px-5 py-4">
                                            <div className="flex gap-2">

                                                <button
                                                    onClick={() => handleEdit(car)}
                                                    className="p-2 text-blue-700 hover:bg-blue-50 rounded-lg"
                                                    title="Edit"
                                                >
                                                    <Pencil size={17} />
                                                </button>

                                                <button
                                                    onClick={() => handleDelete(car)}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                                                    title="Hapus"
                                                >
                                                    <Trash2 size={17} />
                                                </button>

                                            </div>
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

export default ManageCars;
