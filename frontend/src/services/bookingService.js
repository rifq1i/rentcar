
import api from "./api";

// Mengambil seluruh booking milik customer yang login
export const getMyBookings = async () => {
    const response = await api.get("/customer/bookings");
    return response.data.data;
};

// Mengambil detail satu booking
export const getBookingById = async (id) => {
    const response = await api.get(`/customer/bookings/${id}`);
    return response.data.data;
};

// Membuat booking baru
export const createBooking = async (bookingData) => {
    const response = await api.post(
        "/customer/bookings",
        bookingData
    );

    return response.data;
};
