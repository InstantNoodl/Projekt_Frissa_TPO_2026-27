const { WebSocketServer } = require("ws")
const RoomStore = require("./room_store")

const wss = new WebSocketServer({ host: "127.0.0.1", port: process.env.PORT || 5000 })

wss.on("connection", ws => {
	const send = data => ws.send(JSON.stringify(data))

	ws.on("error", console.error)

	ws.on("close", (code, reason) => console.log(`Client disconnected: code - ${code}; reason - ${reason}`))

	/**
	 * Data format:
	 * JSON {
	 *     action: create | join | leave
	 *     field1: ...
	 *     field2: ...
	 *     ...
	 * }
	 */
	/**
	 * Response format:
	 * JSON {
	 *     for: action # create | join | leave | ...
	 *     ok: true | false
	 *     field1: ...
	 *     field2: ...
	 *     error: error_message # when ok == false
	 * }
	 */
	ws.on("message", data => {
		data = JSON.parse(data.toString())

		switch (data.action) {
			case "init":
				ws.id = data.playerId ?? crypto.randomUUID()
				// add check for uniqueness
				send({
					for: "init",
					ok: true,
					playerId: ws.id
				})
				break
			case "create":
				send({
					for: "create",
					ok: true,
					roomId: RoomStore.createRoom()
				})
				break
			case "join":
				if (data.roomId == undefined) {
					send({
						for: "join",
						ok: false,
						error: "Missing roomId"
					})
					break
				}

				if (data.playerId == undefined) {
					send({
						for: "join",
						ok: false,
						error: "Missing playerId"
					})
					break
				}

				const status = RoomStore.joinRoom(data.roomId, ws.id)

				if (status === "notfound") {
					send({
						for: "join",
						ok: false,
						error: "Room with provided ID doesn't exist"
					})
					break
				}

				if (status === "full") {
					send({
						for: "join",
						ok: false,
						error: "Room is already full"
					})
					break
				}

				send({
					for: "join",
					ok: true
				})
				break
			case "leave":
				var success = RoomStore.leaveRoom(data.roomId, data.playerId);

				if (!success) {
					send({
						for: "leave",
						ok: false,
						error: "Player is not in a room or provided room does not exist"
					})
					break
				}

				send({
					for: "leave",
					ok: true
				})
				break
			case "move":
				const game = RoomStore.getGame(data.roomId)

				if (!game) {
					send({
						for: "move",
						ok: false,
						error: "Game (and room) does not exist"
					})
					break
				}

				send({
					for: "move",
					ok: game.makeMove(move) // todo
				})
				break
		}
	})
})
