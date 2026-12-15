<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue'
import Phaser from 'phaser'
import { MainScene } from '../game/MainScene.js'

const props = defineProps({
  nomUsuari: String,
  colorAvatar: String,
  estatUsuari: String,
  pausat: Boolean,
})

const contenidor = ref(null)
let game = null
let escenaPreparada = false

function obtenirEscena() {
  if (!escenaPreparada || !game) return null
  return game.scene.getScene('MainScene')
}

function sincronitzarEscena(escena) {
  if (!game) return
  escenaPreparada = true
  escena.actualitzarNom(props.nomUsuari)
  escena.canviarColor(props.colorAvatar)
  escena.actualitzarEstat(props.estatUsuari)
  props.pausat ? escena.scene.pause() : escena.scene.resume()
}

onMounted(() => {
  game = new Phaser.Game({
    type: Phaser.AUTO,
    width: 640,
    height: 400,
    backgroundColor: '#1e293b',
    parent: contenidor.value,
    scene: [MainScene],
  })

  const sincronitzarDespresDelPrimerPas = () => {
    game?.events.once('poststep', () => {
      const escena = game?.scene.getScene('MainScene')
      if (escena) sincronitzarEscena(escena)
    })
  }

  game.events.once('ready', sincronitzarDespresDelPrimerPas)
  if (game.isRunning) sincronitzarDespresDelPrimerPas()
})

onUnmounted(() => {
  game?.destroy(true)
  game = null
  escenaPreparada = false
})

watch(
  () => props.nomUsuari,
  (nouNom) => obtenirEscena()?.actualitzarNom(nouNom),
)

watch(
  () => props.colorAvatar,
  (nouColor) => obtenirEscena()?.canviarColor(nouColor),
)

watch(
  () => props.estatUsuari,
  (nouEstat) => obtenirEscena()?.actualitzarEstat(nouEstat),
)

watch(
  () => props.pausat,
  (estaPausat) => {
    const escena = obtenirEscena()
    if (!escena) return
    estaPausat ? escena.scene.pause() : escena.scene.resume()
  },
)
</script>

<template>
  <div ref="contenidor" class="phaser-container"></div>
</template>

<style scoped>
.phaser-container {
  width: 100%;
  overflow: hidden;
  border-radius: 12px;
}

.phaser-container :deep(canvas) {
  display: block;
  width: 100%;
  height: auto;
}
</style>
