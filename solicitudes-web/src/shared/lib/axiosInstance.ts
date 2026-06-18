import axios from 'axios';

/**
 * Instancia base de Axios (ADR-009). En desarrollo apunta al back local;
 * en Docker, Nginx proxya /api/v1 al contenedor api — la URL relativa funciona
 * en ambos casos porque Vite también tiene un proxy configurado en vite.config.ts.
 */
const axiosInstance = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

// Interceptor de respuesta: extrae data.content de respuestas paginadas
// y reenvía el error para que los thunks lo capturen con rejectWithValue.
axiosInstance.interceptors.response.use(
  response => response,
  error => {
    const message: string =
      error.response?.data?.message ?? error.message ?? 'Error de red';
    return Promise.reject(new Error(message));
  },
);

export default axiosInstance;
