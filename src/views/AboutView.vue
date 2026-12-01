<script setup lang="ts">
const skills = ['Vue 3', 'TypeScript', 'React', 'JavaScript', 'Python', 'Git']
</script>

<template>
  <section class="about">
    <h1 class="section-title">Sobre mim</h1>
    <p>
      Escreva aqui uma breve apresentação: quem você é, o que te motiva a programar e o que está
      estudando agora.
    </p>

    <h2>Tecnologias</h2>
    <ul class="about__skills">
      <li v-for="skill in skills" :key="skill">{{ skill }}</li>
    </ul>

    <h2>Contato</h2>
    <p>
      <a href="https://github.com/seu-usuario" target="_blank" rel="noopener">GitHub</a> ·
      <a href="https://www.linkedin.com/in/seu-usuario" target="_blank" rel="noopener">LinkedIn</a>
    </p>
  </section>
</template>

<style scoped>
.about {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 760px;
}

.about h2 {
  margin-top: 16px;
  font-size: 1.25rem;
}

.about__skills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 0;
  list-style: none;
}

.about__skills li {
  padding: 4px 12px;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  color: var(--color-muted);
}
</style>
