
function Footer() {
    return (
        <footer id="about" className="bg-slate-950 text-white">
            <div className="max-w-7xl mx-auto px-6 py-12">

                <div className="grid md:grid-cols-3 gap-10">

                    <div>
                        <h2 className="text-2xl font-bold">
                            Rent<span className="text-blue-400">Car.</span>
                        </h2>

                        <p className="text-slate-400 mt-4 leading-relaxed">
                            Solusi rental mobil yang mudah, nyaman,
                            dan terpercaya untuk perjalanan Anda.
                        </p>
                    </div>

                    <div>
                        <h3 className="font-bold text-lg">Navigasi</h3>

                        <ul className="text-slate-400 space-y-3 mt-4">
                            <li><a href="/">Home</a></li>
                            <li><a href="/cars">Daftar Mobil</a></li>
                            <li><a href="#categories">Kategori</a></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-bold text-lg">Kontak</h3>

                        <p className="text-slate-400 mt-4">
                            Email: support@rentcar.com
                        </p>

                        <p className="text-slate-400 mt-2">
                            Telepon: 08xxxxxxxxxx
                        </p>
                    </div>

                </div>

                <div className="border-t border-slate-800 mt-10 pt-6 text-center text-slate-500 text-sm">
                    © 2026 RentCar. All rights reserved.
                </div>

            </div>
        </footer>
    );
}

export default Footer;
