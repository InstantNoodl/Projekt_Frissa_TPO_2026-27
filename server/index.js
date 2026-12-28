import { WebSocketServer } from "ws"
import { Player, RoomStore } from "./room_store.js"

setInterval(() => {
    RoomStore.clearUnused()
}, 60 * 1000);

const wss = new WebSocketServer({
	host: "127.0.0.1",
	port: process.env.PORT || 5000
})

wss.on("connection", (ws) => {
	let player = new Player(null, ws)

	ws._send = (data) => ws.send(JSON.stringify(data))
    const send = ws._send

    const broadcast = (data) =>
        RoomStore.getRoom(player.roomId)
            .players()
            .forEach(p => p.ws._send(data))

    const actions = {
        init: (data) => {
            var room = RoomStore.getRoom(data.roomId)

            if (room) {
                const _player = room.color(data.playerId)

                if (_player) {
                    player = room[_player]
                    player.reconnect(ws)
                }
            } else
                player = new Player(crypto.randomUUID(), ws)

            send({
                action: "init",
                playerId: player.id,
                roomId: player.roomId ?? undefined
            })
        },

        create: () => {
            send({
                action: "create",
                roomId: RoomStore.createRoom(),
                ok: true
            })
        },

        join: (data) => {
            if (data.roomId == undefined)
                return send({
                    action: "join",
                    ok: false,
                    error: "Missing roomId"
                })

            const status = RoomStore.joinRoom(data.roomId, player)

            if (status === "notfound")
                return send({
                    action: "join",
                    ok: false,
                    error: "Room with provided ID does not exist"
                })

            if (status === "full")
                return send({
                    action: "join",
                    ok: false,
                    error: "Room is already full"
                })

            const room = RoomStore.getRoom(data.roomId)
            player.roomId = room.id

            send({
                action: "join",
                rejoin: room.state === "ongoing",
                game: room.game,
                color: room.color(player.id),
                ok: true
            })

            if (room.isFull()) {
                if (room.state === "waiting")
                    room.state === "ready"

                if (room.state === "ready") {
                    broadcast({
                        action: "start"
                    })
                    room.state = "ongoing"
                }
            }
        },

        leave: () => {
            const ok = RoomStore.leaveRoom(player)

            if (!ok)
                return send({
                    action: "leave",
                    ok,
                    error: "Player is not in a room or provided room does not exist"
                })

            send({
                action: "leave",
                ok
			})
        },

        move: (data) => {
            const room = RoomStore.getRoom(player.roomId)

            if (!room)
                return send({
                    action: "move",
                    ok: false,
                    error: "Room does not exist"
                })

            if (room.state !== "ongoing")
                return send({
                    action: "move",
                    ok: false,
                    error: "Game has not yet started"
                })

            const turn = room.game.turn() === "w" ? "white" : "black"

            if (room[turn].id !== player.id)
                return send({
                    action: "move",
                    ok: false,
                    error: "It is not your turn"
                })

            broadcast({
                action: "move",
                move: data.move,
                ok: room.game.makeMove(data.move)
            })
        },

        default: () => {
            console.error("Unknown action")
        }
    }

	ws.on("error", console.error)

	ws.on("close", (code, reason) => {
        // AFTER A MINUTE!!!
        //RoomStore.leaveRoom(player)
    })

	ws.on("message", data => {
		//console.log(`Player: ${player.id}\nRoom: ${player.roomId}\nData: ${data}\n`)
		data = JSON.parse(data.toString())
        ;(actions[data.action] ?? actions.default)(data)
	})
})
