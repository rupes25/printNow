import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import {authApi} from "../api/axios"
import AuthContext from "./AuthContextValue";

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const clearAuth = useCallback(() => {
        setUser(null);
    }, []);

    const refreshUser = useCallback(async () => {
        try {
            const response = await authApi.get("/login/profile");
            const authenticatedUser = response.data?.user;

            if (!authenticatedUser?.id || !["user", "owner"].includes(authenticatedUser.role)) {
                throw new Error("Invalid profile response");
            }

            setUser(authenticatedUser);
            return authenticatedUser;
        } catch {
            clearAuth();
            return null;
        }
    }, [clearAuth]);

    const logout = useCallback(async () => {
        await authApi.post("/logout");
        clearAuth();
        toast.success("Logged out successfully.", { id: "logout" });
    }, [clearAuth]);

    useEffect(() => {
        const handleUnauthorized = () => clearAuth();

        window.addEventListener("auth:unauthorized", handleUnauthorized);
        const initializeAuth = async () => {
            await refreshUser();
            setIsLoading(false);
        };

        initializeAuth();

        return () => {
            window.removeEventListener("auth:unauthorized", handleUnauthorized);
        };
    }, [clearAuth, refreshUser]);

    return (
        <AuthContext.Provider
            value={{ user, isLoading, refreshUser, logout, clearAuth }}
        >
            {children}
        </AuthContext.Provider>
    );
};
