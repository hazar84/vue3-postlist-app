<template>
  <div class="table-container mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
    <!-- Таблица -->
    <div 
      ref="scrollContainer"
      class="table-scroll overflow-y-auto h-full"
      @scroll="handleScroll"
    >
      <table class="w-full border-separate border-spacing-0">
        <!-- Заголовок таблицы -->
        <thead class="bg-gray-200 dark:bg-gray-700 sticky top-0 z-10">
          <tr>
            <th 
              v-for="column in columns" 
              :key="column.key"
              @click="sortPosts(column.key)"
              class="px-4 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-200 uppercase tracking-wider cursor-pointer hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors group border-b border-r border-white dark:border-gray-600 last:border-r-0"
            >
              <div class="flex items-center justify-between">
                <span>{{ column.label }}</span>
                <div class="flex flex-col ml-1 space-y-0">
                  <svg 
                    class="w-2 h-2 fill-current"
                    :class="sortField === column.key && sortDirection === 'asc' 
                      ? 'text-blue-600 dark:text-blue-400' 
                      : 'text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-gray-300'"
                  >
                    <path d="M0 4 L4 0 L8 4 Z"/>
                  </svg>
                  <svg 
                    class="w-2 h-2 fill-current -mt-0.5"
                    :class="sortField === column.key && sortDirection === 'desc' 
                      ? 'text-blue-600 dark:text-blue-400' 
                      : 'text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-gray-300'"
                  >
                    <path d="M0 0 L4 4 L8 0 Z"/>
                  </svg>
                </div>
              </div>
            </th>
          </tr>
        </thead>

        <!-- Тело таблицы -->
        <tbody class="bg-white dark:bg-gray-800">
          <!-- Скелетон загрузки -->
          <tr v-if="loading && posts.length === 0" v-for="n in 10" :key="`skeleton-${n}`">
            <td v-for="column in columns" :key="column.key" class="px-4 py-3 border-b border-r border-gray-100 dark:border-gray-700 last:border-r-0">
              <div class="animate-pulse bg-gray-200 dark:bg-gray-600 h-4 rounded"></div>
            </td>
          </tr>

          <!-- Данные -->
          <tr 
            v-for="(post, index) in posts" 
            :key="post.id"
            class="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <td class="px-4 py-3 text-sm text-gray-900 dark:text-gray-100 border-r border-gray-100 dark:border-gray-700 last:border-r-0"
                :class="index < posts.length - 1 ? 'border-b' : ''">
              {{ post.id }}
            </td>
            
            <td class="px-4 py-3 text-sm text-gray-900 dark:text-gray-100 border-r border-gray-100 dark:border-gray-700 last:border-r-0"
                :class="index < posts.length - 1 ? 'border-b' : ''">
              <div 
                class="truncate max-w-xs"
                :title="post.title"
              >
                {{ post.title }}
              </div>
            </td>
            
            <td class="px-4 py-3 text-sm border-r border-gray-100 dark:border-gray-700 last:border-r-0"
                :class="index < posts.length - 1 ? 'border-b' : ''">
              <button
                @click="showUserModal(post.userId)"
                class="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors truncate max-w-xs"
                :class="{
                  'text-purple-600 dark:text-purple-400 font-medium': isUserViewed(post.userId)
                }"
                :title="getUserEmail(post.userId)"
              >
                {{ getUserEmail(post.userId) }}
              </button>
            </td>
            
            <td class="px-4 py-3 text-sm text-gray-900 dark:text-gray-100 border-r border-gray-100 dark:border-gray-700 last:border-r-0"
                :class="index < posts.length - 1 ? 'border-b' : ''">
              <div 
                class="truncate max-w-xs"
                :title="post.body"
              >
                {{ post.body }}
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Сообщение при отсутствии данных -->
      <div 
        v-if="!loading && posts.length === 0" 
        class="text-center py-8 text-gray-500 dark:text-gray-400"
      >
        Нет данных для отображения
      </div>

      <!-- Индикатор загрузки дополнительных данных -->
      <div v-if="loadingMore && posts.length > 0" class="p-4 text-center">
        <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 dark:border-blue-400 mx-auto"></div>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-2">Загрузка...</p>
      </div>

      <!-- Сообщение о загрузке всех данных -->
      <div 
        v-if="!hasMorePosts && posts.length > 0" 
        class="p-4 text-center border-t border-gray-200 dark:border-gray-700"
      >
        <p class="text-sm text-gray-500 dark:text-gray-400">Все данные загружены</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { usePostsStore } from '@/stores/posts'
import { useUsersStore } from '@/stores/users'

// Props
defineProps({
  showUserModal: {
    type: Function,
    required: true
  }
})

// Хранилища Pinia для управления состоянием
const postsStore = usePostsStore()
const usersStore = useUsersStore()

// Refs
const scrollContainer = ref(null)
const loadingMore = ref(false)

// Computed
const posts = computed(() => postsStore.paginatedPosts)
const loading = computed(() => postsStore.loading)
const hasMorePosts = computed(() => postsStore.hasMorePosts)
const sortField = computed(() => postsStore.sortField)
const sortDirection = computed(() => postsStore.sortDirection)

// Конфигурация колонок таблицы
const columns = [
  { key: 'id', label: 'ID' },
  { key: 'title', label: 'Заголовок' },
  { key: 'email', label: 'Автор' },
  { key: 'body', label: 'Контент' }
]

// Methods
const sortPosts = (field) => {
  postsStore.sortPosts(field)
}

const getUserEmail = (userId) => {
  const user = usersStore.getUserById(userId)
  return user?.email || `User ${userId}`
}

const isUserViewed = (userId) => {
  return usersStore.isUserViewed(userId)
}

// Автозагрузка при прокрутке
const handleScroll = async (event) => {
  const container = event.target
  const scrollTop = container.scrollTop
  const scrollHeight = container.scrollHeight
  const clientHeight = container.clientHeight

  // Проверяем, достигли ли мы конца контейнера (с запасом 50px)
  if (scrollTop + clientHeight >= scrollHeight - 50 && hasMorePosts.value && !loadingMore.value) {
    loadingMore.value = true
    try {
      await postsStore.loadMorePosts()
    } finally {
      loadingMore.value = false
    }
  }
}

// Жизненный цикл компонента
onMounted(() => {
  if (scrollContainer.value) {
    scrollContainer.value.addEventListener('scroll', handleScroll)
  }
})

onUnmounted(() => {
  if (scrollContainer.value) {
    scrollContainer.value.removeEventListener('scroll', handleScroll)
  }
})
</script>