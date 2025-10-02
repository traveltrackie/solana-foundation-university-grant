// src/config/api.js
// const API_BASE_URL = process.env.NODE_ENV === 'development' 
//   ? '/api'  // Use proxy in development
//   : process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const API_BASE_URL = process.env.NODE_ENV === 'development' 
  ? '/api'  // Use proxy in development
  : process.env.REACT_APP_API_URL || 'https://api.tudublin-grangegorman.kojable.com/api';


export const apiConfig = {
  baseURL: API_BASE_URL,
  timeout: 10000,
};

export const getApiUrl = (endpoint) => {
  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  if (process.env.NODE_ENV === 'development') {
    console.log(`🔗 API URL: ${url}`);
  }
  return url;
};

export default apiConfig;