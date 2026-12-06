
import { Link } from "react-router-dom";
import { CarFront, Menu, UserRound } from "lucide-react";

function Navbar() {
    return (
        <nav className="bg-white border-b border-slate-200">
            <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

                {/* Logo */}
                <Link to="/" className="flex items-center gap-2">
                    <div className="bg-blue-700 text-white p-2 rounded-lg">
                        <CarFront size={24} />
                    </div>

                    <span className="text-2xl font-bold text-slate-900">
                        Rent<span className="text-blue-700">Car.</span>
                    </span>
                </Link>

                {/* Navigation */}
                <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
                    <Link to="/" className="hover:text-blue-700">Home</Link>
                    <Link to="/cars" className="hover:text-blue-700">Mobil</Link>
                    <a href="#categories" className="hover:text-blue-700">Kategori</a>
                    <a href="#about" className="hover:text-blue-700">Tentang Kami</a>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3">
                    <Link
                        to="/login"
                        className="hidden sm:flex items-center gap-2 text-slate-700 font-medium"
                    >
                        <UserRound size={18} />
                        Login
                    </Link>

                    <Link
                        to="/register"
                        className="bg-blue-700 hover:bg-blue-800 text-white px-5 py-2.5 rounded-lg font-medium transition"
                    >
                        Daftar
                    </Link>

                    <button className="md:hidden text-slate-700">
                        <Menu size={24} />
                    </button>
                </div>

            </div>
        </nav>
    );
}

export default Navbar;
