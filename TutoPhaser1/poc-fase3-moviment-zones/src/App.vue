<script setup>
import { onUnmounted, ref, watch } from 'vue'
import PhaserCanvas from './components/PhaserCanvas.vue'

const elementsMapa = ref([])
const nom = ref('George')
const color = ref('#10b981')
const estat = ref('Disponible')
const pausat = ref(false)
const mostrarJoc = ref(true)
const zonaActual = ref(null)
const monitorProper = ref(null)
const segonsSala = ref(0)
let intervalSala = null

function reiniciarTemporizador() {
  clearInterval(intervalSala)
  intervalSala = null
  segonsSala.value = 0
}

watch(zonaActual, (zona) => {
  reiniciarTemporizador()
  if (zona) {
    intervalSala = window.setInterval(() => {
      segonsSala.value += 1
    }, 1000)
  }
})

onUnmounted(() => clearInterval(intervalSala))

function toggleMostrarJoc() {
  mostrarJoc.value = !mostrarJoc.value
  if (mostrarJoc.value) {
    pausat.value = false
  } else {
    elementsMapa.value = []
    zonaActual.value = null
    monitorProper.value = null
    reiniciarTemporizador()
  }
}
</script>

<template>
  <main class="app">
    <header class="page-header">
      <h1>Oficina interactiva</h1>
      <p>WASD o flechas para moverte · Shift para correr</p>
    </header>

    <div class="workspace">
      <section class="map-panel" aria-label="Mapa de la oficina">
        <div class="controls">
          <label>
            Nombre de George
            <input v-model="nom" type="text" placeholder="Escribe tu nombre" />
          </label>

          <label>
            Color del avatar
            <input v-model="color" type="color" />
          </label>

          <label>
            Estado
            <select v-model="estat">
              <option value="Disponible">Disponible</option>
              <option value="Ocupado">Ocupado</option>
              <option value="Ausente">Ausente</option>
            </select>
          </label>

          <div class="game-actions">
            <button type="button" @click="toggleMostrarJoc">
              {{ mostrarJoc ? 'Ocultar mapa' : 'Mostrar mapa' }}
            </button>
            <button
              type="button"
              :disabled="!mostrarJoc"
              @click="pausat = !pausat"
            >
              {{ pausat ? 'Reanudar' : 'Pausar' }}
            </button>
          </div>
        </div>

        <PhaserCanvas
          v-if="mostrarJoc"
          :nom-usuari="nom"
          :color-avatar="color"
          :estat-usuari="estat"
          :pausat="pausat"
          @mapa-carregat="elementsMapa = $event"
          @canvi-zona="zonaActual = $event"
          @a-prop-monitor="monitorProper = $event"
        />
      </section>

      <aside class="objects-panel">
        <section
          class="zone-status"
          :class="{ 'zone-status--active': zonaActual }"
          aria-live="polite"
        >
          <h2>Sala actual</h2>
          <p>{{ zonaActual || 'En el pasillo' }}</p>
          <p class="zone-timer">Tiempo en sala: {{ segonsSala }} s</p>
        </section>

        <section class="monitor-status" aria-live="polite">
          <h2>Monitores</h2>
          <p>{{ monitorProper ? `A prop de: ${monitorProper}` : 'Sin monitores cerca' }}</p>
        </section>

        <h2>Objetos del mapa (Tiled)</h2>
        <p v-if="!mostrarJoc">El mapa está oculto.</p>
        <p v-else-if="elementsMapa.length === 0">Cargando objetos del mapa...</p>
        <ul v-else>
          <li v-for="(element, index) in elementsMapa" :key="index">
            <strong>[{{ element.tipus }}]</strong> {{ element.nom }}
            <span v-if="element.tipus === 'Zona' && element.aforament">
              (Máx. {{ element.aforament }} pers.)
            </span>
          </li>
        </ul>
      </aside>
    </div>
  </main>
</template>
