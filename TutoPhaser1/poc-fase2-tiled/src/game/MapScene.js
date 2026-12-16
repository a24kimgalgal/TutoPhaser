import Phaser from 'phaser'

export class MapScene extends Phaser.Scene {
  constructor() {
    super('MapScene')
  }

  preload() {
    this.load.image('tiles_oficina', '/assets/tileset.png')
    this.load.tilemapTiledJSON('mapa_oficina', '/assets/mapa.json')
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
    const capaParets = map.createLayer('Parets', tileset, 0, 0)
    capaParets?.setCollisionByProperty({ collides: true })

    const capaObjectes = map.getObjectLayer('Objectes')
    const elementsDetectats = []

    capaObjectes?.objects.forEach((obj) => {
      const props = this.obtenirPropietats(obj)
      const cx = obj.x + (obj.width || 0) / 2
      const cy = obj.y + (obj.height || 0) / 2

      if (props.tipo === 'spawn') {
        this.avatar = this.add.circle(cx, cy, 14, 0x10b981).setStrokeStyle(2, 0xffffff)
        this.avatar.setDepth(10)
      }

      if (props.tipo === 'zona') {
        this.add
          .rectangle(cx, cy, obj.width, obj.height, 0x10b981, 0.22)
          .setStrokeStyle(2, 0x10b981)
        this.add
          .text(cx, cy, props.nomSala || 'Zona', {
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
        this.add
          .rectangle(cx, cy, obj.width, obj.height, 0x0f172a, 0.95)
          .setStrokeStyle(2, 0x38bdf8)
        this.add
          .text(cx, cy, props.titol || 'Monitor', {
            fontSize: '11px',
            color: '#bae6fd',
            align: 'center',
            wordWrap: { width: Math.max(obj.width - 8, 60) },
          })
          .setOrigin(0.5)

        elementsDetectats.push({
          tipus: 'Monitor',
          nom: props.titol || 'Monitor',
        })
      }
    })

    this.game.events.emit('mapa-carregat', elementsDetectats)
  }

  obtenirPropietats(obj) {
    return (obj.properties || []).reduce((props, property) => {
      props[property.name] = property.value
      return props
    }, {})
  }
}
