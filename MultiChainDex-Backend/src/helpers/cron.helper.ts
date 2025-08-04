// import '@core/declarations'
// import cron from 'node-cron'
// import { updateAllTokensPrice } from '@modules/token/services/update_token_price.service'
// import { GetAllTransactions } from '@modules/transaction/services/get_Token_Transaction.service'

// class CronHelper {
// 	async cronJob(): Promise<void> {
// 		// cron.schedule('* * * * *', async () => {
// 		cron.schedule('30 5 * * *', async () => {
// 			console.log('Running scheduled token price update...')
// 			try {
// 				await updateAllTokensPrice()
//                 await GetAllTransactions()
// 			} catch (error) {
// 				console.error('Error in cron job execution:', error)
// 			}
// 		})
// 	}
// }
// export default new CronHelper()

import '@core/declarations'
import cron from 'node-cron'
import { updateAllTokensPrice } from '@modules/token/services/update_token_price.service'
import { GetAllTransactions } from '@modules/transaction/services/get_Token_Transaction.service'
import { updateAllTickersIds } from '@modules/token/services/update.tickerIds'
import { checkAlertExpiry } from '@modules/alerts/services'

class CronHelper {
	async cronJob(): Promise<void> {
		// Schedule job to run at 5:30 AM IST
		cron.schedule(
			'*/5 * * * *',
			async () => {
				// cron.schedule('10 11 * * *', async () => {
				console.log('Running scheduled token price update...')
				try {
					// await updateAllTokensPrice()
					// await GetAllTransactions()
				} catch (error) {
					console.error('Error in cron job execution:', error)
				}
			},
			{
				timezone: 'Asia/Kolkata',
			}
		)
		cron.schedule('*/50 * * * *', async () => {
			// await checkAlertExpiry()
		})
		cron.schedule('0 0 * * 0', async () => {
			// await updateAllTickersIds()
		})
	}
}
export default new CronHelper()
