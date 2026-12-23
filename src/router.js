import { createRouter, createWebHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'
import ExploreView from './views/ExploreView.vue'
import CategoryView from './views/CategoryView.vue'
import ServiceView from './views/ServiceView.vue'
import FavoritesView from './views/FavoritesView.vue'
import JourneyView from './views/JourneyView.vue'
import ProfileView from './views/ProfileView.vue'
import CreditsView from './views/CreditsView.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: HomeView, meta: { page: 'home' } },
    { path: '/explorar', component: ExploreView, meta: { page: 'explore' } },
    { path: '/categoria/:slug', component: CategoryView, meta: { page: 'category' } },
    { path: '/servico/:slug', component: ServiceView, meta: { page: 'service' } },
    { path: '/favoritos', component: FavoritesView, meta: { page: 'favorites' } },
    { path: '/minha-jornada', component: JourneyView, meta: { page: 'journey' } },
    { path: '/perfil', component: ProfileView, meta: { page: 'profile' } },
    { path: '/creditos', component: CreditsView, meta: { page: 'credits' } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})
