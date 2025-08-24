import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let csrfToken: string | null = null;

export const getCsrfToken = async (): Promise<string> => {
  if (csrfToken) {
    return csrfToken;
  }
  try {
    const response = await api.get<{ csrfToken: string }>('/csrf-token');
    if (!response.data?.csrfToken) {
      throw new Error('Brak tokena CSRF w odpowiedzi serwera');
    }
    csrfToken = response.data.csrfToken;
    return csrfToken;
  } catch (error) {
    console.error('Błąd podczas pobierania tokena CSRF:', error);
    throw error;
  }
};

export const clearCsrfToken = () => {
  csrfToken = null;
};

api.interceptors.request.use(async (config) => {
  // Sprawdź, czy żądanie jest typu POST, PUT, DELETE
  if (['post', 'put', 'delete'].includes(config.method as string)) {
    // Upewnij się, że mamy token CSRF przed wysłaniem żądania
    if (!csrfToken) {
      await getCsrfToken();
    }
    // Dodaj token do nagłówka tylko, gdy istnieje
    if (csrfToken) {
      config.headers['X-CSRF-Token'] = csrfToken;
    }
  }

  return config;
});

export default api;