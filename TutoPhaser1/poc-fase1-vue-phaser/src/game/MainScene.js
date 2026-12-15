import Phaser from 'phaser'

export class MainScene extends Phaser.Scene {
  constructor() {
    super('MainScene')
  }

  create() {
    this.avatar = this.add.circle(320, 200, 24, 0x10b981)
    this.etiqueta = this.add
      .text(320, 162, 'Anna', {
        fontSize: '18px',
        fontFamily: 'sans-serif',
        color: '#ffffff',
      })
      .setOrigin(0.5)
    this.textEstat = this.add
      .text(320, 238, 'Disponible', {
        fontSize: '14px',
        fontFamily: 'sans-serif',
        color: '#cbd5e1',
      })
      .setOrigin(0.5)
  }

  update(time) {
    this.avatar.y = 200 + Math.sin(time * 0.004) * 8
    this.etiqueta.setPosition(this.avatar.x, this.avatar.y - 38)
    this.textEstat.setPosition(this.avatar.x, this.avatar.y + 38)
  }

  actualitzarNom(nouNom) {
    this.etiqueta?.setText(nouNom || 'Anònim')
  }

  canviarColor(hexColor) {
    const colorNumeric =
      typeof hexColor === 'string'
        ? Number.parseInt(hexColor.replace('#', ''), 16)
        : hexColor

    if (typeof colorNumeric === 'number' && Number.isFinite(colorNumeric)) {
      this.avatar?.setFillStyle(colorNumeric)
    }
  }

  actualitzarEstat(nouEstat) {
    this.textEstat?.setText(nouEstat || 'Disponible')
  }
}
