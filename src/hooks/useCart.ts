import { create } from "zustand";
import axiosInstance from "../utils/axios";
import { toast } from "react-hot-toast";

export const useCart = create((set) => ({
    userCart: null,
    isLoading: false,
    error: null,

    getUserCart: () => {
        set({ isLoading: true, error: null });
        const token = localStorage.getItem("token");

        if (!token) {
            set({ userCart: null, isLoading: false, error: "Authentication token not found." });
            return;
        }
        axiosInstance.get("/my-cart", {
            headers: { Authorization: `Bearer ${token}` }
        })
        .then((response) => {
            set({ userCart: response.data });
        })
        .catch((e) => {
            console.error("Failed to get cart:", e);
            set({ userCart: null, error: "Could not retrieve cart." });
            toast.error("Failed to get cart items.");
        })
        .finally(() => {
            set({ isLoading: false });
        });
    },

    addToCart: (productId: string) => {
        set({ isLoading: true, error: null });
        const token = localStorage.getItem("token");

        if (!token) {
            set({ isLoading: false, error: "Authentication required to add item." });
            toast.error("Please log in to add items to your cart.");
            return;
        }
        axiosInstance.post("/add-to-cart", { productId }, {
            headers: { Authorization: `Bearer ${token}` }
        })
        .then(() => {
            useCart.getState().getUserCart();
            toast.success("Item added to cart successfully!");
        })
        .catch((e) => {
            console.error("Failed to add to cart:", e);
            set({ error: "Could not add item to cart." });
            toast.error("Failed to add item to cart.");
        })
        .finally(() => {
            set({ isLoading: false });
        });
    },

    deleteFromCart: (id: string) => {
        set({ isLoading: true, error: null });
        const token = localStorage.getItem("token");

        axiosInstance.delete(`/delete/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
        })
        .then(() => {
            useCart.getState().getUserCart();
            toast.success("Item removed from cart.");
        })
        .catch((e) => {
            console.error("Failed to delete from cart:", e);
            set({ error: "Could not delete item from cart." });
            toast.error("Failed to remove item from cart.");
        })
        .finally(() => {
            set({ isLoading: false });
        });
    },

    clearCart: () => {
        set({ isLoading: true, error: null });
        const token = localStorage.getItem("token");
        if (!token) {
            set({ isLoading: false, error: "Authentication required." });
            return;
        }
        axiosInstance.delete("/clear-cart", {
            headers: { Authorization: `Bearer ${token}` }
        })
        .then(() => {
            set({ userCart: null });
            toast.success("Your cart has been cleared.");
        })
        .catch((e) => {
            console.error("Failed to clear cart:", e);
            set({ error: "Could not clear cart." });
            toast.error("Failed to clear cart.");
        })
        .finally(() => {
            set({ isLoading: false });
        });
    }
}));
