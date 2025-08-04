import constant from '@core/constants'
// import { I_Transaction } from '@models/transaction.model'
import mongoose, { ClientSession } from 'mongoose'

export default async (event: any) => {
	try {
		// console.log('event:::', event)
		if (event) {
			const { transactionHash, returnValues } = event
			const projectId = Number(returnValues.projectId)
			const creatorAddress = returnValues.creator
			const tokenWithdrew = Number(returnValues.tokenToWithdraw)

			// if (projectId) {
			// 	const project = await App.Models.Project.findOne({ projectId })
			// 	if (project) {
			// 		const user = await App.Models.User.findOne({
			// 			'wallet.address': creatorAddress,
			// 		}).lean()
			// 		if (user) {
			// 			const session: ClientSession = await mongoose.startSession()
			// 			session.startTransaction()

			// 			try {
			// 				// Token Owner
			// 				const tokenOwner = await App.Models.TokenOwner.findOne({
			// 					_project: project._id,
			// 					_user: user._id,
			// 				})
			// 				if (tokenOwner) {
			// 					tokenOwner.availableQuantity = Math.max(
			// 						0,
			// 						tokenOwner.availableQuantity - tokenWithdrew
			// 					)
			// 					if (tokenOwner.availableQuantity == 0) {
			// 						tokenOwner.isActive = false
			// 					}
			// 					tokenOwner.withdrewQuantity += tokenWithdrew
			// 					tokenOwner.isWithdrew.token = true
			// 					await tokenOwner.save({ session })
			// 				}

			// 				// Transaction
			// 				const transaction: I_Transaction = {
			// 					_project: project._id,
			// 					_user: user._id,
			// 					userType: user.userType,
			// 					type: constant.TRANSACTION.TYPES[6],
			// 					status: constant.TRANSACTION.STATUS[1],
			// 					quantity: tokenWithdrew,
			// 					txnHash: transactionHash,
			// 				}
			// 				await App.Models.Transaction.create([transaction], { session })

			// 				await session.commitTransaction()
			// 				session.endSession()
			// 			} catch (error) {
			// 				Logger.error(error)
			// 				await session.abortTransaction()
			// 				session.endSession()
			// 			} finally {
			// 				session.endSession()
			// 			}
			// 		}
			// 	}
			// }
		}
	} catch (error) {
		// Logger.error(error)
		return error
	}
}
