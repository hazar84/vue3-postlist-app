import { defineStore } from 'pinia';
import { ref } from 'vue';
import { usersAPI } from '@/utils/api';

export const useUsersStore = defineStore('users', () => {
  const users = ref([]);
  const loading = ref(false);
  const error = ref(null);
  const viewedUsers = ref(new Set());

  // Загрузка пользователей из localStorage при инициализации
  const initViewedUsers = () => {
    const stored = localStorage.getItem('viewedUsers');
    if (stored) {
      viewedUsers.value = new Set(JSON.parse(stored));
    }
  };

  const fetchUsers = async () => {
    loading.value = true;
    error.value = null;
    try {
      const response = await usersAPI.getUsers();
      users.value = response.data;
      initViewedUsers();
    } catch (err) {
      error.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const getUserById = (id) => {
    return users.value.find(user => user.id === id);
  };

  const markUserAsViewed = (userId) => {
    viewedUsers.value.add(userId);
    localStorage.setItem('viewedUsers', JSON.stringify([...viewedUsers.value]));
  };

  const isUserViewed = (userId) => {
    return viewedUsers.value.has(userId);
  };

  return {
    users,
    loading,
    error,
    fetchUsers,
    getUserById,
    markUserAsViewed,
    isUserViewed
  };
});