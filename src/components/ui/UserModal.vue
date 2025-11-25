<template>
  <div 
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
    @click="$emit('close')"
  >
    <div class="rounded-lg shadow-xl max-w-md w-full max-h-96 overflow-hidden">
      <div 
        class="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full max-h-96 overflow-y-auto table-scroll"
        @click.stop
      >
        <div class="p-6">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-xl font-bold text-gray-800 dark:text-gray-100">Информация о пользователе</h2>
            <button
              @click="$emit('close')"
              class="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div v-if="user" class="space-y-3">
            <div>
              <label class="text-sm font-medium text-gray-600 dark:text-gray-400">Имя:</label>
              <p class="text-gray-800 dark:text-gray-200">{{ user.name || 'Не указано' }}</p>
            </div>
            
            <div>
              <label class="text-sm font-medium text-gray-600 dark:text-gray-400">Логин:</label>
              <p class="text-gray-800 dark:text-gray-200">{{ user.username || 'Не указано' }}</p>
            </div>
            
            <div>
              <label class="text-sm font-medium text-gray-600 dark:text-gray-400">Email:</label>
              <p class="text-gray-800 dark:text-gray-200">{{ user.email || 'Не указано' }}</p>
            </div>
            
            <div>
              <label class="text-sm font-medium text-gray-600 dark:text-gray-400">Телефон:</label>
              <p class="text-gray-800 dark:text-gray-200">{{ user.phone || 'Не указано' }}</p>
            </div>
            
            <div>
              <label class="text-sm font-medium text-gray-600 dark:text-gray-400">Веб-сайт:</label>
              <a 
                v-if="user.website" 
                :href="`http://${user.website}`" 
                target="_blank"
                class="block text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors"
              >
                {{ user.website }}
              </a>
              <p v-else class="text-gray-800 dark:text-gray-200">Не указан</p>
            </div>
            
            <div>
              <label class="text-sm font-medium text-gray-600 dark:text-gray-400">Компания:</label>
              <p class="text-gray-800 dark:text-gray-200">{{ user.company?.name || 'Не указано' }}</p>
            </div>
            
            <div>
              <label class="text-sm font-medium text-gray-600 dark:text-gray-400">Адрес:</label>
              <p class="text-gray-800 dark:text-gray-200">
                {{ [user.address?.street, user.address?.suite, user.address?.city].filter(Boolean).join(', ') || 'Не указан' }}
              </p>
            </div>
          </div>

          <div v-else class="text-center text-gray-500 dark:text-gray-400 py-8">
            Пользователь не найден
          </div>

          <div class="mt-6 flex justify-end">
            <button
              @click="$emit('close')"
              class="px-4 py-2 bg-blue-600 dark:bg-blue-700 text-white rounded hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors"
            >
              Закрыть
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  user: {
    type: Object,
    default: null
  }
});

defineEmits(['close']);
</script>