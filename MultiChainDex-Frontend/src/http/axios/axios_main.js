import axios from "axios";

// Debug: Log environment variables
console.log('REACT_APP_END_POINT_URL:', process.env.REACT_APP_END_POINT_URL);

// Force the correct backend URL
const backendURL = process.env.REACT_APP_END_POINT_URL || 'http://localhost:5000';

const axiosMain = axios.create({
  baseURL: backendURL,
  headers: {
    "Content-Type": "application/json",
    "ngrok-skip-browser-warning": "69420",
  },
});

// Debug: Log the final baseURL
console.log('Axios baseURL set to:', axiosMain.defaults.baseURL);

axiosMain.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("PayfundToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
export default axiosMain;

export const setBaseUrl = (baseUrl) => {
  axiosMain.defaults.baseURL = baseUrl;
};
