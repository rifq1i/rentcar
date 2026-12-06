
import { useState } from "react";
import { CarFront } from "lucide-react";

const BACKEND_URL =
    import.meta.env.VITE_BACKEND_URL ||
    "http://127.0.0.1:8000";

function CarImage({
    image,
    name,
    className = "h-52",
    iconSize = 65,
}) {
    const [imageError, setImageError] = useState(false);

    const imageUrl = image
        ? image.startsWith("http")
            ? image
            : `${BACKEND_URL}/storage/${image.replace(/^\/+/, "")}`
        : null;

    return (
        <div
            className={`relative flex items-center justify-center overflow-hidden bg-slate-100 ${className}`}
        >
            {imageUrl && !imageError ? (
                <img
                    src={imageUrl}
                    alt={name || "Gambar mobil"}
                    className="w-full h-full object-cover"
                    onError={() => setImageError(true)}
                />
            ) : (
                <div className="flex flex-col items-center justify-center text-slate-400">
                    <CarFront size={iconSize} strokeWidth={1.5} />

                    <p className="text-sm mt-3">
                        Gambar belum tersedia
                    </p>
                </div>
            )}
        </div>
    );
}

export default CarImage;
