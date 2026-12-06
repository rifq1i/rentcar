
import api from "./api";

// Mengambil seluruh booking
export const getAdminBookings = async () => {
    const response = await api.get("/admin/bookings");
    return response.data.data;
};

// Mengubah status booking
export const updateBookingStatus = async (id, status) => {
    const response = await api.patch(
        `/admin/bookings/${id}/status`,
        { status }
    );

    return response.data;
};
