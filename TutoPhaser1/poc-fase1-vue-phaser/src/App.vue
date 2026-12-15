<script setup>
import { ref } from 'vue'
import PhaserCanvas from './components/PhaserCanvas.vue'

const nom = ref('Anna')
const mostrarJoc = ref(true)
const color = ref('#10b981')
const estat = ref('Disponible')
const pausat = ref(false)

function toggleMostrarJoc() {
  mostrarJoc.value = !mostrarJoc.value
  if (mostrarJoc.value) {
    pausat.value = false
  }
}
</script>

<template>
  <main class="contenidor-app">
    <div class="controls">
      <input v-model="nom" placeholder="Escriu el teu nom d'usuari..." />
      <label>
        Color:
        <input v-model="color" type="color" />
      </label>
      <select v-model="estat">
        <option value="Disponible">Disponible</option>
        <option value="Ocupat">Ocupat</option>
        <option value="Absent">Absent</option>
      </select>
      <button @click="toggleMostrarJoc">
        {{ mostrarJoc ? 'Amaga el llenç' : 'Mostra el llenç' }}
      </button>
      <button :disabled="!mostrarJoc" @click="pausat = !pausat">
        {{ pausat ? 'Reprèn' : 'Pausa' }}
      </button>
    </div>
    <PhaserCanvas
      v-if="mostrarJoc"
      :nom-usuari="nom"
      :color-avatar="color"
      :estat-usuari="estat"
      :pausat="pausat"
    />
  </main>
</template>
