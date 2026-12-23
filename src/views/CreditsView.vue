<script setup>
import { libraryState } from '../stores/library.js'
</script>

<template>
  <div class="page-content" :class="{ 'compact-cards': libraryState.compactCards }">
    <div class="page-heading-row"><div><p class="eyebrow">EXPLORE O DESCONHECIDO</p><h1>Créditos e aviso</h1></div></div>
    <section class="credits-panel glass-panel">
      <p class="eyebrow">QUEM FEZ ESTE PROJETO</p>
      <h2>João Cláudio</h2>
      <p>Estudante de Ciência da Computação.</p>
      <a class="text-link" href="https://github.com/J0aoD3v" target="_blank" rel="noopener noreferrer">github.com/J0aoD3v <span aria-hidden="true">↗</span></a>
    </section>
    <section class="credits-note">
      <p class="eyebrow">SOBRE O ARCANA</p>
      <h2>Uma paródia feita para divertir.</h2>
      <p>Este projeto é uma paródia de humor. Não é uma sátira nem algo sério; o conteúdo é apenas uma brincadeira.</p>
      <p>Se você procura esse tipo de atendimento, recomendo os serviços presenciais mencionados na apresentação. O Arcana é um projeto independente e não possui vínculo ou parceria com profissionais ou serviços da área.</p>
    </section>
  </div>
</template>
