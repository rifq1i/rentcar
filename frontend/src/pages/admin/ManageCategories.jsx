
import { useEffect, useState, useCallback } from "react";
import { Pencil, Trash2, Plus, X } from "lucide-react";

import {
    getAdminCategories,
    createCategory,
    updateCategory,
    deleteCategory,
} from "../../services/categoryService";

const initialForm = {
    name: "",
    slug: "",
    description: "",
};

function ManageCategories() {
    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState(initialForm);

    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // =================================
    // FETCH CATEGORIES
    // =================================
    const fetchCategories = useCallback(async () => {
        try {
            const data = await getAdminCategories();

            setCategories(data);
            setError("");

        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                "Gagal mengambil kategori."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    
useEffect(() => {
    let isMounted = true;

    getAdminCategories()
        .then((data) => {
            if (!isMounted) return;

            setCategories(data);
            setError("");
        })
        .catch((err) => {
            if (!isMounted) return;

            console.error(err);

            setError(
                err.response?.data?.message ||
                "Gagal mengambil kategori."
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
    // RESET FORM
    // =================================
    const resetForm = () => {
        setForm(initialForm);
        setEditingId(null);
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
            if (editingId) {
                await updateCategory(editingId, form);

                setSuccess("Kategori berhasil diperbarui.");
            } else {
                await createCategory(form);

                setSuccess("Kategori berhasil ditambahkan.");
            }

            resetForm();

            // Refresh data setelah perubahan
            setLoading(true);
            await fetchCategories();

        } catch (err) {
            console.error(err);

            const validationError = Object.values(
                err.response?.data?.errors || {}
            ).flat()[0];

            setError(
                validationError ||
                err.response?.data?.message ||
                "Gagal menyimpan kategori."
            );
        } finally {
            setSaving(false);
        }
    };

    // =================================
    // EDIT CATEGORY
    // =================================
    const handleEdit = (category) => {
        setEditingId(category.id);

        setForm({
            name: category.name || "",
            slug: category.slug || "",
            description: category.description || "",
        });

        setError("");
        setSuccess("");

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    // =================================
    // DELETE CATEGORY
    // =================================
    const handleDelete = async (category) => {
        const confirmed = window.confirm(
            `Hapus kategori "${category.name}"?`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");

        try {
            await deleteCategory(category.id);

            setSuccess("Kategori berhasil dihapus.");

            // Refresh data setelah penghapusan
            setLoading(true);
            await fetchCategories();

        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                "Gagal menghapus kategori."
            );
        }
    };

    // =================================
    // RENDER
    // =================================
    return (
        <div className="space-y-6">

            {/* HEADER */}
            <div>
                <h1 className="text-2xl font-bold text-slate-900">
                    Manajemen Kategori
                </h1>

                <p className="text-slate-500 mt-1">
                    Kelola kategori kendaraan RentCar.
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

                <div className="flex justify-between items-center mb-5">
                    <h2 className="font-bold text-lg">
                        {editingId
                            ? "Edit Kategori"
                            : "Tambah Kategori"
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
                    className="space-y-4"
                >

                    <div className="grid md:grid-cols-2 gap-4">

                        {/* NAME */}
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Nama Kategori
                            </label>

                            <input
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                required
                                maxLength={100}
                                placeholder="Contoh: SUV"
                                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        {/* SLUG */}
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Slug
                            </label>

                            <input
                                type="text"
                                name="slug"
                                value={form.slug}
                                onChange={handleChange}
                                required
                                maxLength={100}
                                placeholder="Contoh: suv"
                                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                    </div>

                    {/* DESCRIPTION */}
                    <div>
                        <label className="block text-sm font-medium mb-2">
                            Deskripsi
                        </label>

                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            rows={3}
                            placeholder="Deskripsi kategori..."
                            className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex items-center gap-2 bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white px-5 py-3 rounded-lg font-semibold"
                    >
                        <Plus size={18} />

                        {saving
                            ? "Menyimpan..."
                            : editingId
                                ? "Simpan Perubahan"
                                : "Tambah Kategori"
                        }
                    </button>

                </form>
            </section>

            {/* CATEGORY TABLE */}
            <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">

                <div className="p-6 border-b">
                    <h2 className="font-bold text-lg">
                        Daftar Kategori
                    </h2>
                </div>

                {loading ? (
                    <p className="p-6 text-slate-500">
                        Memuat kategori...
                    </p>
                ) : categories.length === 0 ? (
                    <p className="p-6 text-slate-500">
                        Belum ada kategori.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">

                            <thead className="bg-slate-50 text-slate-600">
                                <tr>
                                    <th className="px-6 py-4">No.</th>
                                    <th className="px-6 py-4">Nama</th>
                                    <th className="px-6 py-4">Slug</th>
                                    <th className="px-6 py-4">Jumlah Mobil</th>
                                    <th className="px-6 py-4">Aksi</th>
                                </tr>
                            </thead>

                            <tbody>
                                {categories.map((category, index) => (
                                    <tr
                                        key={category.id}
                                        className="border-t"
                                    >
                                        <td className="px-6 py-4">
                                            {index + 1}
                                        </td>

                                        <td className="px-6 py-4 font-semibold">
                                            {category.name}
                                        </td>

                                        <td className="px-6 py-4">
                                            {category.slug}
                                        </td>

                                        <td className="px-6 py-4">
                                            {category.cars_count ?? "-"}
                                        </td>

                                        <td className="px-6 py-4">
                                            <div className="flex gap-2">

                                                <button
                                                    onClick={() => handleEdit(category)}
                                                    className="p-2 text-blue-700 hover:bg-blue-50 rounded-lg"
                                                    title="Edit"
                                                >
                                                    <Pencil size={17} />
                                                </button>

                                                <button
                                                    onClick={() => handleDelete(category)}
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

export default ManageCategories;
