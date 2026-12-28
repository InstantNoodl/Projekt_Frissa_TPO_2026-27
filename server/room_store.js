import crypto from "node:crypto"
import { Game } from "shared"

export class Player {
    #id
    #ws
    #disconnectedAt = null
    #roomId = null

    constructor(id, ws) {
        this.#id = id
        this.#ws = ws
    }

    get id() {
        return this.#id
    }

    get ws() {
        return this.#ws
    }

    get disconnectedAt() {
        return this.#disconnectedAt
    }

    get roomId() {
        return this.#roomId
    }

    set roomId(roomId) {
        this.#roomId = roomId
    }

    disconnect() {
        this.#disconnectedAt = Date.now()
    }

    reconnect(ws) {
        this.#disconnectedAt = null
        this.#ws = ws
    }
}

export class Room {
    #id
    #game
    #white = null
    #black = null
    #createdAt
    #state

    constructor(id) {
        this.#id = id
        this.#game = new Game()
        this.#createdAt = Date.now()
        this.#state = "waiting"
    }

    get id() {
        return this.#id
    }

    get game() {
        return this.#game
    }

    get white() {
        return this.#white
    }

    set white(player) {
        this.#white = player
    }

    get black() {
        return this.#black
    }

    set black(player) {
        this.#black = player
    }

    get createdAt() {
        return this.#createdAt
    }

    get state() {
        return this.#state
    }

    set state(state) {
        this.#state = state
    }

    isEmpty() {
        return !this.#white && !this.#black
    }

    isFull() {
        return this.#white && this.#black
    }

    color(playerId) {
        if (playerId === this.#white?.id)
            return "white"

        if (playerId === this.#black?.id)
            return "black"

        return null
    }

    players() {
        return [this.#white, this.#black]
    }
}

export class RoomStore {
    static #rooms = new Map()

    static getRoom(roomId) {
        return this.#rooms.get(roomId) ?? null
    }

    static createRoom() {
        let roomId = crypto.randomBytes(3).toString("hex")

        while (this.#rooms.has(roomId))
            roomId = crypto.randomBytes(3).toString("hex")

        this.#rooms.set(roomId, new Room(roomId))

        return roomId
    }

    static joinRoom(roomId, player) {
        if (player.roomId !== roomId)
            this.leaveRoom(player)
        else
            return "success"

        const room = this.getRoom(roomId)

        if (!room)
            return "notfound"

        if (room.isFull())
            return "full"

        if (room.isEmpty()) {
            room[["white", "black"][crypto.randomInt(2)]] = player
        } else {
            !room.white
                ? room.white = player
                : room.black = player
        }

        player.roomId = roomId

        if (room.isFull())
            room.state = "ready"

        return "success"
    }

    static leaveRoom(player) {
        const room = this.getRoom(player.roomId)

        if (!room)
            return false

        if (room.isEmpty())
            return false

        const color = room.color(player.id)

        if (!color)
            return false

        player.roomId = null
        room[color] = null

        return true
    }

    static clearUnused() {
        let c = 0

        this.#rooms.forEach((room, roomId) => {
            if (!room.isEmpty())
                return

            if (Date.now() - room.createdAt < 5000)
                return

            this.#rooms.delete(roomId)
            c++
        })

        if (c > 0)
            console.log(`[${new Date(Date.now()).toLocaleString()}] Cleared ${c} rooms`)
    }
}