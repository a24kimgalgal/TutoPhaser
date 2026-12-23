# Fase 5: Multijugador i proximitat

Prova de concepte amb Vue 3, Phaser 4 i un relay Socket.IO local en memòria, basada en el mapa Tiled existent. El servidor només retransmet perfils i posicions dels jugadors connectats; no hi ha base de dades ni senyalització P2P/WebRTC.

## Execució

```sh
npm install
npm run dev
```

En un altre terminal, inicia el relay:

```sh
cd server
npm install
npm start
```

El relay escolta a `http://127.0.0.1:3000`. Per obrir explícitament el client a l'adreça local:

```sh
npm run dev -- --host 127.0.0.1
```

Per provar el multijugador, obre el client en dues pestanyes o finestres del mateix navegador. L'estat és en memòria i es perd en reiniciar el relay. Cada pestanya té una connexió pròpia; aquest muntatge només permet proves locals i no substitueix un servidor desplegat accessible des d'altres dispositius.

Per comprovar la compilació de producció:

```sh
npm run build
```

## Fitxers principals

- `public/assets/maps/oficina.tmx`: mapa editable amb Tiled; referencia `../tilesets/pixel_office.png`.
- `public/assets/maps/oficina.json`: exportació JSON que fa servir Phaser.
- `public/assets/tilesets/pixel_office.png`: rajoles originals del terra, les parets i el mobiliari.
- `public/assets/sprites/george.png`: full d'imatges de 192×192 px, amb fotogrames de 48×48 px.
- `server/server.js`: relay Socket.IO temporal; no guarda dades en una base de dades.
- `src/composables/useRealtime.js`: encapsula Socket.IO i limita els enviaments de moviment a 80 ms.
- `src/game/OfficeScene.js` i `src/game/Multiplayer.js`: mapa/física i avatars remots amb Tweens, radar de 130 px i volum espacial.
- `src/components/PhaserCanvas.vue`: crea i destrueix Phaser i reenvia esdeveniments entre Vue i el joc; Phaser no importa Socket.IO.
- `src/App.vue`: perfil, estat de xarxa, radar, volum, zones i el mateix vídeo dins la miniatura/modal.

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

Aquesta prova de concepte utilitza MP4 públics de MDN i W3C amb `<video src="…">`. El vídeo comença silenciat fins que l'usuari prem «Activar so»; llavors el volum segueix la distància al centre de la sala i queda a zero fora d'una zona. En obrir el modal, el mateix element de vídeo es trasllada a la finestra ampliada i continua la reproducció; el modal n'afegeix els controls. En una integració real amb SimplePeer/WebRTC, s'assignarà el `MediaStream` remot mitjançant `video.srcObject = remoteStream` en lloc de `src`; no són fonts intercanviables.

El relay només retransmet el nom, el tint i la posició dels clients connectats. El radar mostra companys a 130 px o menys; no obre una trucada ni comparteix àudio entre usuaris. El volum espacial només modula el vídeo local de la sala.

YouTube no és una font directa fiable per a aquesta prova de concepte: les restriccions dels iframes impedeixen tractar un URL normal de YouTube com si fos un MP4. Per fer proves ràpides, fes servir fitxers MP4 disponibles públicament.
