import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Settings2, Tag } from "lucide-react";

import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";
import CarImage from "../../components/common/CarImage";
import BookingForm from "../../components/customer/BookingForm";
import { getCarById } from "../../services/carService";

function CarDetail() {
  const { id } = useParams();

  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchCar = async () => {
      try {
        const data = await getCarById(id);

        if (isMounted) {
          setCar(data);
        }
      } catch (err) {
        console.error(err);

        if (isMounted) {
          setError(err.response?.data?.message || "Mobil tidak ditemukan.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchCar();

    return () => {
      isMounted = false;
    };
  }, [id]);

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-slate-50">
        <div className="max-w-7xl mx-auto px-6 py-10">
          {/* BACK */}
          <Link
            to="/cars"
            className="inline-flex items-center gap-2 text-slate-600 hover:text-blue-700 mb-8"
          >
            <ArrowLeft size={18} />
            Kembali ke daftar mobil
          </Link>

          {/* LOADING */}
          {loading && (
            <p className="text-center py-20 text-slate-500">
              Memuat detail mobil...
            </p>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="text-center py-20">
              <h2 className="text-2xl font-bold text-red-600">{error}</h2>

              <Link to="/cars" className="inline-block mt-5 text-blue-700">
                Kembali ke daftar mobil
              </Link>
            </div>
          )}

          {/* DETAIL */}
          {!loading && !error && car && (
            <div className="grid lg:grid-cols-2 gap-10">
              {/* IMAGE WITH PLACEHOLDER */}
              <CarImage
                key={`${car.id}-${car.image || "no-image"}`}
                image={car.image}
                name={car.name}
                className="min-h-80 rounded-2xl"
                iconSize={110}
              />

              {/* INFORMATION */}
              <div className="bg-white rounded-2xl border border-slate-200 p-7">
                <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold">
                  {car.category?.name || "Tanpa kategori"}
                </span>

                <h1 className="text-3xl font-bold mt-5">{car.name}</h1>

                <p className="text-slate-500 mt-2">
                  {car.brand} {car.model}
                </p>

                <div className="border-t border-b py-6 my-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-slate-500">
                      <Settings2 size={19} />
                      Transmisi
                    </span>

                    <strong className="capitalize">{car.transmission}</strong>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-slate-500">
                      <Tag size={19} />
                      Kategori
                    </span>

                    <strong>{car.category?.name || "-"}</strong>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Status</span>

                    <strong
                      className={
                        car.status === "available"
                          ? "text-green-600"
                          : "text-red-600"
                      }
                    >
                      {car.status}
                    </strong>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Harga sewa per hari</p>

                  <h2 className="text-3xl font-bold text-blue-700 mt-1">
                    Rp {Number(car.price_per_day).toLocaleString("id-ID")}
                  </h2>
                </div>

                {car.status === "available" ? (
                  <p className="text-green-600 text-sm mt-5">
                    Mobil tersedia untuk disewa.
                  </p>
                ) : (
                  <p className="text-red-600 text-sm mt-5">
                    Mobil belum tersedia untuk disewa.
                  </p>
                )}

                <BookingForm car={car} />
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

export default CarDetail;
