import axios from 'axios';

var api = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

api.interceptors.request.use(function (config) {
  try {
    var token = localStorage.getItem('ts_mobile_token');
    if (token) {
      config.headers.Authorization = 'Bearer ' + token;
    }
  } catch (e) {
    console.warn('[API] Token error:', e);
  }
  return config;
});

api.interceptors.response.use(
  function (response) { return response; },
  function (error) {
    if (error.response && error.response.status === 401) {
      try {
        localStorage.removeItem('ts_mobile_token');
        window.location.href = '/auth';
      } catch (e) {
        console.warn('[API] Redirect error:', e);
      }
    }
    return Promise.reject(error);
  }
);

export default api;
