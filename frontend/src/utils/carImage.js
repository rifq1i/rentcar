
const BACKEND_URL =
    import.meta.env.VITE_BACKEND_URL ||
    "http://127.0.0.1:8000";

export const getCarImageUrl = (image) => {
    if (!image) return null;

    if (image.startsWith("http")) {
        return image;
    }

    return `${BACKEND_URL.replace(/\/$/, "")}/storage/${image.replace(/^\/+/, "")}`;
};
