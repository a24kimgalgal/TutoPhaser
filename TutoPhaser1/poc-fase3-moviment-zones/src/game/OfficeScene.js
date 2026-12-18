import Phaser from 'phaser'

const DIRECCIONES = {
  abajo: { frames: [0, 4, 8, 12], reposo: 0 },
  izquierda: { frames: [1, 5, 9, 13], reposo: 1 },
  arriba: { frames: [2, 6, 10, 14], reposo: 2 },
  derecha: { frames: [3, 7, 11, 15], reposo: 3 },
}

export class OfficeScene extends Phaser.Scene {
  constructor() {
    super('OfficeScene')
    this.ultimaDireccion = 'abajo'
    this.zonaActual = undefined
    this.monitorActual = undefined
  }

  preload() {
    this.load.image('tiles_oficina', '/assets/tileset.png')
    this.load.tilemapTiledJSON('mapa_oficina', '/assets/mapa.json')
    this.load.spritesheet('george', '/assets/george.png', {
      frameWidth: 48,
      frameHeight: 48,
    })
  }

  create() {
    const map = this.make.tilemap({ key: 'mapa_oficina' })
    const tileset = map.addTilesetImage('tileset_tiled', 'tiles_oficina')

    if (!tileset) {
      console.error('Error: revisa el nombre tileset_tiled y su imagen en Tiled')
      return
    }

    map.createLayer('Terra', tileset, 0, 0)
    map.createLayer('Mobles', tileset, 0, 0)
    this.capaParets = map.createLayer('Parets', tileset, 0, 0)
    this.capaParets?.setCollisionByProperty({ collides: true })
    this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels)

    const capaObjectes = map.getObjectLayer('Objectes')
    const elementsDetectats = []
    this.zones = []
    this.monitors = []

    capaObjectes?.objects.forEach((obj) => {
      const props = this.obtenirPropietats(obj)
      const cx = obj.x + (obj.width || 0) / 2
      const cy = obj.y + (obj.height || 0) / 2

      if (props.tipo === 'spawn') {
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

      if (props.tipo === 'zona') {
        const zona = {
          x: obj.x,
          y: obj.y,
          width: obj.width,
          height: obj.height,
          nom: props.nomSala || 'Zona',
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

      if (props.tipo === 'monitor') {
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
    this.game.events.emit('mapa-carregat', elementsDetectats)
  }

  crearAnimacions() {
    Object.entries(DIRECCIONES).forEach(([direccion, { frames }]) => {
      this.anims.create({
        key: `george-${direccion}`,
        frames: this.anims.generateFrameNumbers('george', { frames }),
        frameRate: 8,
        repeat: -1,
      })
    })
  }

  update() {
    if (!this.avatar?.body) {
      return
    }

    const movimientoX =
      Number(this.teclat.D.isDown || this.fletxes.right.isDown) -
      Number(this.teclat.A.isDown || this.fletxes.left.isDown)
    const movimientoY =
      Number(this.teclat.S.isDown || this.fletxes.down.isDown) -
      Number(this.teclat.W.isDown || this.fletxes.up.isDown)
    const magnitud = Math.hypot(movimientoX, movimientoY) || 1
    const sprint = this.teclaSprint.isDown

    this.avatar.body.setVelocity(
      (movimientoX / magnitud) * (sprint ? 260 : 160),
      (movimientoY / magnitud) * (sprint ? 260 : 160),
    )

    if (movimientoX || movimientoY) {
      this.ultimaDireccion = this.obtenerDireccion(movimientoX, movimientoY)
      this.avatar.anims.timeScale = sprint ? 1.6 : 1
      this.avatar.anims.play(`george-${this.ultimaDireccion}`, true)
    } else {
      this.avatar.anims.stop()
      this.avatar.setFrame(DIRECCIONES[this.ultimaDireccion].reposo)
    }

    this.etiqueta?.setPosition(this.avatar.x, this.avatar.y - 30)
    this.textEstat?.setPosition(this.avatar.x, this.avatar.y + 30)
    this.actualitzarZona()
    this.actualitzarMonitorProper()
  }

  obtenerDireccion(x, y) {
    if (Math.abs(x) > Math.abs(y)) {
      return x < 0 ? 'izquierda' : 'derecha'
    }
    return y < 0 ? 'arriba' : 'abajo'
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
    const nomZona = zona?.nom || null

    if (nomZona !== this.zonaActual) {
      this.zonaActual = nomZona
      this.game.events.emit('canvi-zona', nomZona)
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

  actualitzarNom(nom) {
    this.etiqueta?.setText(nom.trim() || 'George')
  }

  canviarColor(color) {
    if (!/^#[\da-f]{6}$/i.test(color)) return

    this.avatar?.setTint(Number.parseInt(color.slice(1), 16))
  }

  actualitzarEstat(estat) {
    this.textEstat?.setText(estat || 'Disponible')
  }

  obtenirPropietats(obj) {
    return (obj.properties || []).reduce((props, property) => {
      props[property.name] = property.value
      return props
    }, {})
  }
}
