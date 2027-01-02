import { createContext } from "react";
import { Move } from "shared";
import type { HistoryEntry } from "shared"

export interface InitResponse {
    action: "init"
    playerId: string
    roomId?: string
}

export interface CreateResponse {
    action: "create"
    roomId: string
}

export interface JoinResponse {
    action: "join"
    rejoin?: boolean
    game?: {
        fen: string,
        keys: string[]
        history?: HistoryEntry[]
    }
    color?: "white" | "black"
    ok: boolean
    error?: string
}

export interface LeaveResponse {
    action: "leave"
    ok: boolean
    error?: string
}

export interface MoveResponse {
    action: "move"
    move: Move
    ok: boolean
}

class WSClient {
    private ws: WebSocket
    private ready: Promise<void>
    private resolveReady!: () => void
    private listeners = new Map<string, Set<(data: any) => void>>()

    constructor() {
        this.ready = new Promise(resolve => this.resolveReady = resolve)

        this.ws = new WebSocket(`${window.location.origin.replace(/^http/, "ws")}/ws`)

        this.ws.onopen = () => {
            console.log("Connected to the server")
            this.send({ action: "init", playerId: this.playerId(), roomId: this.roomId() })
        }

        this.ws.onmessage = e => {
            const data = JSON.parse(e.data)
            console.log(data)

            const actions = ["init", "create", "join", "leave", "move", "start"]

            if (actions.indexOf(data.action) === -1)
                return console.error("Unknown action", data)

            if (data.action === "init") {
                sessionStorage.setItem("playerId", (data as InitResponse).playerId)

                if ((data as InitResponse).roomId)
                    sessionStorage.setItem("roomId", (data as InitResponse).roomId!)

                this.resolveReady()
            }

            this.emit(data.action, data)
        }
    }

    public on(event: string, callback: (data: any) => void) {
        if (!this.listeners.has(event))
            this.listeners.set(event, new Set())

        this.listeners.get(event)!.add(callback)

        return () => this.off(event, callback)
    }

    public off(event: string, callback: (data: any) => void) {
        this.listeners.get(event)?.delete(callback)
    }

    private emit(event: string, data: any) {
        this.listeners.get(event)?.forEach(callback => callback(data))
    }

    private playerId(): string | null {
        return sessionStorage.getItem("playerId")
    }

    private roomId(): string | null {
        return sessionStorage.getItem("roomId")
    }

    private send(data: object) {
        this.ws.send(JSON.stringify(data))
    }

    public async createRoom() {
        await this.ready
        this.send({ action: "create" })
    }

    public async joinRoom(roomId: string) {
        await this.ready
        this.send({ action: "join", roomId })
    }

    public async leaveRoom() {
        await this.ready
        this.send({ action: "leave" })
    }

    public async move(move: object) {
        await this.ready
        this.send({ action: "move", move })
    }
}

export const WSClientContext = createContext<WSClient>(new WSClient())