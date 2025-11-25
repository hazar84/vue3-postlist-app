import axios from 'axios';

const BASE_URL = 'https://jsonplaceholder.typicode.com';

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

// Интерцептор для обработки ошибок
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    throw new Error('Сервис временно недоступен. Пожалуйста, попробуйте позже.');
  }
);

export const postsAPI = {
  getPosts: (params = {}) => api.get('/posts', { params }),
  getPostsByTitle: (title) => api.get('/posts', { params: { title_like: title } })
};

export const usersAPI = {
  getUsers: () => api.get('/users')
};