import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
  // The first disease request loads the PyTorch model and weights; allow that
  // cold start to finish without turning a successful inference into a timeout.
  timeout: 180_000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function apiErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError(error)) return fallback;
  if (error.code === 'ECONNABORTED') return 'The analysis timed out. Please try again.';
  if (!error.response) return 'The analysis service is unavailable. Check your connection and try again.';
  const detail = error.response.data?.detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    const messages = detail.map((item: unknown) => typeof item === 'object' && item && 'msg' in item ? String(item.msg) : '').filter(Boolean);
    if (messages.length) return messages.join(' ');
  }
  return fallback;
}

export default apiClient;
