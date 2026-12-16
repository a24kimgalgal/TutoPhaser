<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import Phaser from 'phaser'
import { MapScene } from '../game/MapScene.js'

const emit = defineEmits(['mapaCarregat'])
const contenidor = ref(null)
let game = null

onMounted(() => {
  game = new Phaser.Game({
    type: Phaser.AUTO,
    width: 640,
    height: 480,
    backgroundColor: '#0f172a',
    pixelArt: true,
    parent: contenidor.value,
    scene: [MapScene],
  })

  game.events.on('mapa-carregat', (elements) => {
    emit('mapaCarregat', elements)
  })
})

onUnmounted(() => {
  game?.destroy(true)
  game = null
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
