import constant from '@core/constants'
// import { I_Transaction } from '@models/transaction.model'
import mongoose, { ClientSession } from 'mongoose'

export default async (event: any) => {
	try {
		// console.log('event:::', event)
		if (event) {
			const { transactionHash, returnValues } = event
			const projectId = Number(returnValues.projectId)
			const investorAddress = returnValues.investor
			const tokenClaimed = Number(returnValues.tokenClaimed)
			const isAllTokenClaimed = returnValues.isAllTokenClaimed

			// if (projectId) {
			// 	const project = await App.Models.Project.findOne({ projectId })
			// 	if (project) {
			// 		const user = await App.Models.User.findOne({
			// 			'wallet.address': investorAddress,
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
			// 						tokenOwner.availableQuantity - tokenClaimed
			// 					)
			// 					if (tokenOwner.availableQuantity == 0) {
			// 						tokenOwner.isActive = false
			// 					}
			// 					tokenOwner.claimableQuantity = Math.max(
			// 						0,
			// 						tokenOwner.claimableQuantity - tokenClaimed
			// 					)
			// 					tokenOwner.claimedQuantity += tokenClaimed
			// 					if (isAllTokenClaimed) {
			// 						tokenOwner.isClaimed.token = true
			// 					}
			// 					await tokenOwner.save({ session })
			// 				}

			// 				// Transaction
			// 				const transaction: I_Transaction = {
			// 					_project: project._id,
			// 					_user: user._id,
			// 					userType: user.userType,
			// 					type: constant.TRANSACTION.TYPES[4],
			// 					status: constant.TRANSACTION.STATUS[1],
			// 					quantity: tokenClaimed,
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
