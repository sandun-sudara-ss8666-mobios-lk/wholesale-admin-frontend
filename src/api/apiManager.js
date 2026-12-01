import store from '../app/store';
import axios, { HttpStatusCode } from 'axios';
import { logoutAction } from '../reducers/auth.reducer';

const rawBaseUrl = import.meta.env.VITE_BASE_URL || '';
const cleanBaseUrl = rawBaseUrl.trim().replace(/\s+\//g, '/');

const http = axios.create({
  baseURL: cleanBaseUrl,
  headers: {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, PUT, POST, DELETE, HEAD, OPTIONS',
  },
});

// Function to handle response
function handleResponse(response) {
  return {
    data: response.data,
    status: response.status,
  };
}

// Function to handle error and refresh token if needed
async function handleError(error) {
  const originalRequest = error.config;
  const storedRfToken = localStorage.getItem('rf_token');

  if (error.response?.status === HttpStatusCode.Unauthorized) {

    if (originalRequest.url.includes('/auth')) {
      console.log('Refresh token request failed: Logging out user.');
      console.warn('Token refresh failed: Logging out user.');
      localStorage.removeItem('access_token');
      localStorage.removeItem('rf_token');
      store.dispatch(logoutAction());
      return Promise.reject(error);
    }

    // Proceed to refresh only if a refresh token is available and it's not a retried request
    if (storedRfToken && !originalRequest._retry) {
      originalRequest._retry = true; // Mark as retried

      try {
        console.info('Attempting token refresh...');
        const response = await http.post('/auth/refresh-token', {
          refresh_token: storedRfToken,
        });

        // Store new tokens
        localStorage.setItem('access_token', response.data.data.access_token);
        localStorage.setItem('rf_token', response.data.data.refresh_token);

        // Update the original request's Authorization header
        originalRequest.headers['Authorization'] = `Bearer ${response.data.data.access_token}`;

        // Retry the original request
        return http(originalRequest);
      } catch (refreshError) {
        console.error('Refresh token request failed:', refreshError);

        // If refresh token request fails, log the user out
        localStorage.removeItem('access_token');
        localStorage.removeItem('rf_token');
        store.dispatch(logoutAction());
        return Promise.reject(refreshError);
      }
    }
  }

  // If not an Unauthorized error or if all attempts fail, reject the error
  return Promise.reject(error);
}

// API POST request
export const apiPost = async ({ path, requestBody, headers = {}, responseType = '', signal, ...rest }) => {
  const { token } = store.getState().auth;

  return http
    .post(path, requestBody, {
      headers: {
        Authorization: `Bearer ${token}`,
        ...headers, // Override or add custom headers
      },
      responseType,
      signal,
      ...rest,
    })
    .then((response) => handleResponse(response))
    .catch((err) => handleError(err));
};

// API GET request
export const apiGet = async ({ path, headers = {}, signal, ...rest }) => {
  const { token } = store.getState().auth;

  return http
    .get(path, {
      headers: {
        Authorization: `Bearer ${token}`,
        ...headers,
      },
      signal,
      ...rest,
    })
    .then((response) => handleResponse(response))
    .catch((err) => handleError(err));
};

// API PATCH request
export const apiPatch = async ({ path, requestBody, headers = {}, signal, ...rest }) => {
  const { token } = store.getState().auth;

  return http
    .patch(path, requestBody, {
      headers: {
        Authorization: `Bearer ${token}`,
        ...headers,
      },
      signal,
      ...rest,
    })
    .then((response) => handleResponse(response))
    .catch((err) => handleError(err));
};

// API PUT request
export const apiPut = async ({ path, requestBody, headers = {}, signal, ...rest }) => {
  const { token } = store.getState().auth;

  return http
    .put(path, requestBody, {
      headers: {
        Authorization: `Bearer ${token}`,
        ...headers,
      },
      signal,
      ...rest,
    })
    .then((response) => handleResponse(response))
    .catch((err) => handleError(err));
};

// API DELETE request
export const apiDelete = async ({ path, requestBody, headers = {}, signal, ...rest }) => {
  const { token } = store.getState().auth;

  return http
    .delete(path, {
      headers: {
        Authorization: `Bearer ${token}`,
        ...headers,
      },
      data: requestBody, // Axios supports sending a body with DELETE
      signal,
      ...rest,
    })
    .then((response) => handleResponse(response))
    .catch((err) => handleError(err));
};