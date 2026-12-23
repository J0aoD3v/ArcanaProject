<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import ServiceCard from '../components/ServiceCard.vue'
import { libraryState, toggleFavorite } from '../stores/library.js'
import { services } from '../data/catalog.js'

const historyServices = computed(() =>
  libraryState.history.map((id) => services.find((item) => item.id === id)).filter(Boolean),
)

function isFavorite(id) {
  return libraryState.favorites.includes(id)
}
</script>

<template>
  <div class="page-content" :class="{ 'compact-cards': libraryState.compactCards }">
    <div class="page-heading-row"><div><p class="eyebrow">EXPLORE O DESCONHECIDO</p><h1>Minha jornada</h1></div><RouterLink class="text-link" to="/explorar">Ver catálogo <span aria-hidden="true">↗</span></RouterLink></div>
    <section class="collection-intro"><p class="eyebrow">SEU CAMINHO, NO SEU TEMPO</p><h2>Pequenos passos também contam.</h2><p>As experiências que você abriu recentemente aparecem aqui, salvas localmente.</p></section>
    <div v-if="historyServices.length" class="service-grid"><ServiceCard v-for="item in historyServices" :key="item.id" :service="item" :favorite="isFavorite(item.id)" @toggle-favorite="toggleFavorite" /></div>
    <div v-else class="empty-state"><span aria-hidden="true">◌</span><h2>Sua jornada começa com curiosidade</h2><p>Quando visitar uma experiência, ela ficará registrada aqui neste dispositivo.</p><RouterLink class="button button-primary" to="/explorar">Encontrar uma experiência</RouterLink></div>
  </div>
</template>
