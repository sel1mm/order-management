import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL;

if (!baseURL) {
  throw new Error('Thiếu VITE_API_BASE_URL. Hãy sao chép .env.example thành .env và khởi động lại FE.');
}

const axiosClient = axios.create({
  baseURL,
  timeout: 10000,
});

export default axiosClient;
