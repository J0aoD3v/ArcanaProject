<script setup>
import { computed, ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import SoundCloudPlayer from './components/SoundCloudPlayer.vue'
import { libraryState } from './stores/library.js'

const route = useRoute()
const router = useRouter()
const searchInput = ref('')
const mobileMenuOpen = ref(false)

const navigation = [
  { label: 'Início', path: '/', icon: '⌂' },
  { label: 'Explorar', path: '/explorar', icon: '⌕' },
  { label: 'Favoritos', path: '/favoritos', icon: '♡' },
  { label: 'Minha jornada', path: '/minha-jornada', icon: '◌' },
]

const pageLabel = computed(() => ({
  home: 'BIBLIOTECA DE POSSIBILIDADES',
  explore: 'SELEÇÃO ARCANA',
  category: 'COLEÇÕES',
  service: 'DETALHE DA EXPERIÊNCIA',
  favorites: 'SUA COLEÇÃO',
  journey: 'SEU HISTÓRICO',
  profile: 'PREFERÊNCIAS',
  credits: 'CRÉDITOS',
}[route.meta.page] ?? 'BIBLIOTECA DE POSSIBILIDADES'))

watch(
  () => libraryState.reduceMotion,
  (reduced) => document.documentElement.classList.toggle('reduce-motion', reduced),
  { immediate: true },
)

function submitSearch() {
  const query = searchInput.value.trim()
  router.push({ path: '/explorar', query: query ? { q: query } : {} })
  mobileMenuOpen.value = false
}
</script>

<template>
  <div class="app-shell">
    <aside class="sidebar" :class="{ 'mobile-open': mobileMenuOpen }">
      <RouterLink class="brand-lockup" to="/" aria-label="Arcana, início">
        <span class="brand-mark" aria-hidden="true"><span>✦</span></span>
        <span class="brand-name">ARCANA<small>EXPLORE THE UNKNOWN</small></span>
      </RouterLink>

      <div class="side-section">
        <p class="side-label">MENU PRINCIPAL</p>
        <nav class="primary-nav" aria-label="Navegação principal">
          <RouterLink v-for="item in navigation" :key="item.path" :to="item.path" class="nav-link" :class="{ 'is-active': route.path === item.path }" @click="mobileMenuOpen = false">
            <span class="nav-icon" aria-hidden="true">{{ item.icon }}</span>{{ item.label }}
            <span v-if="item.path === '/favoritos' && libraryState.favorites.length" class="nav-count">{{ libraryState.favorites.length }}</span>
          </RouterLink>
        </nav>
      </div>

      <div class="side-section category-nav">
        <p class="side-label">COLEÇÕES</p>
        <RouterLink class="nav-link category-nav-link" to="/categoria/tarot" @click="mobileMenuOpen = false"><span class="nav-dot dot-blue"></span>Tarô</RouterLink>
        <RouterLink class="nav-link category-nav-link" to="/categoria/astrologia" @click="mobileMenuOpen = false"><span class="nav-dot dot-cyan"></span>Astrologia</RouterLink>
        <RouterLink class="nav-link category-nav-link" to="/categoria/oraculos" @click="mobileMenuOpen = false"><span class="nav-dot dot-violet"></span>Oráculos</RouterLink>
        <RouterLink class="nav-link category-nav-link" to="/categoria/numerologia" @click="mobileMenuOpen = false"><span class="nav-dot dot-mint"></span>Numerologia</RouterLink>
        <RouterLink class="nav-link category-nav-link" to="/categoria/reflexao" @click="mobileMenuOpen = false"><span class="nav-dot dot-aqua"></span>Reflexão</RouterLink>
      </div>

      <div class="sidebar-bottom">
        <div class="sidebar-promo"><span aria-hidden="true">✧</span><p>O universo é vasto.<br><strong>Explore no seu tempo.</strong></p><RouterLink to="/explorar" @click="mobileMenuOpen = false">Descobrir <span aria-hidden="true">↗</span></RouterLink></div>
        <RouterLink class="profile-link" to="/perfil" @click="mobileMenuOpen = false"><span class="profile-avatar-small">A</span><span>Seu espaço<small>Preferências locais</small></span><span class="profile-arrow" aria-hidden="true">⌄</span></RouterLink>
      </div>
    </aside>

    <div v-if="mobileMenuOpen" class="mobile-backdrop" @click="mobileMenuOpen = false"></div>

    <main class="main-shell">
      <header class="topbar">
        <button class="mobile-menu-button" type="button" aria-label="Abrir menu" :aria-expanded="mobileMenuOpen" @click="mobileMenuOpen = !mobileMenuOpen"><span></span><span></span></button>
        <div class="breadcrumb"><RouterLink class="breadcrumb-home" to="/" aria-label="Ir para a página inicial">ARCANA</RouterLink><span class="breadcrumb-separator">/</span><span>{{ pageLabel }}</span></div>
        <form class="top-search" role="search" @submit.prevent="submitSearch">
          <span aria-hidden="true">⌕</span>
          <label class="sr-only" for="top-search-input">Buscar no Arcana</label>
          <input id="top-search-input" v-model="searchInput" type="search" placeholder="Buscar uma experiência..." />
          <kbd>↵</kbd>
        </form>
        <RouterLink class="top-profile" to="/perfil" aria-label="Abrir preferências"><span>A</span></RouterLink>
      </header>

      <div class="content-scroll">
        <RouterView v-slot="{ Component }">
          <Transition name="page-fade" mode="out-in">
            <component :is="Component" :key="route.fullPath" />
          </Transition>
        </RouterView>
        <footer class="app-footer">
          <RouterLink to="/">ARCANA</RouterLink>
          <span>Um universo de experiências simbólicas.</span>
          <RouterLink to="/perfil">Privacidade & preferências</RouterLink>
          <span class="footer-copyright">© 2026 ARCANA</span>
          <RouterLink class="footer-about" to="/creditos">Créditos e aviso</RouterLink>
        </footer>
      </div>
    </main>
    <SoundCloudPlayer />
  </div>
</template>
