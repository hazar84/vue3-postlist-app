import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { postsAPI } from '@/utils/api';

export const usePostsStore = defineStore('posts', () => {
  const posts = ref([]);
  const loading = ref(false);
  const error = ref(null);
  const currentPage = ref(1);
  const itemsPerPage = 30;
  const searchQuery = ref('');
  const sortField = ref('id');
  const sortDirection = ref('asc');

  // Computed свойства
  const sortedAndFilteredPosts = computed(() => {
    let filtered = posts.value;
    
    // Фильтрация по поисковому запросу
    if (searchQuery.value) {
      filtered = filtered.filter(post => 
        post.title.toLowerCase().includes(searchQuery.value.toLowerCase())
      );
    }

    // Сортировка
    filtered = [...filtered].sort((a, b) => {
      let aVal = a[sortField.value];
      let bVal = b[sortField.value];

      if (sortField.value === 'email') {
        aVal = a.user?.email || '';
        bVal = b.user?.email || '';
      }

      if (aVal < bVal) return sortDirection.value === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection.value === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  });

  const paginatedPosts = computed(() => {
    const endIndex = currentPage.value * itemsPerPage;
    return sortedAndFilteredPosts.value.slice(0, endIndex);
  });

  const hasMorePosts = computed(() => {
    return paginatedPosts.value.length < sortedAndFilteredPosts.value.length;
  });

  // Actions
  const fetchPosts = async (title = '') => {
    loading.value = true;
    error.value = null;
    try {
      const response = title 
        ? await postsAPI.getPostsByTitle(title)
        : await postsAPI.getPosts();
      
      posts.value = response.data;
      currentPage.value = 1;
    } catch (err) {
      error.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const loadMorePosts = async () => {
    if (hasMorePosts.value) {
      // Имитируем небольшую задержку для лучшего UX
      await new Promise(resolve => setTimeout(resolve, 300));
      currentPage.value += 1;
    }
  };

  const setSearchQuery = (query) => {
    searchQuery.value = query;
    currentPage.value = 1;
  };

  const sortPosts = (field) => {
    if (sortField.value === field) {
      sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc';
    } else {
      sortField.value = field;
      sortDirection.value = 'asc';
    }
    currentPage.value = 1;
  };

  return {
    posts,
    loading,
    error,
    searchQuery,
    paginatedPosts,
    hasMorePosts,
    fetchPosts,
    loadMorePosts,
    setSearchQuery,
    sortPosts,
    sortField,
    sortDirection
  };
});