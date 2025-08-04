/* eslint-disable no-console */
// import io from 'socket.io-client'

// Commented out socket client connection to prevent connection errors
// const socketClient = io(App.Config.BACKEND_HOSTED_URL, {
// 	rejectUnauthorized: false,
// })

// socketClient.on('connect', () => {
// 	Logger.info('Socket client connected this is backend client')
// })

// // Optionally handle disconnections or errors
// socketClient.on('disconnect', () => {
//     console.log('Socket client disconnected')
// })

// socketClient.on('connect_error', (error) => {
//     console.error('Connection error:', error)
// })

const sendPriceUpdateNotification = (message) => {
    try {
        console.log('Sending price update:', message)
        // socketClient.emit('updating_price', { message })
    } catch (error) {
        console.error('Error sending price update:', error)
    }
};
export default sendPriceUpdateNotification
