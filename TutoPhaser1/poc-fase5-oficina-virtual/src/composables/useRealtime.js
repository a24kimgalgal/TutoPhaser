import { onUnmounted, ref } from 'vue'
import { io } from 'socket.io-client'

const MOVEMENT_INTERVAL = 80

export function useRealtime() {
  const estatXarxa = ref('desconnectat')
  const usuarisRemots = ref({})

  let socket = null
  let currentProfile = null
  let currentPosition = null
  let pendingPosition = null
  let movementTimer = null
  let lastMovementAt = 0

  function clearMovementTimer() {
    if (movementTimer !== null) {
      clearTimeout(movementTimer)
      movementTimer = null
    }
  }

  function withoutOwnUser(users) {
    if (!users || typeof users !== 'object') return {}

    return Object.fromEntries(
      Object.entries(users)
        .filter(([id]) => id !== socket?.id)
        .map(([id, user]) => [id, normalizeUser(id, user)])
    )
  }

  function normalizeUser(id, user) {
    if (!user || typeof user !== 'object') return user

    return {
      ...user,
      id,
      direccio: user.direccio || user.direccion
    }
  }

  function normalizePosition(position) {
    return {
      x: position.x,
      y: position.y,
      direccion: position.direccion || position.direccio,
      movent: position.movent
    }
  }

  function emitEntry() {
    if (!socket?.connected || !currentProfile || !currentPosition) return

    socket.emit('entrar', {
      ...currentProfile,
      ...normalizePosition(currentPosition)
    })
  }

  function emitPendingMovement() {
    clearMovementTimer()
    if (!socket?.connected || !pendingPosition) return

    const position = pendingPosition
    pendingPosition = null
    lastMovementAt = Date.now()
    socket.emit('moure-jugador', position)
  }

  function scheduleMovement() {
    if (!socket?.connected || !pendingPosition || movementTimer !== null) return

    const elapsed = Date.now() - lastMovementAt
    const delay = Math.max(0, MOVEMENT_INTERVAL - elapsed)
    if (delay === 0) {
      emitPendingMovement()
      return
    }

    movementTimer = setTimeout(emitPendingMovement, delay)
  }

  function removeSocketListeners() {
    if (!socket) return

    socket.off('connect')
    socket.off('disconnect')
    socket.off('connect_error')
    socket.off('estat-inicial')
    socket.off('jugador-actualitzat')
    socket.off('jugador-desconnectat')
  }

  function attachSocketListeners() {
    socket.on('connect', () => {
      estatXarxa.value = 'connectat'
      usuarisRemots.value = withoutOwnUser(usuarisRemots.value)
      emitEntry()
    })

    socket.on('disconnect', () => {
      clearMovementTimer()
      pendingPosition = null
      estatXarxa.value = 'desconnectat'
    })

    socket.on('connect_error', () => {
      estatXarxa.value = 'error'
    })

    socket.on('estat-inicial', (users) => {
      usuarisRemots.value = withoutOwnUser(users)
    })

    socket.on('jugador-actualitzat', (user) => {
      if (!user || typeof user.id !== 'string' || user.id === socket.id) return

      usuarisRemots.value = {
        ...usuarisRemots.value,
        [user.id]: normalizeUser(user.id, user)
      }
    })

    socket.on('jugador-desconnectat', (id) => {
      if (typeof id !== 'string' || !Object.hasOwn(usuarisRemots.value, id)) return

      const users = { ...usuarisRemots.value }
      delete users[id]
      usuarisRemots.value = users
    })
  }

  function connect(profile, position) {
    currentProfile = { ...profile }
    currentPosition = { ...position }

    if (socket) {
      if (socket.connected) {
        emitEntry()
      } else {
        estatXarxa.value = 'connectant'
        socket.connect()
      }
      return
    }

    const url = import.meta.env.VITE_REALTIME_URL || 'http://127.0.0.1:3000'
    socket = io(url, { autoConnect: false })
    attachSocketListeners()
    estatXarxa.value = 'connectant'
    socket.connect()
  }

  function sendMovement(position) {
    currentPosition = { ...position }
    pendingPosition = normalizePosition(position)
    scheduleMovement()
  }

  function sendProfile(profile) {
    currentProfile = {
      ...currentProfile,
      ...profile
    }
    if (socket?.connected) socket.emit('actualitzar-perfil', currentProfile)
  }

  function disconnect() {
    clearMovementTimer()
    pendingPosition = null

    if (socket) {
      removeSocketListeners()
      socket.disconnect()
      socket = null
    }

    usuarisRemots.value = {}
    estatXarxa.value = 'desconnectat'
  }

  onUnmounted(disconnect)

  return {
    estatXarxa,
    usuarisRemots,
    connect,
    sendMovement,
    sendProfile,
    disconnect,
    connectar: connect,
    enviarMoviment: sendMovement,
    enviarPerfil: sendProfile,
    desconnectar: disconnect
  }
}
