import { create } from "zustand";
import axiosInstance from "../utils/axios";
import type { loginType, registerType } from "../utils/types";

export const useAuth = create((set) => ({
    authUser: null,
    token: localStorage.getItem("token") || null,
    isLoading: false,
    error: null,
    isPasswordResetting: false,
    passwordResetSuccess: false,

    check: () => {
        set({ isLoading: true, error: null });
        const token = localStorage.getItem("token");

        if (!token) {
            set({ authUser: null, isLoading: false });
            return;
        }

        axiosInstance.get("/check", {
            headers: { Authorization: `Bearer ${token}` }
        })
        .then((response) => {
            set({ authUser: response.data, token, isLoading: false });
        })
        .catch((e) => {
            console.error(e);
            set({ authUser: null, token: null, error: e.response?.data?.message || 'Failed to check authentication.', isLoading: false });
        });
    },

    login: (data: loginType) => {
        set({ isLoading: true, error: null });
        axiosInstance.post("/login", data)
        .then((response) => {
            if (response.data.success) {
                const token = response.data.token;
                localStorage.setItem("token", token);
                set({ token, authUser: response.data.user });
            } else {
                 set({ error: response.data.message || 'Login failed.' });
            }
        })
        .catch((e) => {
            console.error(e);
            set({ error: e.response?.data?.message || 'Failed to log in.' });
        })
        .finally(() => {
            set({ isLoading: false });
        });
    },

    register: (data: registerType) => {
        set({ isLoading: true, error: null });
        axiosInstance.post("/register", data)
        .then((response) => {
            if (response.data.success) {
                const token = response.data.token;
                localStorage.setItem("token", token);
                set({ token, authUser: response.data.user });
            } else {
                 set({ error: response.data.message || 'Registration failed.' });
            }
        })
        .catch((e) => {
            console.error(e);
            set({ error: e.response?.data?.message || 'Failed to register.' });
        })
        .finally(() => {
            set({ isLoading: false });
        });
    },

    logout: () => {
        localStorage.removeItem("token");
        set({ authUser: null, token: null, isLoading: false, error: null });
    },

    forgotPassword: (email: string) => {
        set({ isLoading: true, error: null, passwordResetSuccess: false });
        axiosInstance.post("/forgot-password", { email })
        .then((response) => {
            if (response.data.success) {
                set({ passwordResetSuccess: true });
            } else {
                set({ error: response.data.message || 'Password reset failed.' });
            }
        })
        .catch((e) => {
            console.error(e);
            set({ error: e.response?.data?.message || 'Failed to send password reset email.' });
        })
        .finally(() => {
            set({ isLoading: false });
        });
    },

    resetPassword: (password: string, confirmPassword: string, token: string) => {
        set({ isPasswordResetting: true, error: null });
        axiosInstance.post(`/reset-password/${token}`, { password, confirmPassword })
        .then((response) => {
            if (response.data.success) {
                set({ passwordResetSuccess: true, error: null });
            } else {
                set({ error: response.data.message || 'Password reset failed.' });
            }
        })
        .catch((e) => {
            console.error(e);
            set({ error: e.response?.data?.message || 'Failed to reset password.' });
        })
        .finally(() => {
            set({ isPasswordResetting: false });
        });
    }
}));
