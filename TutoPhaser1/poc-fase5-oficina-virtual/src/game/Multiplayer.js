const COLOR_PER_DEFECTE = 0x10b981

function colorSegur(color) {
  return typeof color === 'string' && /^#[\da-f]{6}$/i.test(color)
    ? Number.parseInt(color.slice(1), 16)
    : COLOR_PER_DEFECTE
}

export class Multiplayer {
  constructor(scene) {
    this.scene = scene
    this.direccions = scene.constructor.DIRECCIONS
    this.direccionsValides = new Set(Object.keys(this.direccions))
    this.jugadors = new Map()
    this.darreraPosicioLocal = null
    this.idsPropers = []
    this.volumActual = null
  }

  actualitzarJugadors(jugadors) {
    const registres = jugadors && typeof jugadors === 'object' ? jugadors : {}
    const presents = new Set(Object.keys(registres))

    this.jugadors.forEach((jugador, id) => {
      if (!presents.has(id)) this.eliminarJugador(id, jugador)
    })

    Object.entries(registres).forEach(([id, dada]) => {
      if (!dada || !Number.isFinite(dada.x) || !Number.isFinite(dada.y)) return

      let jugador = this.jugadors.get(id)
      if (!jugador) jugador = this.crearJugador(id, dada)
      this.actualitzarJugador(jugador, dada)
    })

    this.actualitzarRadar()
  }

  crearJugador(id, dada) {
    const contenidor = this.scene.add.container(dada.x, dada.y).setDepth(10)
    const avatar = this.scene.add.sprite(0, 0, 'george')
    const etiqueta = this.scene.add.text(0, -30, '', {
      fontSize: '13px',
      color: '#ffffff',
      align: 'center',
      backgroundColor: '#0f172acc',
      padding: { x: 4, y: 2 },
    }).setOrigin(0.5).setDepth(11)
    contenidor.add([avatar, etiqueta])

    const jugador = {
      id,
      contenidor,
      avatar,
      etiqueta,
      tween: null,
      targetX: dada.x,
      targetY: dada.y,
    }
    this.jugadors.set(id, jugador)
    this.actualitzarJugador(jugador, dada, true)
    return jugador
  }

  actualitzarJugador(jugador, dada, inicial = false) {
    const direccio = this.direccionsValides.has(dada.direccio) ? dada.direccio : 'avall'
    const nom = typeof dada.nom === 'string' && dada.nom.trim() ? dada.nom.trim() : 'George'

    jugador.etiqueta.setText(nom)
    jugador.avatar.setTint(colorSegur(dada.color))

    if (dada.movent) {
      jugador.avatar.anims.play(`george-${direccio}`, true)
    } else {
      jugador.avatar.anims.stop()
      jugador.avatar.setFrame(this.direccions[direccio].repos)
    }

    if (inicial) {
      jugador.contenidor.setPosition(dada.x, dada.y)
      return
    }

    if (jugador.targetX === dada.x && jugador.targetY === dada.y) return
    this.scene.tweens.killTweensOf(jugador.contenidor)
    jugador.tween = null
    jugador.targetX = dada.x
    jugador.targetY = dada.y
    if (jugador.contenidor.x === dada.x && jugador.contenidor.y === dada.y) return

    jugador.tween = this.scene.tweens.add({
      targets: jugador.contenidor,
      x: dada.x,
      y: dada.y,
      duration: 80,
      ease: 'Linear',
      onComplete: () => { jugador.tween = null },
    })
  }

  eliminarJugador(id, jugador) {
    this.scene.tweens.killTweensOf(jugador.contenidor)
    jugador.tween = null
    jugador.contenidor.destroy(true)
    this.jugadors.delete(id)
  }

  actualitzarPerfil(perfil = {}) {
    const nom = typeof perfil.nom === 'string' && perfil.nom.trim() ? perfil.nom.trim() : 'George'
    this.scene.etiqueta?.setText(nom)
    this.scene.avatar?.setTint(colorSegur(perfil.color))
  }

  actualitzarLocal() {
    const { avatar, ultimaDireccio } = this.scene
    if (!avatar) return

    const moviment = Math.abs(avatar.body.velocity.x) > 0 || Math.abs(avatar.body.velocity.y) > 0
    const posicio = {
      x: avatar.x,
      y: avatar.y,
      direccio: ultimaDireccio,
      movent: moviment,
    }
    const anterior = this.darreraPosicioLocal
    if (
      !anterior ||
      Math.abs(posicio.x - anterior.x) > 0.001 ||
      Math.abs(posicio.y - anterior.y) > 0.001 ||
      posicio.direccio !== anterior.direccio ||
      posicio.movent !== anterior.movent
    ) {
      this.darreraPosicioLocal = posicio
      this.scene.game.events.emit('jugador-mogut-local', posicio)
    }

    this.actualitzarRadar()
    this.actualitzarVolumSala()
  }

  actualitzarRadar() {
    const avatar = this.scene.avatar
    if (!avatar) return

    const propers = []
    this.jugadors.forEach((jugador, id) => {
      if (Math.hypot(jugador.contenidor.x - avatar.x, jugador.contenidor.y - avatar.y) <= 130) {
        propers.push(id)
      }
    })
    propers.sort()

    if (propers.length === this.idsPropers.length && propers.every((id, index) => id === this.idsPropers[index])) {
      return
    }

    this.idsPropers = propers
    this.scene.game.events.emit('proximitat-canviada', [...propers])
  }

  actualitzarVolumSala() {
    const { avatar, zonaActual } = this.scene
    let volum = 0

    if (avatar && zonaActual && zonaActual.width > 0 && zonaActual.height > 0) {
      const peuX = avatar.x
      const peuY = avatar.y + 14
      const centreX = zonaActual.x + zonaActual.width / 2
      const centreY = zonaActual.y + zonaActual.height / 2
      const radi = Math.min(zonaActual.width, zonaActual.height) / 2
      const factor = Math.min(1, Math.max(0, 1 - Math.hypot(peuX - centreX, peuY - centreY) / radi))
      volum = Math.round(factor * 100)
    }

    if (volum === this.volumActual) return
    this.volumActual = volum
    this.scene.game.events.emit('volum-sala', volum)
  }

  destruir() {
    this.jugadors.forEach((jugador) => {
      this.scene.tweens.killTweensOf(jugador.contenidor)
      jugador.contenidor.destroy(true)
    })
    this.jugadors.clear()
  }
}
