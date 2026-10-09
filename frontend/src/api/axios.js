import axios from "axios"


export const authApi = axios.create({
    baseURL: 'http://localhost:8080/api/auth',
    withCredentials: true
})

export const ownerApi = axios.create({
    baseURL: 'http://localhost:8081/api',
    withCredentials: true
})

export const userApi = axios.create({
    baseURL: 'http://localhost:8081/api',
    withCredentials: true
})

// api.interceptors.response.use(
//     (response) => response,
//     (error) => {
//         if (error.response?.status === 401) {
//             window.dispatchEvent(new Event("auth:unauthorized"));

//             if (!["/", "/login", "/signup"].includes(window.location.pathname)) {
//                 window.location.replace("/");
//             }
//         }

//         return Promise.reject(error);
//     }
// )
