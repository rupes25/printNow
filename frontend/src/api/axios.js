import axios from "axios";
import toast from "react-hot-toast";

const options = {
    withCredentials: true,
    timeout: 60000,
    headers: { "X-Requested-With": "PrintNOW" },
};

export const authApi = axios.create({
    ...options,
    baseURL: import.meta.env.VITE_AUTH_API_URL || "http://localhost:8080/api/auth",
});

export const ownerApi = axios.create({
    ...options,
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:8081/api",
});

export const userApi = ownerApi;

export const warn = (message) => toast(message, { id: message, icon: "⚠" });

function validResponse(url, data) {
    if (url === "/logout") return typeof data === "string";
    if (["/login", "/register", "/login/profile"].includes(url)) {
        return data?.user?.id && ["user", "owner"].includes(data.user.role);
    }
    if (url.endsWith("/shops") || url.endsWith("/getshop")) {
        return Array.isArray(data?.shops) && data.shops.every((shop) => shop?._id && shop.name);
    }
    if (url === "/images/upload") return typeof data?.imageUrl === "string";
    if (url === "/user/print-pages") return Number.isInteger(data?.pages) && data.pages > 0;
    if (url.endsWith("/services") || url.includes("/shop/service")) {
        const services = url.endsWith("/services") ? data?.data : [data?.data];
        return Array.isArray(services) && services.every((item) => item?._id && item.printName
            && Array.isArray(item.printMode) && Array.isArray(item.side) && Number.isFinite(item.price));
    }
    if (url.includes("request")) {
        const jobs = url.endsWith("print-requests") || /^\/owner\/requests\/[^/]+$/.test(url)
            ? data?.requests : [data?.request];
        return Array.isArray(jobs) && jobs.every((job) => job?._id && typeof job.status === "string" && job.shop
            && job.user && Number.isFinite(job.totalPrice) && Array.isArray(job.files));
    }
    return data?.shop?._id && data.shop.name;
}

for (const api of [authApi, ownerApi]) {
    api.interceptors.response.use((response) => {
        if (response.config.responseType === "blob" || validResponse(response.config.url, response.data)) return response;
        const message = "Unexpected server response.";
        toast.error(message, { id: "response" });
        throw Object.assign(new Error(message), { userMessage: message });
    }, async (error) => {
        if (axios.isCancel(error)) return Promise.reject(error);
        const status = error.response?.status;
        const url = error.config?.url;
        if (status === 401 && url === "/login/profile") return Promise.reject(error);

        let message = "Unable to complete the request. Please try again.";
        if (!status) message = "Cannot reach PrintNOW. Check your connection and retry.";
        else if (status === 401 && api === ownerApi) {
            let expired = true;
            if (error.config.data instanceof FormData) {
                try {
                    await authApi.get("/login/profile");
                    expired = false;
                    message = "Upload failed. Check the file size and try again.";
                } catch (profileError) {
                    if (profileError.response?.status !== 401) return Promise.reject(profileError);
                }
            }
            if (expired) {
                window.dispatchEvent(new Event("auth:unauthorized"));
                message = "Your session expired. Please log in again.";
            }
        } else if (status === 403) message = "You don’t have permission for this action.";
        else if (status === 413) message = "Files exceed the upload limit.";
        else if (status === 502) message = "File transfer failed. Please retry.";
        else if (status < 500 && typeof error.response.data?.message === "string") {
            message = error.response.data.message;
        }

        error.userMessage = message;
        toast.error(message, { id: message, ariaProps: { role: "alert", "aria-live": "assertive" } });
        return Promise.reject(error);
    });
}
