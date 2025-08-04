import '@core/declarations'
import { Global } from '@core/globals'

import { Server } from 'socket.io'

import socketEvents from '@modules/pricing-sockets/socket-events'


export let globalSocketInstance = null

export default async function initializeSocket(server) {
	try {
		const io = new Server(server, {
			cors: {
				origin: '*',
			},
		})
		Global.App.SocketInstance = io

		
		io.on('connection', async (socket: any) => {
			globalSocketInstance = io
			Logger.info(`Client connected: ${socket.id}`)
			io.on('updating_price',(message)=>{
				console.log(message)
			})

			
			await socketEvents(io, socket)
		})
	} catch (error) {
		Logger.error(error)
	}
}
