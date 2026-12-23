import Phaser from 'phaser'
import { Multiplayer } from './Multiplayer.js'

export const DIRECCIONS = {
  avall: { frames: [0, 4, 8, 12], repos: 0 },
  esquerra: { frames: [1, 5, 9, 13], repos: 1 },
  amunt: { frames: [2, 6, 10, 14], repos: 2 },
  dreta: { frames: [3, 7, 11, 15], repos: 3 },
}

export class OfficeScene extends Phaser.Scene {
  constructor() {
    super('OfficeScene')
    this.ultimaDireccio = 'avall'
    this.zonaActual = undefined
    this.monitorActual = undefined
    this.controlsBloquejats = false
  }

  preload() {
    this.load.image('tiles_oficina', '/assets/tilesets/pixel_office.png')
    this.load.tilemapTiledJSON('mapa_oficina', '/assets/maps/oficina.json')
    this.load.spritesheet('george', '/assets/sprites/george.png', {
      frameWidth: 48,
      frameHeight: 48,
    })
  }

  create() {
    const map = this.make.tilemap({ key: 'mapa_oficina' })
    const tileset = map.addTilesetImage('pixel_office', 'tiles_oficina')

    if (!tileset) {
      console.error('Error: comprova el nom pixel_office i la imatge a Tiled')
      return
    }

    map.createLayer('Terra', tileset, 0, 0)
    map.createLayer('Mobles', tileset, 0, 0)
    this.capaParets = map.createLayer('Parets', tileset, 0, 0)
    this.cameras.main
      .setZoom(1.25)
      .centerOn(map.widthInPixels / 2, map.heightInPixels / 2)
    this.capaParets?.setCollisionByProperty({ collides: true })
    this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels)

    const capaObjectes = map.getObjectLayer('Objectes')
    const elementsDetectats = []
    this.zones = []
    this.monitors = []

    capaObjectes?.objects.forEach((obj) => {
      const props = this.obtenirPropietats(obj)
      const tipus = props.tipus ?? props.tipo
      const cx = obj.x + (obj.width || 0) / 2
      const cy = obj.y + (obj.height || 0) / 2

      if (tipus === 'spawn') {
        this.avatar = this.physics.add.sprite(cx, cy, 'george')
        this.avatar.setDepth(10)
        this.avatar.body
          .setSize(16, 12)
          .setOffset(16, 32)
          .setCollideWorldBounds(true)
        this.physics.add.collider(this.avatar, this.capaParets)

        this.etiqueta = this.add.text(cx, cy - 30, 'George', {
          fontSize: '13px',
          color: '#ffffff',
          align: 'center',
          backgroundColor: '#0f172acc',
          padding: { x: 4, y: 2 },
        }).setOrigin(0.5).setDepth(11)
        this.textEstat = this.add.text(cx, cy + 30, 'Disponible', {
          fontSize: '11px',
          color: '#cbd5e1',
          align: 'center',
          backgroundColor: '#0f172acc',
          padding: { x: 4, y: 2 },
        }).setOrigin(0.5).setDepth(11)
      }

      if (tipus === 'zona') {
        const zona = {
          x: obj.x,
          y: obj.y,
          width: obj.width,
          height: obj.height,
          nom: props.nomSala || 'Zona',
          streamUrl: props.streamUrl || null,
          titolMonitor: props.titolMonitor || props.nomSala || 'Monitor de la sala',
        }
        this.zones.push(zona)
        this.add
          .rectangle(cx, cy, obj.width, obj.height, 0x10b981, 0.22)
          .setStrokeStyle(2, 0x10b981)
        this.add
          .text(cx, cy, zona.nom, {
            fontSize: '13px',
            color: '#a7f3d0',
            align: 'center',
            wordWrap: { width: Math.max(obj.width - 12, 80) },
          })
          .setOrigin(0.5)

        elementsDetectats.push({
          tipus: 'Zona',
          nom: props.nomSala || 'Zona',
          aforament: props.aforament || 0,
        })
      }

      if (tipus === 'monitor') {
        const monitor = {
          x: obj.x,
          y: obj.y,
          width: obj.width,
          height: obj.height,
          titol: props.titol || 'Monitor',
        }
        this.monitors.push(monitor)
        this.add
          .rectangle(cx, cy, obj.width, obj.height, 0x0f172a, 0.95)
          .setStrokeStyle(2, 0x38bdf8)
        this.add.text(cx, cy, monitor.titol, {
          fontSize: '11px',
          color: '#bae6fd',
          align: 'center',
          wordWrap: { width: Math.max(obj.width - 8, 60) },
        })
          .setOrigin(0.5)

        elementsDetectats.push({
          tipus: 'Monitor',
          nom: monitor.titol,
        })
      }
    })

    this.crearAnimacions()
    this.teclat = this.input.keyboard.addKeys('W,A,S,D')
    this.fletxes = this.input.keyboard.createCursorKeys()
    this.teclaSprint = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT)

    this.multiplayer = new Multiplayer(this)
    this.handleXarxaJugadors = (jugadors) => this.multiplayer?.actualitzarJugadors(jugadors)
    this.handlePerfilLocal = (perfil) => this.multiplayer?.actualitzarPerfil(perfil)
    this.game.events.on('xarxa:jugadors', this.handleXarxaJugadors)
    this.game.events.on('perfil:local', this.handlePerfilLocal)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.netjar, this)

    this.game.events.emit('mapa-carregat', elementsDetectats)
    if (this.avatar) {
      this.game.events.emit('preparat', {
        x: this.avatar.x,
        y: this.avatar.y,
        direccio: this.ultimaDireccio,
        movent: false,
      })
    }
  }

  netjar() {
    this.game.events.off('xarxa:jugadors', this.handleXarxaJugadors)
    this.game.events.off('perfil:local', this.handlePerfilLocal)
    this.multiplayer?.destruir()
    this.multiplayer = null
  }

  crearAnimacions() {
    Object.entries(DIRECCIONS).forEach(([direccio, { frames }]) => {
      this.anims.create({
        key: `george-${direccio}`,
        frames: this.anims.generateFrameNumbers('george', { frames }),
        frameRate: 8,
        repeat: -1,
      })
    })
  }

  update() {
    if (!this.avatar?.body) return

    const activeElement = document.activeElement
    const focusEnCamp = activeElement?.matches?.(
      'input, select, textarea, [contenteditable="true"], [role="dialog"]',
    ) || activeElement?.closest?.('[role="dialog"]')
    const controlsAturats = this.controlsBloquejats || Boolean(focusEnCamp)
    const movimentX = controlsAturats ? 0 :
      Number(this.teclat.D.isDown || this.fletxes.right.isDown) -
      Number(this.teclat.A.isDown || this.fletxes.left.isDown)
    const movimentY = controlsAturats ? 0 :
      Number(this.teclat.S.isDown || this.fletxes.down.isDown) -
      Number(this.teclat.W.isDown || this.fletxes.up.isDown)
    const magnitud = Math.hypot(movimentX, movimentY) || 1
    const cursa = !controlsAturats && this.teclaSprint.isDown

    this.avatar.body.setVelocity(
      (movimentX / magnitud) * (cursa ? 260 : 160),
      (movimentY / magnitud) * (cursa ? 260 : 160),
    )

    if (movimentX || movimentY) {
      this.ultimaDireccio = this.obtenirDireccio(movimentX, movimentY)
      this.avatar.anims.timeScale = cursa ? 1.6 : 1
      this.avatar.anims.play(`george-${this.ultimaDireccio}`, true)
    } else {
      this.avatar.anims.stop()
      this.avatar.setFrame(DIRECCIONS[this.ultimaDireccio].repos)
    }

    this.etiqueta?.setPosition(this.avatar.x, this.avatar.y - 30)
    this.textEstat?.setPosition(this.avatar.x, this.avatar.y + 30)
    this.actualitzarZona()
    this.actualitzarMonitorProper()
    this.multiplayer?.actualitzarLocal()
  }

  obtenirDireccio(x, y) {
    if (Math.abs(x) > Math.abs(y)) return x < 0 ? 'esquerra' : 'dreta'
    return y < 0 ? 'amunt' : 'avall'
  }

  actualitzarZona() {
    const x = this.avatar.x
    const y = this.avatar.y + 14
    const zona = this.zones.find((item) =>
      x >= item.x &&
      x <= item.x + item.width &&
      y >= item.y &&
      y <= item.y + item.height,
    )
    const dadaZona = zona
      ? {
          nom: zona.nom,
          nomSala: zona.nom,
          streamUrl: zona.streamUrl,
          titolMonitor: zona.titolMonitor,
        }
      : null

    if (zona !== this.zonaActual) {
      this.zonaActual = zona
      this.game.events.emit('canvi-zona', dadaZona)
    }
  }

  actualitzarMonitorProper() {
    const x = this.avatar.x
    const y = this.avatar.y + 14
    const monitor = this.monitors.find((item) => {
      const puntX = Phaser.Math.Clamp(x, item.x, item.x + item.width)
      const puntY = Phaser.Math.Clamp(y, item.y, item.y + item.height)
      return Phaser.Math.Distance.Between(x, y, puntX, puntY) < 40
    })
    const titol = monitor?.titol || null

    if (titol !== this.monitorActual) {
      this.monitorActual = titol
      this.game.events.emit('a-prop-monitor', titol)
    }
  }

  actualitzarEstat(estat) {
    this.textEstat?.setText(estat || 'Disponible')
  }

  bloquejarControls(bloquejat) {
    this.controlsBloquejats = Boolean(bloquejat)
    if (this.input.keyboard) {
      this.input.keyboard.resetKeys()
      this.input.keyboard.enabled = !this.controlsBloquejats
    }
    this.avatar?.body?.setVelocity(0, 0)
  }

  obtenirPropietats(obj) {
    return (obj.properties || []).reduce((props, property) => {
      props[property.name] = property.value
      return props
    }, {})
  }
}

OfficeScene.DIRECCIONS = DIRECCIONS
