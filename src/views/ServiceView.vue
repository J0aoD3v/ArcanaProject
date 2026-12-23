<script setup>
import { computed, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import ServiceCard from '../components/ServiceCard.vue'
import { addToHistory, libraryState, toggleFavorite } from '../stores/library.js'
import { categories, services } from '../data/catalog.js'

const route = useRoute()
const service = computed(() => services.find((item) => item.slug === route.params.slug))

watch(service, (value) => {
  if (value) addToHistory(value.id)
}, { immediate: true })

function isFavorite(id) {
  return libraryState.favorites.includes(id)
}
</script>

<template>
  <div class="page-content" :class="{ 'compact-cards': libraryState.compactCards }">
    <div class="page-heading-row"><div><p class="eyebrow">EXPLORE O DESCONHECIDO</p><h1>{{ service?.title ?? 'Experiência' }}</h1></div></div>
    <template v-if="service">
      <section class="service-detail-hero" :class="`tone-${service.tone}`">
        <div class="detail-symbol" aria-hidden="true">{{ service.symbol }}</div>
        <div class="detail-copy"><RouterLink class="back-link" :to="`/categoria/${service.category}`">← {{ categories.find((item) => item.slug === service.category)?.title }}</RouterLink><p class="eyebrow">EXPERIÊNCIA ARCANA · {{ service.duration }}</p><h2>{{ service.title }}</h2><p>{{ service.description }}</p><div class="detail-actions"><button class="button button-primary" type="button" disabled>Experiência em preparação</button><button class="button button-glass" type="button" :aria-pressed="isFavorite(service.id)" @click="toggleFavorite(service.id)">{{ isFavorite(service.id) ? '♥ Salvo nos favoritos' : '♡ Adicionar aos favoritos' }}</button></div></div>
        <span class="detail-index">ARCANA · 0{{ services.indexOf(service) + 1 }}</span>
      </section>
      <div class="detail-columns">
        <section class="glass-panel detail-info"><p class="eyebrow">O PERCURSO</p><h3>Como funciona</h3><ol class="step-list"><li v-for="(step, index) in service.steps" :key="step"><span>0{{ index + 1 }}</span>{{ step }}</li></ol></section>
        <section class="glass-panel detail-info"><p class="eyebrow">ANTES DE COMEÇAR</p><h3>O que você precisa</h3><ul class="needs-list"><li v-for="need in service.needs" :key="need">{{ need }}</li></ul><p class="privacy-note">Nenhuma informação será enviada ou salva nesta demonstração. Leituras são interpretações simbólicas, nunca previsões garantidas.</p></section>
      </div>
      <section class="catalog-section related-section"><div class="section-title-row"><div><p class="eyebrow">SEU PRÓXIMO CAPÍTULO</p><h2>Talvez você também goste</h2></div></div><div class="service-grid"><ServiceCard v-for="item in services.filter((entry) => entry.category === service.category && entry.id !== service.id).slice(0, 3)" :key="item.id" :service="item" :favorite="isFavorite(item.id)" @toggle-favorite="toggleFavorite" /></div></section>
    </template>
    <div v-else class="empty-state"><span aria-hidden="true">✧</span><h2>Não encontramos essa experiência</h2><p>Talvez ela tenha seguido outro caminho.</p><RouterLink class="button button-primary" to="/explorar">Voltar ao catálogo</RouterLink></div>
  </div>
</template>
