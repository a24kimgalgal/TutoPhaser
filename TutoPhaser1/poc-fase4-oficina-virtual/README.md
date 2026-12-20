# Fase 4.b: Monitors interactius i emissions de sala

Prova de concepte amb Vue 3 i Phaser 4, basada en la Fase 3 i el mapa Tiled existent. En George es mou amb WASD o les fletxes, pot córrer amb Maj i conserva les col·lisions i els esdeveniments de proximitat. En entrar en una sala, Vue mostra el monitor MP4; es pot ampliar en una finestra modal que bloqueja els controls de Phaser mentre és oberta.

## Execució

```sh
npm install
npm run dev
```

Per comprovar la compilació de producció:

```sh
npm run build
```

## Fitxers principals

- `public/assets/maps/oficina.tmx`: mapa editable amb Tiled; referencia `../tilesets/pixel_office.png`.
- `public/assets/maps/oficina.json`: exportació JSON que fa servir Phaser.
- `public/assets/tilesets/pixel_office.png`: rajoles originals del terra, les parets i el mobiliari.
- `public/assets/sprites/george.png`: full d'imatges de 192×192 px, amb fotogrames de 48×48 px.
- `src/game/OfficeScene.js`: carrega el mapa i el full d'imatges, i gestiona les animacions, el moviment, les col·lisions i els esdeveniments de proximitat.
- `src/components/PhaserCanvas.vue`: crea i destrueix Phaser, sincronitza les propietats de Vue, reenvia esdeveniments i exposa `bloquejarControls`.
- `src/App.vue`: mostra els controls, l'estat de la sala, el comptador, la miniatura MP4, la finestra modal i els objectes de Tiled.

## Configuració del mapa amb Tiled

El mapa fa 640×480 px (20×15 cel·les de 32 px), amb les capes `Terra`, `Mobles` i `Parets`. L'escena conserva el món i les col·lisions originals, i centra el mapa amb el zoom de la càmera perquè ocupi el canvas Phaser de 800×600 sense retallar-lo ni deixar-hi franges buides. La propietat de rajola `collides = true` activa les col·lisions amb les parets.

A cada objecte de sala de la capa `Objectes`, configura aquestes propietats personalitzades:

| Propietat | Tipus | Exemple |
| --- | --- | --- |
| `tipus` | cadena | `zona` |
| `nomSala` | cadena | `Sala de reunions` |
| `streamUrl` | cadena | `https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4` |
| `titolMonitor` | cadena | `Sala de reunions · Canal 01` |

La segona sala fa servir `https://media.w3.org/2010/05/sintel/trailer.mp4`. Després d'editar `public/assets/maps/oficina.tmx`, torna a exportar-lo com a `public/assets/maps/oficina.json` per mantenir els dos mapes sincronitzats. L'escena accepta `tipo` com a àlies compatible amb versions anteriors de `tipus`; els objectes de spawn i de monitor existents encara fan servir `tipo`.

## Abast de les emissions

Aquesta prova de concepte utilitza MP4 públics de MDN i W3C amb `<video src="…">`. La miniatura demana reproducció automàtica amb so, tal com indica la guia. El navegador pot bloquejar la reproducció automàtica amb so fins que l'usuari hi interaccioni; en ampliar el monitor, la finestra modal ofereix controls de reproducció. En una integració real amb SimplePeer/WebRTC, s'assignarà el `MediaStream` remot mitjançant `video.srcObject = remoteStream` en lloc de `src`; no són fonts intercanviables.

YouTube no és una font directa fiable per a aquesta prova de concepte: les restriccions dels iframes impedeixen tractar un URL normal de YouTube com si fos un MP4. Per fer proves ràpides, fes servir fitxers MP4 disponibles públicament.
