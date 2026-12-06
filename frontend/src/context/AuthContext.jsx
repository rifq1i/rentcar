
import { useState } from "react";

import AuthContext from "./auth-context";

import {
    loginUser,
    registerUser,
    logoutUser,
} from "../services/authService";

const clearAuthStorage = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
};

const getInitialAuth = () => {
    try {
        const token = localStorage.getItem("token");
        const savedUser = localStorage.getItem("user");

        if (
            !token ||
            token === "undefined" ||
            token === "null" ||
            !savedUser ||
            savedUser === "undefined" ||
            savedUser === "null"
        ) {
            clearAuthStorage();

            return {
                token: null,
                user: null,
            };
        }

        const user = JSON.parse(savedUser);

        if (
            !user ||
            typeof user !== "object" ||
            Array.isArray(user)
        ) {
            clearAuthStorage();

            return {
                token: null,
                user: null,
            };
        }

        return { token, user };

    } catch (error) {
        console.error("Gagal membaca autentikasi:", error);

        clearAuthStorage();

        return {
            token: null,
            user: null,
        };
    }
};

export function AuthProvider({ children }) {
    const [auth, setAuth] = useState(getInitialAuth);
    const [loading, setLoading] = useState(false);

    const { user, token } = auth;

    const isAuthenticated = Boolean(token && user);

    // LOGIN
    const login = async (credentials) => {
        setLoading(true);

        try {
            const response = await loginUser(credentials);

            const token = response?.data?.token;
            const user = response?.data?.user;

            if (
                typeof token !== "string" ||
                !token.trim() ||
                !user ||
                typeof user !== "object"
            ) {
                throw new Error(
                    "Format respons login tidak sesuai."
                );
            }

            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(user));

            setAuth({ token, user });

            return user;

        } finally {
            setLoading(false);
        }
    };

    // REGISTER
    const register = async (userData) => {
        setLoading(true);

        try {
            return await registerUser(userData);
        } finally {
            setLoading(false);
        }
    };

    // LOGOUT
    const logout = async () => {
        try {
            if (token) {
                await logoutUser();
            }
        } catch (error) {
            console.error("Logout API gagal:", error);
        } finally {
            clearAuthStorage();

            setAuth({
                token: null,
                user: null,
            });
        }
    };

    const value = {
        user,
        token,
        loading,
        isAuthenticated,
        login,
        register,
        logout,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}
