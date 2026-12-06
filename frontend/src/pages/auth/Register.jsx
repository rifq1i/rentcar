
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CarFront } from "lucide-react";

import { useAuth } from "../../context/useAuth";

function Register() {
    const navigate = useNavigate();
    const { register, loading } = useAuth();

    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        password: "",
        password_confirmation: "",
    });

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        try {
            await register(form);

            setSuccess("Registrasi berhasil. Silakan login.");

            setTimeout(() => {
                navigate("/login");
            }, 1200);

        } catch (error) {
            console.error(error);

            setError(
                error.response?.data?.message ||
                "Registrasi gagal."
            );
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center px-5 py-10">

            <div className="bg-white w-full max-w-md rounded-2xl shadow-lg p-8">

                <div className="text-center mb-8">
                    <div className="bg-blue-700 text-white w-14 h-14 rounded-xl flex items-center justify-center mx-auto">
                        <CarFront size={30} />
                    </div>

                    <h1 className="text-2xl font-bold mt-4">
                        Buat Akun RentCar
                    </h1>

                    <p className="text-slate-500 mt-2">
                        Daftar untuk mulai menyewa mobil.
                    </p>
                </div>

                {error && (
                    <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-5">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="bg-green-50 text-green-700 p-3 rounded-lg text-sm mb-5">
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">

                    <div>
                        <label className="block text-sm font-medium mb-2">
                            Nama Lengkap
                        </label>

                        <input
                            type="text"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            required
                            className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Nama lengkap"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">
                            Email
                        </label>

                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            required
                            className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Email aktif"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">
                            Nomor Telepon
                        </label>

                        <input
                            type="tel"
                            name="phone"
                            value={form.phone}
                            onChange={handleChange}
                            className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Nomor telepon"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">
                            Password
                        </label>

                        <input
                            type="password"
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                            required
                            className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Minimal 8 karakter"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">
                            Konfirmasi Password
                        </label>

                        <input
                            type="password"
                            name="password_confirmation"
                            value={form.password_confirmation}
                            onChange={handleChange}
                            required
                            className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Ulangi password"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white py-3 rounded-lg font-semibold"
                    >
                        {loading ? "Memproses..." : "Daftar"}
                    </button>

                </form>

                <p className="text-center text-sm text-slate-500 mt-6">
                    Sudah punya akun?{" "}
                    <Link
                        to="/login"
                        className="text-blue-700 font-semibold"
                    >
                        Login
                    </Link>
                </p>

            </div>
        </div>
    );
}

export default Register;
