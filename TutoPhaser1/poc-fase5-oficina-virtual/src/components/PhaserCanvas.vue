<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue'
import Phaser from 'phaser'
import { OfficeScene } from '../game/OfficeScene.js'

const props = defineProps({
  nomUsuari: { type: String, default: 'George' },
  colorAvatar: { type: String, default: '#10b981' },
  estatUsuari: { type: String, default: 'Disponible' },
  pausat: { type: Boolean, default: false },
  usuarisRemots: { type: Object, default: () => ({}) },
})
const emit = defineEmits([
  'mapa-carregat',
  'canvi-zona',
  'a-prop-monitor',
  'preparat',
  'moviment-local',
  'proximitat-canviada',
  'volum-sala',
])
const contenidor = ref(null)
let game = null
let escenaPreparada = false
let handlers = null

function obtenirEscena() {
  return game?.scene.getScene('OfficeScene')
}

function perfilActual() {
  return { nom: props.nomUsuari, color: props.colorAvatar }
}

function emetrePerfil() {
  game?.events.emit('perfil:local', perfilActual())
}

function emetreJugadors() {
  game?.events.emit('xarxa:jugadors', props.usuarisRemots || {})
}

function sincronitzarProps() {
  if (!escenaPreparada) return
  emetrePerfil()
  emetreJugadors()
  obtenirEscena()?.actualitzarEstat(props.estatUsuari)
}

function bloquejarControls(bloquejat) {
  obtenirEscena()?.bloquejarControls(bloquejat)
}

function activarControlsDelJoc(event) {
  const canvas = game?.canvas
  if (!canvas || event.target !== canvas) return

  const activeElement = document.activeElement
  if (activeElement?.matches?.('input, select, textarea, [contenteditable="true"]')) {
    activeElement.blur()
  }

  canvas.tabIndex = 0
  canvas.focus({ preventScroll: true })
}

defineExpose({ bloquejarControls })

onMounted(() => {
  handlers = {
    'mapa-carregat': (elements) => {
      escenaPreparada = true
      sincronitzarProps()
      emit('mapa-carregat', elements)
    },
    'canvi-zona': (zona) => emit('canvi-zona', zona),
    'a-prop-monitor': (monitor) => emit('a-prop-monitor', monitor),
    preparat: (posicio) => emit('preparat', posicio),
    'jugador-mogut-local': (posicio) => emit('moviment-local', posicio),
    'proximitat-canviada': (ids) => emit('proximitat-canviada', ids),
    'volum-sala': (volum) => emit('volum-sala', volum),
  }

  game = new Phaser.Game({
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    backgroundColor: '#0f172a',
    pixelArt: true,
    parent: contenidor.value,
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: 0 },
        debug: false,
      },
    },
    callbacks: {
      preBoot: (phaserGame) => {
        Object.entries(handlers).forEach(([event, listener]) => {
          phaserGame.events.on(event, listener)
        })
      },
    },
    scene: [OfficeScene],
  })
})

onUnmounted(() => {
  if (game && handlers) {
    Object.entries(handlers).forEach(([event, listener]) => game.events.off(event, listener))
  }
  game?.destroy(true)
  game = null
  handlers = null
  escenaPreparada = false
})

watch(
  () => [props.nomUsuari, props.colorAvatar, props.estatUsuari],
  () => {
    if (!escenaPreparada) return
    emetrePerfil()
    obtenirEscena()?.actualitzarEstat(props.estatUsuari)
  },
)

watch(
  () => props.usuarisRemots,
  () => {
    if (escenaPreparada) emetreJugadors()
  },
  { deep: true },
)

watch(() => props.pausat, (posarEnPausa) => {
  const escena = obtenirEscena()
  if (!escena) return

  if (posarEnPausa) escena.scene.pause()
  else escena.scene.resume()
})
</script>

<template>
  <div
    ref="contenidor"
    class="phaser-container"
    @pointerdown="activarControlsDelJoc"
  ></div>
</template>

<style scoped>
.phaser-container {
  width: 100%;
  overflow: hidden;
}

.phaser-container :deep(canvas) {
  display: block;
  width: 100%;
  height: auto;
  image-rendering: pixelated;
}

.phaser-container :deep(canvas:focus-visible) {
  outline: 2px solid #38bdf8;
  outline-offset: -2px;
}
</style>
