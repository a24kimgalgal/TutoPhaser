<script setup>
import { ref } from 'vue'
import PhaserCanvas from './components/PhaserCanvas.vue'

const elementsMapa = ref([])
</script>

<template>
  <main class="app">
    <header class="page-header">
      <h1>Mapa de la oficina</h1>
      <p>Escenario 2D creado con Tiled y renderizado con Phaser 4.</p>
    </header>

    <div class="workspace">
      <section class="map-panel" aria-label="Mapa de la oficina">
        <PhaserCanvas @mapa-carregat="elementsMapa = $event" />
      </section>

      <aside class="objects-panel">
        <h2>Objetos del mapa (Tiled)</h2>
        <p v-if="elementsMapa.length === 0">Cargando capa Objectes...</p>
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
