<script setup>
import { clearLibrary, libraryState } from '../stores/library.js'
</script>

<template>
  <div class="page-content" :class="{ 'compact-cards': libraryState.compactCards }">
    <div class="page-heading-row"><div><p class="eyebrow">EXPLORE O DESCONHECIDO</p><h1>Preferências</h1></div></div>
    <section class="profile-intro glass-panel"><span class="profile-avatar" aria-hidden="true">A</span><div><p class="eyebrow">SEU ESPAÇO</p><h2>Um ambiente do seu jeito.</h2><p>Preferências de demonstração ficam salvas localmente neste dispositivo.</p></div></section>
    <section class="settings-panel glass-panel">
      <div class="settings-row"><div><h3>Movimento reduzido</h3><p>Reduz transições e animações da interface.</p></div><label class="switch"><input v-model="libraryState.reduceMotion" type="checkbox"><span></span><span class="sr-only">Ativar movimento reduzido</span></label></div>
      <div class="settings-row"><div><h3>Cards compactos</h3><p>Mostra mais experiências por linha em telas maiores.</p></div><label class="switch"><input v-model="libraryState.compactCards" type="checkbox"><span></span><span class="sr-only">Ativar cards compactos</span></label></div>
      <div class="settings-row"><div><h3>Dados deste dispositivo</h3><p>Limpe favoritos e histórico salvos localmente.</p></div><button class="button button-outline" type="button" @click="clearLibrary">Limpar meus dados</button></div>
    </section>
    <p class="profile-footnote">ARCANA é uma experiência de reflexão. Não oferece aconselhamento médico, jurídico ou financeiro.</p>
  </div>
</template>
