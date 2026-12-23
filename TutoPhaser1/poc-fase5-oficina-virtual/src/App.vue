<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import PhaserCanvas from './components/PhaserCanvas.vue'
import { useRealtime } from './composables/useRealtime.js'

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
const monitorMini = ref(null)
const botoTancarModal = ref(null)
const segonsSala = ref(0)
const volumSala = ref(0)
const soActiu = ref(false)
const errorSo = ref('')
const idsPropers = ref([])
const videoSala = ref(null)
const { estatXarxa, usuarisRemots, connectar, enviarMoviment, enviarPerfil, desconnectar } = useRealtime()
let intervalSala = null
let sessioPreparada = false

const jugadorsRemots = computed(() => Object.values(usuarisRemots.value || {}))
const jugadorsPropers = computed(() => {
  const propers = new Set(idsPropers.value)
  return jugadorsRemots.value.map((jugador) => ({
    ...jugador,
    aProp: propers.has(jugador.id),
  }))
})
const volumText = computed(() => Math.max(0, Math.min(100, Math.round(volumSala.value))))
const soAudible = computed(() =>
  soActiu.value && Boolean(zonaActual.value?.streamUrl) && volumText.value > 0,
)

function obrirModalGran() {
  if (!zonaActual.value?.streamUrl) return

  modalObert.value = true
  refCanvas.value?.bloquejarControls(true)
  nextTick(() => botoTancarModal.value?.focus())
}

function tancarModalGran() {
  modalObert.value = false
  refCanvas.value?.bloquejarControls(false)
  nextTick(() => monitorMini.value?.focus())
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

function gestionarPreparat(posicio) {
  if (sessioPreparada) return
  sessioPreparada = true
  connectar({ nom: nom.value, color: color.value }, posicio)
}

function sincronitzarSo() {
  const so = soAudible.value
  const volum = Math.min(1, Math.max(0, volumText.value / 100))
  if (!videoSala.value) return

  videoSala.value.volume = volum
  videoSala.value.muted = !so
}

function alternarSo() {
  soActiu.value = !soActiu.value
  errorSo.value = ''
  sincronitzarSo()
  if (soActiu.value && videoSala.value) {
    videoSala.value.play().catch((error) => {
      soActiu.value = false
      errorSo.value = 'El navegador no ha pogut activar la reproducció d’àudio.'
      sincronitzarSo()
      console.error('No s’ha pogut activar l’àudio del monitor:', error)
    })
  }
}

watch(zonaActual, (zona) => {
  volumSala.value = 0
  if (!zona && modalObert.value) tancarModalGran()

  reiniciarTemporizador()
  if (zona) {
    intervalSala = window.setInterval(() => {
      segonsSala.value += 1
    }, 1000)
  }
})

watch([nom, color], ([nomNou, colorNou]) => {
  if (sessioPreparada) enviarPerfil({ nom: nomNou, color: colorNou })
})

watch(
  [volumSala, soActiu, zonaActual, modalObert],
  async () => {
    await nextTick()
    sincronitzarSo()
  },
  { flush: 'post' },
)

onMounted(() => window.addEventListener('keydown', gestionarEscape, true))

onUnmounted(() => {
  window.removeEventListener('keydown', gestionarEscape, true)
  clearInterval(intervalSala)
  desconnectar()
})

function toggleMostrarJoc() {
  mostrarJoc.value = !mostrarJoc.value
  if (mostrarJoc.value) {
    pausat.value = false
  } else {
    tancarModalGran()
    desconnectar()
    sessioPreparada = false
    elementsMapa.value = []
    zonaActual.value = null
    monitorProper.value = null
    idsPropers.value = []
    volumSala.value = 0
    reiniciarTemporizador()
    sincronitzarSo()
  }
}
</script>

<template>
  <main class="app">
    <header class="page-header">
      <h1>Oficina interactiva</h1>
      <p>WASD o les fletxes per moure't · Maj per córrer</p>
    </header>

    <div
      v-show="modalObert && zonaActual?.streamUrl"
      class="modal-overlay"
      role="presentation"
      @click.self="tancarModalGran"
      @keydown.stop
    >
      <section
        class="modal-caixa"
        role="dialog"
        aria-modal="true"
        :aria-label="`${zonaActual?.titolMonitor || zonaActual?.nomSala || 'Monitor'} · Vista ampliada`"
      >
        <header class="modal-capcalera">
          <h2>{{ zonaActual?.titolMonitor || zonaActual?.nomSala || 'Monitor' }} · Vista ampliada</h2>
          <button
            ref="botoTancarModal"
            type="button"
            class="boto-tancar"
            @click="tancarModalGran"
          >
            Tanca [X]
          </button>
        </header>
        <div class="video-gran-slot"></div>
      </section>
    </div>

    <div class="workspace">
      <section class="map-panel" aria-label="Mapa de l'oficina">
        <div class="controls">
          <label>
            Nom d'en George
            <input v-model="nom" type="text" maxlength="24" placeholder="Escriu el teu nom" />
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
          :usuaris-remots="usuarisRemots"
          ref="refCanvas"
          @mapa-carregat="elementsMapa = $event"
          @canvi-zona="zonaActual = $event"
          @a-prop-monitor="monitorProper = $event"
          @preparat="gestionarPreparat"
          @moviment-local="enviarMoviment"
          @proximitat-canviada="idsPropers = $event"
          @volum-sala="volumSala = $event"
        />
      </section>

      <aside class="objects-panel">
        <section class="network-status" aria-live="polite">
          <h2>Xarxa</h2>
          <p>Estat: <strong>{{ estatXarxa }}</strong></p>
          <p>{{ jugadorsRemots.length }} jugadors remots</p>
          <ul v-if="jugadorsRemots.length" class="player-list">
            <li v-for="jugador in jugadorsPropers" :key="jugador.id">
              <span
                class="player-led"
                :class="jugador.aProp ? 'player-led--near' : 'player-led--far'"
                aria-hidden="true"
              ></span>
              <span>{{ jugador.nom || 'George' }}</span>
              <span class="player-distance">{{ jugador.aProp ? 'A prop' : 'Lluny' }}</span>
            </li>
          </ul>
          <p v-else class="muted-copy">Encara no hi ha ningú més a l'oficina.</p>
        </section>

        <section
          class="zone-status"
          :class="{ 'zone-status--active': zonaActual }"
          aria-live="polite"
        >
          <h2>Sala actual</h2>
          <p>{{ zonaActual?.nomSala || zonaActual?.nom || 'Al passadís' }}</p>
          <p class="zone-timer">Temps a la sala: {{ segonsSala }} s</p>
          <p class="room-volume">Volum espacial: {{ volumText }}%</p>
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
            ref="monitorMini"
            class="monitor-mini"
            role="button"
            tabindex="0"
            :aria-label="`Amplia ${zonaActual.titolMonitor || zonaActual.nomSala}`"
            @click="obrirModalGran"
            @keydown.enter.space.prevent="obrirModalGran"
          >
            <Teleport to=".video-gran-slot" :disabled="!modalObert">
              <video
                :key="zonaActual.streamUrl"
                ref="videoSala"
                :src="zonaActual.streamUrl"
                :class="modalObert ? 'video-gran' : 'video-mini'"
                autoplay
                loop
                playsinline
                :muted="!soAudible"
                :aria-hidden="!modalObert"
                :controls="modalObert"
                @loadedmetadata="sincronitzarSo"
                @volumechange="sincronitzarSo"
              ></video>
            </Teleport>
            <span>Amplia el monitor</span>
          </div>
          <button
            type="button"
            class="sound-toggle"
            :aria-pressed="soActiu"
            @click="alternarSo"
          >
            {{ soActiu ? 'Desactivar so' : 'Activar so' }}
          </button>
          <p v-if="errorSo" class="sound-error" role="status">{{ errorSo }}</p>
        </section>
      </aside>
    </div>

  </main>
</template>
