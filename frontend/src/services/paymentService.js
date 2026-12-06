
import api from "./api";

// CUSTOMER: melihat riwayat pembayaran
export const getMyPayments = async () => {
    const response = await api.get("/customer/payments");
    return response.data.data;
};

// CUSTOMER: membuat pembayaran
export const createPayment = async (paymentData) => {
    const response = await api.post(
        "/customer/payments",
        paymentData
    );

    return response.data;
};

// ADMIN: melihat semua pembayaran
export const getAdminPayments = async () => {
    const response = await api.get("/admin/payments");
    return response.data.data;
};

// ADMIN: verifikasi pembayaran
export const verifyPayment = async (id) => {
    const response = await api.patch(
        `/admin/payments/${id}/verify`
    );

    return response.data;
};
