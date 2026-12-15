# PoC Fase 1: Vue 3 + Phaser 4

Prova de concepte local al navegador per editar un perfil reactiu dibuixat amb Phaser.

## Executar

```sh
npm install
npm run dev
```

Per generar la versió de producció:

```sh
npm run build
```

## Estructura

- `src/App.vue`: controls HTML i estat reactiu de la interfície.
- `src/components/PhaserCanvas.vue`: crea i destrueix el joc, i transmet els canvis reactius a l'escena.
- `src/game/MainScene.js`: avatar, nom, estat i animació del bucle de Phaser.

El llenç es pot muntar i desmuntar, canviar de color i pausar des dels controls. No hi ha backend ni dependències de recursos remots.
