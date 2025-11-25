<template>
  <div class="min-h-screen bg-gray-50 transition-colors" :class="{ 'dark bg-gray-900': darkMode }">
    <div class="container mx-auto px-4 py-8">
      <!-- Заголовок -->
      <header class="text-center mb-8">
        <h1 class="text-3xl font-bold text-gray-800 dark:text-white mb-2">
          Postlist
        </h1>
        <p class="text-gray-600 dark:text-gray-300">
          Демонстрационное приложение на Vue 3 с использованием современных технологий
        </p>
      </header>

      <!-- Панель управления -->
      <div class="max-w-2xl mx-auto mb-8 space-y-4">
        <!-- Поиск и переключение темы -->
        <div class="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <!-- Поиск -->
          <div class="flex-1 w-full">
            <div class="relative">
              <input
                v-model="searchInput"
                @keyup.enter="handleSearch"
                type="text"
                placeholder="Поиск по заголовку..."
                class="w-full px-4 py-2 pl-10 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                :disabled="postsStore.loading"
              />
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg class="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <button
                @click="handleSearch"
                :disabled="postsStore.loading"
                class="absolute inset-y-0 right-0 pr-3 flex items-center"
                :class="{
                  'text-gray-400': postsStore.loading,
                  'text-blue-600 hover:text-blue-800': !postsStore.loading
                }"
              >
                <svg 
                  v-if="postsStore.loading" 
                  class="animate-spin h-5 w-5" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span v-else class="text-sm font-medium">Поиск</span>
              </button>
            </div>
          </div>

          <!-- Переключение темы -->
          <button
            @click="toggleTheme"
            class="min-w-32 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors flex items-center gap-2"
          >
            <svg v-if="darkMode" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
            {{ darkMode ? 'Светлая' : 'Темная' }}
          </button>
        </div>

        <!-- Статус -->
        <div class="text-center">
          <p class="text-sm text-gray-600 dark:text-gray-400">
            Показано: {{ postsStore.paginatedPosts.length }} из {{ postsStore.posts.length }} постов
          </p>
        </div>
      </div>

      <!-- Основной контент -->
      <main>
        <!-- Уведомление об ошибке -->
        <div 
          v-if="postsStore.error || usersStore.error"
          class="max-w-2xl mx-auto mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg"
        >
          {{ postsStore.error || usersStore.error }}
        </div>

        <!-- Таблица -->
        <AppTable :show-user-modal="showUserModal" />
      </main>
    </div>

    <!-- Модальное окно пользователя -->
    <UserModal
      v-if="selectedUser"
      :user="selectedUser"
      @close="closeUserModal"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { usePostsStore } from '@/stores/posts';
import { useUsersStore } from '@/stores/users';
import AppTable from '@/components/ui/AppTable.vue';
import UserModal from '@/components/ui/UserModal.vue';

// Хранилища Pinia для управления состоянием
const postsStore = usePostsStore();
const usersStore = useUsersStore();

// Реактивные данные
const searchInput = ref('');
const darkMode = ref(false);
const selectedUser = ref(null);

// Управление переключением между светлой и тёмной темой
const initTheme = () => {
  const saved = localStorage.getItem('darkMode');
  darkMode.value = saved === 'true';
  applyTheme();
};

const toggleTheme = () => {
  darkMode.value = !darkMode.value;
  localStorage.setItem('darkMode', darkMode.value.toString());
  applyTheme();
};

const applyTheme = () => {
  if (darkMode.value) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
};

// Логика работы поиска
const handleSearch = async () => {
  try {
    await postsStore.fetchPosts(searchInput.value);
  } catch (error) {
    console.error('Search error:', error);
  }
};

// Модальное окно пользователя
const showUserModal = (userId) => {
  const user = usersStore.getUserById(userId);
  if (user) {
    selectedUser.value = user;
    usersStore.markUserAsViewed(userId);
  }
};

const closeUserModal = () => {
  selectedUser.value = null;
};

// Начальная загрузка данных при инициализации приложения
const loadInitialData = async () => {
  try {
    await Promise.all([
      postsStore.fetchPosts(),
      usersStore.fetchUsers()
    ]);
  } catch (error) {
    console.error('Initial data loading error:', error);
  }
};

// Жизненный цикл компонента
onMounted(() => {
  initTheme();
  loadInitialData();
});

// Отслеживание изменений в поле поиска с задержкой (debounce)
let searchTimeout;
watch(searchInput, (newValue) => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    postsStore.setSearchQuery(newValue);
  }, 300);
});
</script>