import axios from 'axios';

const api = axios.create({
    baseURL: 'https://ecole-api-r582.onrender.com/api',
    headers: { 'Content-Type': 'application/json' }
});

export default api;