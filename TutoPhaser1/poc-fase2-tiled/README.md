# PoC Fase 2: Tiled + Phaser 4 + Vue 3

Mapa de oficina de 20 × 15 celdas (32 px por celda), editable en Tiled y renderizado localmente con Phaser.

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
- `src/game/MapScene.js`: carga el mapa, dibuja sus capas y procesa spawn, zonas y monitores.
- `src/components/PhaserCanvas.vue`: monta Phaser y reenvía `mapa-carregat` a Vue.
- `src/App.vue`: muestra el mapa y la lista dinámica de zonas, aforos y monitores.

Las capas de tiles son `Terra`, `Mobles` y `Parets`. La pared tiene la propiedad `collides = true`; el movimiento y las colisiones activas corresponden a la Fase 3.
