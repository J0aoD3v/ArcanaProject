<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import ServiceCard from '../components/ServiceCard.vue'
import { libraryState, toggleFavorite } from '../stores/library.js'
import { categories, filterServices, services } from '../data/catalog.js'

const route = useRoute()
const searchQuery = ref(String(route.query.q ?? ''))
const categoryFilter = ref('')
const availabilityFilter = ref('')

watch(() => route.query.q, (query) => {
  searchQuery.value = String(query ?? '')
})

const exploreResults = computed(() => filterServices(services, {
  query: searchQuery.value,
  category: categoryFilter.value,
  availability: availabilityFilter.value,
}))

function isFavorite(id) {
  return libraryState.favorites.includes(id)
}

function clearExploreFilters() {
  searchQuery.value = ''
  categoryFilter.value = ''
  availabilityFilter.value = ''
}
</script>

<template>
  <div class="page-content" :class="{ 'compact-cards': libraryState.compactCards }">
    <div class="page-heading-row"><div><p class="eyebrow">EXPLORE O DESCONHECIDO</p><h1>Explorar experiências</h1></div></div>
    <section class="explore-intro glass-panel">
      <div><p class="eyebrow">ESCOLHA SEU PRÓXIMO CAPÍTULO</p><h2>O que desperta sua curiosidade?</h2><p>Busque por tema, símbolo ou experiência. Explore no seu próprio ritmo.</p></div>
      <span class="intro-orb" aria-hidden="true">✦</span>
    </section>
    <section class="catalog-section">
      <div class="filter-panel">
        <label class="search-field"><span aria-hidden="true">⌕</span><span class="sr-only">Buscar experiências</span><input v-model="searchQuery" type="search" placeholder="Buscar por tarô, ciclos, reflexão..." /></label>
        <label class="select-field"><span class="sr-only">Filtrar por categoria</span><select v-model="categoryFilter"><option value="">Todas as categorias</option><option v-for="item in categories" :key="item.slug" :value="item.slug">{{ item.title }}</option></select></label>
        <label class="select-field"><span class="sr-only">Filtrar disponibilidade</span><select v-model="availabilityFilter"><option value="">Qualquer estado</option><option value="available">Apresentação disponível</option><option value="coming-soon">Em breve</option></select></label>
        <button v-if="searchQuery || categoryFilter || availabilityFilter" class="clear-filters" type="button" @click="clearExploreFilters">Limpar</button>
      </div>
      <p class="result-count">{{ exploreResults.length }} {{ exploreResults.length === 1 ? 'experiência encontrada' : 'experiências encontradas' }}</p>
      <div v-if="exploreResults.length" class="service-grid">
        <ServiceCard v-for="item in exploreResults" :key="item.id" :service="item" :favorite="isFavorite(item.id)" @toggle-favorite="toggleFavorite" />
      </div>
      <div v-else class="empty-state"><span aria-hidden="true">⌕</span><h2>Nenhum símbolo por aqui</h2><p>Tente outro termo ou remova alguns filtros para ver mais experiências.</p><button class="button button-primary" type="button" @click="clearExploreFilters">Limpar busca e filtros</button></div>
    </section>
  </div>
</template>
