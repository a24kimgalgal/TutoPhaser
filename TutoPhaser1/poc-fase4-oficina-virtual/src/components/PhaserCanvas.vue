<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue'
import Phaser from 'phaser'
import { OfficeScene } from '../game/OfficeScene.js'

const props = defineProps({
  nomUsuari: {
    type: String,
    default: 'George',
  },
  colorAvatar: {
    type: String,
    default: '#10b981',
  },
  estatUsuari: {
    type: String,
    default: 'Disponible',
  },
  pausat: {
    type: Boolean,
    default: false,
  },
})
const emit = defineEmits(['mapa-carregat', 'canvi-zona', 'a-prop-monitor'])
const contenidor = ref(null)
let game = null

function obtenirEscena() {
  return game?.scene.getScene('OfficeScene')
}

function sincronitzarProps() {
  const escena = obtenirEscena()
  if (!escena) return

  escena.actualitzarNom(props.nomUsuari)
  escena.canviarColor(props.colorAvatar)
  escena.actualitzarEstat(props.estatUsuari)
  if (props.pausat) {
    escena.scene.pause()
  }
}

function bloquejarControls(bloquejat) {
  obtenirEscena()?.bloquejarControls(bloquejat)
}

defineExpose({ bloquejarControls })

onMounted(() => {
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
    scene: [OfficeScene],
  })

  game.events.on('mapa-carregat', (elements) => {
    sincronitzarProps()
    emit('mapa-carregat', elements)
  })
  game.events.on('canvi-zona', (zona) => emit('canvi-zona', zona))
  game.events.on('a-prop-monitor', (monitor) => emit('a-prop-monitor', monitor))
})

onUnmounted(() => {
  game?.destroy(true)
  game = null
})

watch(() => props.nomUsuari, (nom) => {
  obtenirEscena()?.actualitzarNom(nom)
})

watch(() => props.colorAvatar, (color) => {
  obtenirEscena()?.canviarColor(color)
})

watch(() => props.estatUsuari, (estat) => {
  obtenirEscena()?.actualitzarEstat(estat)
})

watch(() => props.pausat, (posarEnPausa) => {
  const escena = obtenirEscena()
  if (!escena) return

  if (posarEnPausa) {
    escena.scene.pause()
  } else {
    escena.scene.resume()
  }
})
</script>

<template>
  <div ref="contenidor" class="phaser-container"></div>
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
</style>
