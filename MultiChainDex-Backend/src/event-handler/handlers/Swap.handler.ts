import constant from '@core/constants'
import { decimalToMatic, weiToEther } from '@core/utils'
import { I_Token } from '@models/token.model'
// import { I_Transaction } from '@models/transaction.model'
import mongoose, { ClientSession } from 'mongoose'

export default async (event: any) => {
	try {
		if (event) {
			

			// const user = await App.Models.Pool.findOne({ 'wallet.address': userAddress, }).lean()
            const user: any = {}
			if (user) {
				const session: ClientSession = await mongoose.startSession()
				session.startTransaction()
				try {
					// 
					await session.commitTransaction()
					session.endSession()
				} catch (error) {
					Logger.error(error)
					await session.abortTransaction()
					session.endSession()
				} finally {
					session.endSession()
				}
			}
		}
	} catch (error) {
		Logger.error(error)
		return error
	}
}
