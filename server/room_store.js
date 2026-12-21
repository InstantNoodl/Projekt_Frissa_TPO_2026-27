const crypto = require("node:crypto")
const { Game } = require("shared")

class RoomStore {
    static #rooms = new Map()

    static createRoom() {
        let roomId = crypto.randomBytes(3).toString("hex")

        while (this.#rooms.has(roomId))
            roomId = crypto.randomUUID()

        this.#rooms.set(roomId, { players: [], game: new Game() })

        return roomId
    }

    static joinRoom(roomId, playerId) {
        if (this.isPlayerInRoom(roomId, playerId))
            return "success"

        const room = this.#rooms.get(roomId)

        if (room === undefined)
            return "notfound"

        if (room.players.length === 2)
            return "full"

        room.players.push(playerId)
        console.log(room)

        return "success"
    }

    static leaveRoom(roomId, playerId) {
        if (!this.isPlayerInRoom(roomId, playerId))
            return false

        const room = this.#rooms.get(roomId)

        if (room.players.length > 0)
            room.players.splice(room.players.indexOf(playerId), 1)

        if (room.players.length === 0)
            this.#rooms.delete(roomId)

        return true
    }

    static isPlayerInRoom(roomId, playerId) {
        if (!this.#rooms.has(roomId))
            return false

        return this.#rooms.get(roomId).players.includes(playerId)
    }

    static getGame(roomId) {
        return this.#rooms.get(roomId)?.game
    }
}

module.exports = RoomStore