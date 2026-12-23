<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import ServiceCard from '../components/ServiceCard.vue'
import { libraryState, toggleFavorite } from '../stores/library.js'
import { services } from '../data/catalog.js'

const favoriteServices = computed(() =>
  services.filter((item) => libraryState.favorites.includes(item.id)),
)
</script>

<template>
  <div class="page-content" :class="{ 'compact-cards': libraryState.compactCards }">
    <div class="page-heading-row"><div><p class="eyebrow">EXPLORE O DESCONHECIDO</p><h1>Seus favoritos</h1></div><RouterLink class="text-link" to="/explorar">Ver catálogo <span aria-hidden="true">↗</span></RouterLink></div>
    <section class="collection-intro"><p class="eyebrow">SUA COLEÇÃO PARTICULAR</p><h2>O que vale revisitar?</h2><p>Seus favoritos ficam salvos apenas neste dispositivo.</p></section>
    <div v-if="favoriteServices.length" class="service-grid"><ServiceCard v-for="item in favoriteServices" :key="item.id" :service="item" :favorite="true" @toggle-favorite="toggleFavorite" /></div>
    <div v-else class="empty-state"><span aria-hidden="true">♡</span><h2>Seu espaço está esperando por um símbolo</h2><p>Salve experiências que despertam sua curiosidade e elas aparecerão aqui.</p><RouterLink class="button button-primary" to="/explorar">Explorar experiências</RouterLink></div>
  </div>
</template>
