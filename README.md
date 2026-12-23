# TutoPhaser: oficina virtual amb Vue 3 i Phaser 4

Aquest repositori documenta l'evolució d'una prova de concepte (PoC) per a una oficina virtual 2D. L'aplicació combina Vue 3 per a la interfície reactiva i Phaser 4 per al món, el moviment, les col·lisions i les interaccions.

El projecte es desenvolupa per fases. Cada branca conserva una versió funcional independent i mostra una capacitat afegida respecte a l'anterior:

| Branca | Fase | Resultat |
| --- | --- | --- |
| `PoC_Fase1` | Integració inicial | Connecta Vue i Phaser i permet modificar un avatar. |
| `PoC_Fase2` | Mapa Tiled | Carrega i mostra un mapa exportat des de Tiled. |
| `PoC_Fase3` | Moviment i interacció | Afegeix moviment, animacions, col·lisions i detecció de zones i monitors. |
| `PoC_Fase4` | Oficina interactiva | Afegeix continguts MP4 per sala, temporitzador, modal i bloqueig de controls. |
| `PoC_Fase5` | Multijugador i proximitat | Afegeix presència multiclient, radar i volum espacial per sala. |
| `main` | Versió final | Conté la implementació completa de la Fase 5. |

## Evolució del projecte

### Fase 1: Vue 3 + Phaser 4

**Objectiu:** comprovar que Vue i Phaser poden compartir estat sense acoblar tota l'aplicació al motor de joc.

- Vue mostra els controls i manté el nom, el color i l'estat de l'usuari.
- `PhaserCanvas.vue` crea i destrueix la instància de Phaser.
- `MainScene` dibuixa un avatar animat i sincronitza les dades rebudes des de Vue.
- L'escena pot canviar de color, actualitzar el nom i posar en pausa o reprendre la seva execució.
- No necessita backend ni recursos externs.

**Conceptes introduïts:** muntatge d'un joc Phaser dins d'un component Vue, comunicació mitjançant props i lifecycle hooks de Vue i configuració del bucle d'escena.

**Projecte:** `TutoPhaser1/poc-fase1-vue-phaser/`

### Fase 2: mapa Tiled

**Objectiu:** substituir l'escenari bàsic per un mapa dissenyat amb Tiled.

- Es carrega una exportació JSON del mapa.
- Les capes `Terra`, `Mobles` i `Parets` es creen amb rajoles independents.
- Les parets es marquen a Tiled amb la propietat `collides = true`.
- La capa d'objectes permet definir punts de `spawn`, zones i monitors.
- L'escena comunica els objectes trobats a Vue mitjançant l'esdeveniment `mapa-carregat`.

Tot i que la col·lisió ja està preparada a Tiled, aquesta fase encara no inclou moviment actiu de l'avatar.

**Conceptes introduïts:** tilesets, JSON exportat per Tiled, capes de rajoles, objectes personalitzats i emissió de dades entre Phaser i Vue.

**Projecte:** `TutoPhaser1/poc-fase2-tiled/`

### Fase 3: moviment i zones

**Objectiu:** convertir el mapa estàtic en una oficina navegable.

- En George es mou amb `WASD` o les fletxes.
- `Maj` permet córrer.
- S'utilitzen quatre direccions d'animació amb un spritesheet.
- El personatge col·lisiona amb les parets marcades a Tiled.
- Quan entra en una zona, l'escena informa Vue del nom de la sala.
- Vue calcula i mostra el temps acumulat dins de la sala.
- La proximitat a un objecte `monitor` s'informa dinàmicament.
- Vue permet canviar el nom, el color, l'estat i la pausa.

**Conceptes introduïts:** Arcade Physics, spritesheets i animacions, col·lisió per propietats de rajoles, detecció per coordenades i esdeveniments del bus de joc cap a Vue.

**Projecte:** `TutoPhaser1/poc-fase3-moviment-zones/`

### Fase 4: oficina virtual interactiva

**Objectiu:** integrar contingut audiovisual i controls d'interfície al voltant de les zones.

- Conserva el mapa, el moviment, les animacions i les col·lisions de la Fase 3.
- Cada sala pot tenir `streamUrl` i `titolMonitor` com a propietats personalitzades.
- Vue mostra una miniatura MP4 quan l'usuari entra en una sala amb contingut.
- Quan s'amplia el monitor, s'obre una finestra modal amb reproductor i controls.
- El modal bloqueja les entrades de moviment de Phaser i es pot tancar amb el botó o amb la tecla Escape.
- La càmera centra i amplia el mapa dins d'un canvas de 800 × 600 sense retallar el món.
- Els objectes de Tiled continuen enviant-se a Vue per construir l'inventari de zones i monitors.

**Conceptes introduïts:** sincronització bidireccional, modals accessibles, bloqueig de controls del joc, contingut multimèdia i separació entre la definició del mapa i la presentació Vue.

**Projecte:** `TutoPhaser1/poc-fase4-oficina-virtual/`

### Fase 5: multijugador i proximitat

**Objectiu:** afegir presència i proximitat entre diversos usuaris sense canviar les funcionalitats principals de l'oficina.

- Cada navegador crea un perfil independent amb nom i color.
- Un servidor relay Socket.IO retransmet posicions i perfils en memòria.
- Els avatars remots es representen al mapa amb interpolació i Tweens.
- Un radar circular mostra els companys que es troben a 130 px o menys.
- El volum del vídeo de cada sala varia segons la distància al centre i arriba a zero fora de la zona.
- El mateix vídeo continua reproduint-se quan es trasllada entre la miniatura i el modal.
- El relay no guarda dades i no gestiona WebRTC ni compartició d'àudio.

**Conceptes introduïts:** comunicació en temps real, sincronització d'avatars, radar de proximitat, volum espacial i separació entre joc Phaser i transport Socket.IO.

**Projecte:** `TutoPhaser1/poc-fase5-oficina-virtual/`

## Arquitectura comuna

```text
App.vue
  ├── Controls i estat reactiu
  ├── Indicadors de sala i monitor
  ├── Contingut MP4 i modal
  ├── Perfil, radar i volum espacial
  └── PhaserCanvas.vue
        ├── Instància de Phaser
        ├── Escena de Phaser
        ├── Mapa Tiled
        ├── Col·lisions i moviment
        ├── Avatars remots
        └── Esdeveniments cap a Vue

Socket.IO relay
  └── Retransmissió temporal de perfils i posicions
```

### Vue

Vue administra la interfície, els props reactius i el contingut fora del canvas. A les fases avançades rep esdeveniments des de Phaser i els converteix en estat visible.

### Phaser

Phaser administra:

- la precàrrega de JSON, tilesets i spritesheets;
- la creació de capes i objectes Tiled;
- la càmera i la física;
- la detecció de col·lisions;
- les animacions;
- el moviment;
- la detecció de zones i de proximitat.

### Comunicació

Les fases avançades emeten esdeveniments des de `game.events` i el component Vue els tradueix a esdeveniments de component:

| Esdeveniment | Procedència | Ús |
| --- | --- | --- |
| `mapa-carregat` | Escena | Llista els objectes rellevants trobats a Tiled. |
| `canvi-zona` | Escena | Canvia l'estat de la sala actual. |
| `a-prop-monitor` | Escena | Indica quin monitor està a prop o si no n'hi ha cap. |

Vue pot cridar mètodes exposats per `PhaserCanvas.vue`, com ara `bloquejarControls`, per impedir el moviment mentre una interfície modal està oberta.

## Tecnologies

- Vue 3.5
- Phaser 4.3
- Vite 8
- JavaScript ES Modules
- Tiled
- HTML5 Canvas i Phaser Arcade Physics
- Socket.IO

Les fases mantenen les mateixes dependències principals. La Fase 5 afegeix `socket.io-client` al frontend i `socket.io` al servidor relay.

## Requisits

- Node.js compatible amb Vite 8
- npm
- Navegador modern

## Executar una fase

Des de l'arrel:

```sh
git switch PoC_Fase1
cd TutoPhaser1/poc-fase1-vue-phaser
npm install
npm run dev
```

Rutes de les altres fases:

```text
PoC_Fase2  -> TutoPhaser1/poc-fase2-tiled
PoC_Fase3  -> TutoPhaser1/poc-fase3-moviment-zones
PoC_Fase4  -> TutoPhaser1/poc-fase4-oficina-virtual
PoC_Fase5  -> TutoPhaser1/poc-fase5-oficina-virtual
main       -> TutoPhaser1/poc-fase5-oficina-virtual
```

Per executar la Fase 5 cal iniciar el client i el relay:

```sh
cd TutoPhaser1/poc-fase5-oficina-virtual
npm install
npm run dev
```

En un altre terminal:

```sh
cd TutoPhaser1/poc-fase5-oficina-virtual/server
npm install
npm start
```

El relay escolta a `http://127.0.0.1:3000`. Obre dues pestanyes o finestres del client per provar la presència i el radar.

Per canviar de fase:

```sh
git switch PoC_Fase2
cd TutoPhaser1/poc-fase2-tiled
npm install
npm run dev
```

Cada projecte utilitza les mateixes ordres:

```sh
npm run dev
npm run build
npm run preview
```

## Crear o modificar el mapa

Les fases 2 a 4 utilitzen Tiled i exporten el mapa com a JSON.

1. Obre el fitxer `.tmx` corresponent des de Tiled.
2. Mantén les capes de rajoles `Terra`, `Mobles` i `Parets`.
3. Marca les parets que han de col·lisionar amb la propietat personalitzada `collides = true`.
4. Afegeix objectes a la capa `Objectes`.
5. Configura l'objecte amb la seva propietat personalitzada `tipo`.
6. Exporta o desa el mapa com a JSON al costat del fitxer original.

Tipus habituals:

| Valor de `tipo` | Ús |
| --- | --- |
| `spawn` | Punt inicial d'en George. |
| `zona` | Àrea que defineix una sala i el seu nom. |
| `monitor` | Punt que activa la detecció de proximitat. |

### Propietats multimèdia a la Fase 4

Les zones accepten aquestes propietats personalitzades:

| Propietat | Tipus | Exemple |
| --- | --- | --- |
| `tipo` | cadena | `zona` |
| `tipus` | cadena | `zona` |
| `nomSala` | cadena | `Sala de reunions` |
| `streamUrl` | cadena | `https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4` |
| `titolMonitor` | cadena | `Sala de reunions · Canal 01` |

La propietat `tipus` s'accepta com a nom alternatiu per compatibilitat. Per als objectes nous, convé mantenir el mateix criteri a tot el mapa.

> Després d'editar el `.tmx`, torna a exportar-lo com a `.json`. Phaser carrega el JSON i no llegirà directament el fitxer TMX.

## Contingut multimèdia

La Fase 4 utilitza MP4 públics mitjançant `<video src="...">`. Això permet reproduir una URL sense afegir una integració externa de streaming.

- La miniatura intenta reproduir-se automàticament.
- Els navegadors poden bloquejar l'àudio automàtic fins que l'usuari hi interaccioni.
- El modal inclou controls natius i permet aturar o continuar la reproducció.
- Quan se surt de la sala, el contingut associat deixa de mostrar-se.

Per a vídeo en temps real o WebRTC, el component hauria d'assignar `video.srcObject = remoteStream` en lloc d'utilitzar `src`. No s'ha de confondre una URL MP4 amb un `MediaStream` remot.

## Controls

| Entrada | Acció |
| --- | --- |
| `W`, `A`, `S`, `D` | Moviment |
| Fletxes | Moviment alternatiu |
| `Maj` | Córrer |
| `Escape` | Tancar el modal del monitor |
| Enter/Espai sobre la miniatura | Obrir el monitor ampliat |

## Diferències principals entre fases

| Aspecte | Fase 1 | Fase 2 | Fase 3 | Fase 4 | Fase 5 |
| --- | --- | --- | --- | --- | --- |
| Tecnologies | Vue + Phaser | Vue + Phaser + Tiled | Fase 2 + física | Fase 3 + interfície multimèdia | Fase 4 + Socket.IO |
| Avatar | Cercle animat | Cercle sobre el mapa | Spritesheet animat | Spritesheet animat | Spritesheet local i remot |
| Moviment | No | No | Sí | Sí | Sí |
| Col·lisions | No | Configurades al mapa | Activades | Activades | Activades |
| Zones | No | Definides i mostrades | Detectades | Detectades i integrades | Detectades i integrades |
| Monitors | No | Representats | Detecció de proximitat | Contingut MP4 i modal | Contingut MP4, modal i volum espacial |
| Presència remota | No | No | No | No | Sí |
| Comunicació | Props Vue → Phaser | Esdeveniments mapa → Vue | Esdeveniments bidireccionals | Esdeveniments + bloqueig de controls | Esdeveniments + Socket.IO |

## Estat actual

La branca `main` conté la Fase 5 completa a `TutoPhaser1/poc-fase5-oficina-virtual/`. Les fases anteriors romanen disponibles com a branques Git independents i formen un recorregut progressiu des de la integració bàsica fins a l'oficina virtual multijugador.
