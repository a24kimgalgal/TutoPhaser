import { createServer } from 'node:http'
import { Server } from 'socket.io'

const HOST = '127.0.0.1'
const PORT = 3000
const DIRECTIONS = new Set(['avall', 'amunt', 'dreta', 'esquerra'])
const DEFAULT_NAME = 'Convidat'
const DEFAULT_COLOR = '#10b981'
const users = new Map()

const httpServer = createServer()
const io = new Server(httpServer, {
  cors: {
    origin: (origin, callback) => {
      if (!origin || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
        callback(null, true)
        return
      }

      callback(new Error('Origen no permès'))
    }
  }
})

function sanitizeName(name) {
  if (typeof name !== 'string') return DEFAULT_NAME

  const trimmedName = name.trim().slice(0, 24)
  return trimmedName || DEFAULT_NAME
}

function sanitizeColor(color) {
  return typeof color === 'string' && /^#[0-9a-fA-F]{6}$/.test(color)
    ? color
    : DEFAULT_COLOR
}

function isFiniteCoordinate(value) {
  return typeof value === 'number' && Number.isFinite(value)
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

function sanitizeDirection(direction) {
  return DIRECTIONS.has(direction) ? direction : 'avall'
}

function sanitizeMoving(movent) {
  return typeof movent === 'boolean' ? movent : false
}

function publicUser(id, user) {
  return { id, ...user }
}

io.on('connection', (socket) => {
  socket.on('entrar', (payload) => {
    if (!payload || !isFiniteCoordinate(payload.x) || !isFiniteCoordinate(payload.y)) return

    users.set(socket.id, {
      nom: sanitizeName(payload.nom),
      color: sanitizeColor(payload.color),
      x: clamp(payload.x, 0, 800),
      y: clamp(payload.y, 0, 576),
      direccion: sanitizeDirection(payload.direccion),
      movent: sanitizeMoving(payload.movent)
    })

    const peers = {}
    for (const [id, user] of users) {
      if (id !== socket.id) peers[id] = publicUser(id, user)
    }

    socket.emit('estat-inicial', peers)
    socket.broadcast.emit('jugador-actualitzat', publicUser(socket.id, users.get(socket.id)))
  })

  socket.on('moure-jugador', (payload) => {
    const user = users.get(socket.id)
    if (!user || !payload || !isFiniteCoordinate(payload.x) || !isFiniteCoordinate(payload.y)) return

    user.x = clamp(payload.x, 0, 800)
    user.y = clamp(payload.y, 0, 576)
    if (DIRECTIONS.has(payload.direccion)) user.direccion = payload.direccion
    if (typeof payload.movent === 'boolean') user.movent = payload.movent

    socket.broadcast.emit('jugador-actualitzat', publicUser(socket.id, user))
  })

  socket.on('actualitzar-perfil', (payload) => {
    const user = users.get(socket.id)
    if (!user || !payload || typeof payload !== 'object') return

    user.nom = sanitizeName(payload.nom)
    user.color = sanitizeColor(payload.color)
    socket.broadcast.emit('jugador-actualitzat', publicUser(socket.id, user))
  })

  socket.on('disconnect', () => {
    if (!users.delete(socket.id)) return
    socket.broadcast.emit('jugador-desconnectat', socket.id)
  })
})

httpServer.listen(PORT, HOST, () => {
  console.log(`Relay Socket.IO escoltant a http://${HOST}:${PORT}`)
})
