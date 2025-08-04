// import { socketNotification, markAllNotificationAsRead } from './notificationService'

import { messaging } from "firebase-admin"
import { Server } from "socket.io"

export default async ( io: Server,socket: any) => {
    

	socket.on('updating_price', async (data: { message:string }) => {
		console.log(data)
       io.emit('price_updated', {message:data.message})
	})

}
