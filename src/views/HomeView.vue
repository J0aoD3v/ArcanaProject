<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import ServiceCard from '../components/ServiceCard.vue'
import loopVideoUrl from '../../ssstik.io_1797996823885_silent.mp4'
import { libraryState, toggleFavorite } from '../stores/library.js'
import { categories, featuredService, services } from '../data/catalog.js'

const historyServices = computed(() =>
  libraryState.history.map((id) => services.find((item) => item.id === id)).filter(Boolean),
)

function isFavorite(id) {
  return libraryState.favorites.includes(id)
}
</script>

<template>
  <div class="page-content" :class="{ 'compact-cards': libraryState.compactCards }">
    <div class="page-heading-row">
      <div><p class="eyebrow">EXPLORE O DESCONHECIDO</p><h1>Início</h1></div>
    </div>

    <section class="hero-panel" aria-labelledby="hero-title">
      <div class="hero-copy">
        <span class="glass-pill"><span class="status-dot"></span> UMA BIBLIOTECA DE POSSIBILIDADES</span>
        <p class="eyebrow hero-eyebrow">ARCANA ORIGINAL</p>
        <h2 id="hero-title">Olhe para dentro.<br><em>Descubra novos símbolos.</em></h2>
        <p class="hero-description">Experiências de tarô, astrologia e autoconhecimento para explorar ideias — sem respostas prontas, só novos caminhos para refletir.</p>
        <div class="hero-actions">
          <RouterLink class="button button-primary" :to="`/servico/${featuredService.slug}`"><span aria-hidden="true">✦</span> Explorar destaque</RouterLink>
          <RouterLink class="button button-quiet" to="/explorar">Abrir catálogo <span aria-hidden="true">→</span></RouterLink>
        </div>
      </div>
      <div class="hero-art home-video-wrap">
        <video class="home-loop-video" autoplay loop muted playsinline preload="metadata" aria-label="Vídeo em loop do Arcana">
          <source :src="loopVideoUrl" type="video/mp4">
        </video>
      </div>
      <div class="hero-footer"><span>01 — UMA JORNADA SIMBÓLICA</span><span>DESLIZE PARA EXPLORAR ↓</span></div>
    </section>

    <section class="category-strip" aria-label="Categorias">
      <RouterLink v-for="item in categories" :key="item.slug" class="category-tile" :to="`/categoria/${item.slug}`">
        <span class="category-symbol" :class="`tone-text-${item.tone}`" aria-hidden="true">{{ item.symbol }}</span>
        <span>{{ item.title }}</span><span class="category-arrow" aria-hidden="true">↗</span>
      </RouterLink>
    </section>

    <section v-if="historyServices.length" class="catalog-section">
      <div class="section-title-row"><div><p class="eyebrow">DE VOLTA À SUA JORNADA</p><h2>Continue explorando</h2></div><RouterLink class="text-link" to="/minha-jornada">Ver histórico <span aria-hidden="true">→</span></RouterLink></div>
      <div class="service-grid">
        <ServiceCard v-for="item in historyServices.slice(0, 4)" :key="item.id" :service="item" :favorite="isFavorite(item.id)" @toggle-favorite="toggleFavorite" />
      </div>
    </section>

    <section v-for="item in categories.slice(0, 3)" :key="item.slug" class="catalog-section">
      <div class="section-title-row"><div><p class="eyebrow">{{ item.title.toLocaleUpperCase('pt-BR') }} · COLEÇÃO</p><h2>{{ item.slug === 'tarot' ? 'Encontre uma nova perspectiva' : item.slug === 'astrologia' ? 'Conheça seu mapa' : 'Símbolos para contemplar' }}</h2></div><RouterLink class="text-link" :to="`/categoria/${item.slug}`">Ver coleção <span aria-hidden="true">→</span></RouterLink></div>
      <div class="service-grid">
        <ServiceCard v-for="entry in services.filter((s) => s.category === item.slug).slice(0, 3)" :key="entry.id" :service="entry" :favorite="isFavorite(entry.id)" @toggle-favorite="toggleFavorite" />
      </div>
    </section>

    <section class="responsibility-note">
      <span class="note-symbol" aria-hidden="true">✧</span>
      <div><p class="eyebrow">UM LEMBRETE IMPORTANTE</p><h2>Símbolos abrem conversas, não determinam destinos.</h2><p>As experiências do Arcana são convites à reflexão e não substituem decisões ou orientações profissionais.</p></div>
    </section>
  </div>
</template>
