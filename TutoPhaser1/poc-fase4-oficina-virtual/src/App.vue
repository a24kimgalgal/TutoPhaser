<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue'
import PhaserCanvas from './components/PhaserCanvas.vue'

const elementsMapa = ref([])
const nom = ref('George')
const color = ref('#10b981')
const estat = ref('Disponible')
const pausat = ref(false)
const mostrarJoc = ref(true)
const zonaActual = ref(null)
const monitorProper = ref(null)
const refCanvas = ref(null)
const modalObert = ref(false)
const segonsSala = ref(0)
let intervalSala = null

function obrirModalGran() {
  if (!zonaActual.value?.streamUrl) return

  modalObert.value = true
  refCanvas.value?.bloquejarControls(true)
}

function tancarModalGran() {
  modalObert.value = false
  refCanvas.value?.bloquejarControls(false)
}

function gestionarEscape(event) {
  if (!modalObert.value || event.key !== 'Escape') return

  event.preventDefault()
  event.stopImmediatePropagation()
  tancarModalGran()
}

function reiniciarTemporizador() {
  clearInterval(intervalSala)
  intervalSala = null
  segonsSala.value = 0
}

watch(zonaActual, (zona) => {
  if (!zona && modalObert.value) {
    tancarModalGran()
  }

  reiniciarTemporizador()
  if (zona) {
    intervalSala = window.setInterval(() => {
      segonsSala.value += 1
    }, 1000)
  }
})

onMounted(() => window.addEventListener('keydown', gestionarEscape, true))

onUnmounted(() => {
  window.removeEventListener('keydown', gestionarEscape, true)
  clearInterval(intervalSala)
})

function toggleMostrarJoc() {
  mostrarJoc.value = !mostrarJoc.value
  if (mostrarJoc.value) {
    pausat.value = false
  } else {
    tancarModalGran()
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
      <p>WASD o les fletxes per moure't · Maj per córrer</p>
    </header>

    <div class="workspace">
      <section class="map-panel" aria-label="Mapa de l'oficina">
        <div class="controls">
          <label>
            Nom d'en George
            <input v-model="nom" type="text" placeholder="Escriu el teu nom" />
          </label>

          <label>
            Color de l'avatar
            <input v-model="color" type="color" />
          </label>

          <label>
            Estat
            <select v-model="estat">
              <option value="Disponible">Disponible</option>
              <option value="Ocupat">Ocupat</option>
              <option value="Absent">Absent</option>
            </select>
          </label>

          <div class="game-actions">
            <button type="button" @click="toggleMostrarJoc">
              {{ mostrarJoc ? 'Amagar el mapa' : 'Mostrar el mapa' }}
            </button>
            <button
              type="button"
              :disabled="!mostrarJoc"
              @click="pausat = !pausat"
            >
              {{ pausat ? 'Reprendre' : 'Posar en pausa' }}
            </button>
          </div>
        </div>

        <PhaserCanvas
          v-if="mostrarJoc"
          :nom-usuari="nom"
          :color-avatar="color"
          :estat-usuari="estat"
          :pausat="pausat"
          ref="refCanvas"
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
          <p>{{ zonaActual?.nomSala || zonaActual?.nom || 'Al passadís' }}</p>
          <p class="zone-timer">Temps a la sala: {{ segonsSala }} s</p>
        </section>

        <section class="monitor-status" aria-live="polite">
          <h2>Monitors</h2>
          <p>{{ monitorProper ? `A prop de: ${monitorProper}` : 'No hi ha cap monitor a prop' }}</p>
        </section>

        <h2>Objectes del mapa (Tiled)</h2>
        <p v-if="!mostrarJoc">El mapa està amagat.</p>
        <p v-else-if="elementsMapa.length === 0">S'estan carregant els objectes del mapa...</p>
        <ul v-else>
          <li v-for="(element, index) in elementsMapa" :key="index">
            <strong>[{{ element.tipus }}]</strong> {{ element.nom }}
            <span v-if="element.tipus === 'Zona' && element.aforament">
              (Màx. {{ element.aforament }} persones)
            </span>
          </li>
        </ul>

        <section
          v-if="zonaActual?.streamUrl"
          class="room-monitor"
          aria-label="Monitor de la sala"
        >
          <h2>{{ zonaActual.titolMonitor || zonaActual.nomSala }} · En directe</h2>
          <div
            class="monitor-mini"
            role="button"
            tabindex="0"
            :aria-label="`Amplia ${zonaActual.titolMonitor || zonaActual.nomSala}`"
            @click="obrirModalGran"
            @keydown.enter.space.prevent="obrirModalGran"
          >
            <video
              :key="zonaActual.streamUrl"
              :src="zonaActual.streamUrl"
              autoplay
              loop
              playsinline
              aria-hidden="true"
            ></video>
            <span>Amplia el monitor</span>
          </div>
        </section>
      </aside>
    </div>

    <div
      v-if="modalObert && zonaActual?.streamUrl"
      class="modal-overlay"
      role="presentation"
      @click.self="tancarModalGran"
      @keydown.stop
    >
      <section
        class="modal-caixa"
        role="dialog"
        aria-modal="true"
        :aria-label="`${zonaActual.titolMonitor || zonaActual.nomSala} · Vista ampliada`"
      >
        <header class="modal-capcalera">
          <h2>{{ zonaActual.titolMonitor || zonaActual.nomSala }} · Vista ampliada</h2>
          <button type="button" class="boto-tancar" @click="tancarModalGran">
            Tanca [X]
          </button>
        </header>
        <video
          :key="zonaActual.streamUrl"
          :src="zonaActual.streamUrl"
          autoplay
          controls
          loop
          playsinline
          class="video-gran"
        ></video>
      </section>
    </div>
  </main>
</template>
