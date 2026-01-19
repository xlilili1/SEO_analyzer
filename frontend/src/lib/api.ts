import axios from 'axios';

export const api = axios.create({
    baseURL: '/api/v1', // Proxy will handle this or we set full URL
    headers: {
        'Content-Type': 'application/json',
    },
});
