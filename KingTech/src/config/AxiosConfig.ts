import axios, {type AxiosInstance} from "axios";

const urlApi = import.meta.env.PROD
    ? "/api"
    : import.meta.env.VITE_API_URL || "http://localhost:3000";

const AxiosConfig: AxiosInstance = axios.create({
    baseURL: urlApi,
    headers: {
        "Content-Type": "application/json" 
    },
    withCredentials: true,
})

export default AxiosConfig;