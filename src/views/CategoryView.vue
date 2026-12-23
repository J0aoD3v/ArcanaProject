<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import ServiceCard from '../components/ServiceCard.vue'
import { libraryState, toggleFavorite } from '../stores/library.js'
import { categories, services } from '../data/catalog.js'

const route = useRoute()
const category = computed(() => categories.find((item) => item.slug === route.params.slug))
const categoryServices = computed(() => services.filter((item) => item.category === category.value?.slug))

function isFavorite(id) {
  return libraryState.favorites.includes(id)
}
</script>

<template>
  <div class="page-content" :class="{ 'compact-cards': libraryState.compactCards }">
    <div class="page-heading-row"><div><p class="eyebrow">EXPLORE O DESCONHECIDO</p><h1>{{ category?.title ?? 'Categoria' }}</h1></div><RouterLink class="text-link" to="/explorar">Ver catálogo <span aria-hidden="true">↗</span></RouterLink></div>
    <section v-if="category" class="category-hero glass-panel">
      <div class="category-hero-symbol" :class="`tone-${category.tone}`" aria-hidden="true">{{ category.symbol }}</div>
      <div><p class="eyebrow">COLEÇÃO ARCANA</p><h2>{{ category.title }}</h2><p>Uma seleção de experiências simbólicas para conhecer essa linguagem e encontrar novas perguntas.</p></div>
    </section>
    <div v-if="categoryServices.length" class="service-grid">
      <ServiceCard v-for="item in categoryServices" :key="item.id" :service="item" :favorite="isFavorite(item.id)" @toggle-favorite="toggleFavorite" />
    </div>
    <div v-else class="empty-state"><h2>Esta coleção ainda não chegou</h2><p>Explore outras categorias enquanto preparamos novas experiências.</p><RouterLink class="button button-primary" to="/explorar">Explorar catálogo</RouterLink></div>
  </div>
</template>
