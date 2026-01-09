import axios from "axios";
import config from "./config";

const axiosClient = axios.create({
    baseURL: config.API_ENDPOINT,
    headers: {
        'Accept': 'application/json',
        'Content-Type': 'multipart/form-data',  // Changed to support file uploads
        'X-Requested-With': 'XMLHttpRequest'
    },
    withCredentials: true
});

// Track if we're currently fetching CSRF token
let isGettingCsrfToken = false;
let csrfTokenPromise = null;

// Function to get CSRF token with retry
const getCsrfToken = async (retries = 3, delay = 1000) => {
    // If already fetching, return the existing promise
    if (isGettingCsrfToken && csrfTokenPromise) {
        return csrfTokenPromise;
    }

    const attempt = async (retriesLeft) => {
        try {
            isGettingCsrfToken = true;
            const baseUrl = config.API_ENDPOINT.replace('/api', '');
            csrfTokenPromise = axios.get(`${baseUrl}/sanctum/csrf-cookie`, {
                withCredentials: true
            });
            await csrfTokenPromise;
            return true;
        } catch (error) {
            if (retriesLeft > 0 && (error.code === 'ERR_NETWORK' || error.code === 'ERR_NETWORK_CHANGED')) {
                console.log(`Retrying CSRF token fetch. Attempts left: ${retriesLeft}`);
                await new Promise(resolve => setTimeout(resolve, delay));
                return attempt(retriesLeft - 1);
            }
            throw error;
        } finally {
            isGettingCsrfToken = false;
            csrfTokenPromise = null;
        }
    };

    return attempt(retries);
};

// Request interceptor
axiosClient.interceptors.request.use(async (config) => {
    try {
        await getCsrfToken();
        
        const token = localStorage.getItem('ACCESS_TOKEN');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        // Handle PATCH requests with FormData
        if (config.method === 'patch' && config.data instanceof FormData) {
            // Laravel expects _method field for method spoofing
            config.data.append('_method', 'PATCH');
            // Change method to POST for proper FormData handling
            config.method = 'post';
        }

        // Set the correct Content-Type based on the data being sent
        if (config.data instanceof FormData) {
            config.headers['Content-Type'] = 'multipart/form-data';
        } else {
            config.headers['Content-Type'] = 'application/json';
        }

        return config;
    } catch (error) {
        console.error('Request interceptor error:', error);
        return Promise.reject(error);
    }
}, (error) => {
    return Promise.reject(error);
});

// Response interceptor
axiosClient.interceptors.response.use(
    (response) => {
        return response;
    },
    async (error) => {
        const { response } = error;
        
        // Handle network errors
        if (!response) {
            return Promise.reject({ 
                message: 'Network error occurred. Please check your internet connection and try again.',
                isNetworkError: true,
                originalError: error
            });
        }

        // Handle authentication errors
        if (response.status === 401) {
            localStorage.removeItem('ACCESS_TOKEN');
            return Promise.reject({
                message: 'Please login to continue',
                isAuthError: true,
                originalError: error
            });
        }

        // Handle validation errors (422)
        if (response.status === 422) {
            const errors = response.data.errors || {};
            const errorMessages = Object.values(errors).flat();
            return Promise.reject({
                message: errorMessages.join(', ') || response.data.message,
                status: response.status,
                originalError: error,
                validationErrors: errors
            });
        }

        // Handle other errors
        const errorMessage = response.data?.message || 'An error occurred. Please try again.';
        return Promise.reject({
            message: errorMessage,
            status: response.status,
            originalError: error
        });
    }
);

export default axiosClient;