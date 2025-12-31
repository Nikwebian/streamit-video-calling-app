import axios from 'axios'; 

const BASE_URL = import.meta.env.MODE === "development" ? "http://localhost:5000/api" : "/api"; 
export const axiosInstance = axios.create({
    baseURL: BASE_URL,
    // "http://localhost:5000/api", // Send Cookie with the Request. 
    withCredentials: true    
});     