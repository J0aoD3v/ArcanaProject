<script setup>
import { RouterLink } from 'vue-router'

defineProps({
  service: { type: Object, required: true },
  favorite: { type: Boolean, default: false },
})

defineEmits(['toggle-favorite'])
</script>

<template>
  <article class="service-card" :class="[`tone-${service.tone}`, { 'is-favorite': favorite }]">
    <RouterLink class="service-cover" :to="`/servico/${service.slug}`" :aria-label="`Ver ${service.title}`">
      <span class="cover-orbit orbit-one"></span>
      <span class="cover-orbit orbit-two"></span>
      <span class="cover-symbol" aria-hidden="true">{{ service.symbol }}</span>
      <span class="cover-caption">{{ service.duration }}</span>
    </RouterLink>
    <div class="service-card-info">
      <div>
        <p class="eyebrow">{{ service.category }}</p>
        <RouterLink class="service-title" :to="`/servico/${service.slug}`">{{ service.title }}</RouterLink>
        <p class="service-subtitle">{{ service.subtitle }}</p>
      </div>
      <button
        class="favorite-button"
        type="button"
        :aria-label="favorite ? `Remover ${service.title} dos favoritos` : `Adicionar ${service.title} aos favoritos`"
        :aria-pressed="favorite"
        @click="$emit('toggle-favorite', service.id)"
      >{{ favorite ? '♥' : '♡' }}</button>
    </div>
    <span v-if="service.status === 'coming-soon'" class="service-status">EM BREVE</span>
  </article>
</template>
