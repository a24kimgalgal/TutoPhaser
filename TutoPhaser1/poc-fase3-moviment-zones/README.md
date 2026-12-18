# Fase 3: Movimiento y zonas con Phaser 4 + Tiled + Vue 3

Proyecto de Fase 3 basado en el mapa Tiled de la Fase 2. George se mueve con WASD o las flechas, corre con Shift, colisiona con las paredes y activa eventos al entrar en zonas o acercarse a monitores. Vue muestra la sala actual, el tiempo en ella y la proximidad a los monitores; también permite actualizar el nombre, color y estado, y pausar o reanudar la escena.

## Ejecutar

```sh
npm install
npm run dev
```

Para comprobar la compilación de producción:

```sh
npm run build
```

## Archivos principales

- `public/assets/mapa.tmx`: mapa editable en Tiled; el tileset está incluido en el mapa.
- `public/assets/mapa.json`: exportación JSON usada por Phaser.
- `public/assets/tileset.png`: tiles originales de suelo, pared y mobiliario.
- `public/assets/george.png`: spritesheet de 192×192 px con fotogramas de 48×48 px.
- `src/game/OfficeScene.js`: carga el mapa y el spritesheet, y controla animaciones, movimiento, colisiones y eventos de proximidad.
- `src/components/PhaserCanvas.vue`: monta y destruye Phaser, sincroniza los controles Vue y reenvía eventos de mapa, zona y monitor.
- `src/App.vue`: muestra los controles, el estado de la sala, el contador, la proximidad a monitores y los objetos de Tiled.

El mapa de la Fase 2 se conserva en 640×480 px (20×15 celdas de 32 px). Las capas son `Terra`, `Mobles` y `Parets`; la propiedad Tiled `collides = true` activa la colisión contra las paredes.
