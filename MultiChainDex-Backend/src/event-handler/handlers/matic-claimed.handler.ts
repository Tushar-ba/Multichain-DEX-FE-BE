import constant from '@core/constants'
import { decimalToMatic, weiToEther } from '@core/utils'
// import { I_Transaction } from '@models/transaction.model'
import mongoose, { ClientSession } from 'mongoose'

export default async (event: any) => {
	try {
		// console.log('event:::', event)
		if (event) {
			const { transactionHash, returnValues } = event
			const projectId = Number(returnValues.projectId)
			const creatorAddress = returnValues.projectCreator
			const creatorShare = decimalToMatic(weiToEther(Number(returnValues.creatorShare)))
			const adminShare = decimalToMatic(weiToEther(Number(returnValues.adminShare)))
			// const maticClaimed = decimalToMatic(weiToEther(Number(returnValues.maticClaimed)))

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
			// 					tokenOwner.isClaimed.matic = true
			// 					await tokenOwner.save({ session })
			// 				}

			// 				// Calculate fee if Softcap reached
			// 				const fees = {
			// 					platformFee: project.fees.platformFee,
			// 				}
			// 				const feeAmount = {
			// 					value: 0,
			// 					currency: constant.CURRENCIES[0],
			// 				}
			// 				if (adminShare && adminShare > 0) {
			// 					feeAmount.value = adminShare
			// 				}

			// 				// Transaction
			// 				const transaction: I_Transaction = {
			// 					_project: project._id,
			// 					_user: user._id,
			// 					userType: user.userType,
			// 					type: constant.TRANSACTION.TYPES[3],
			// 					totalAmount: {
			// 						value: creatorShare,
			// 						currency: constant.CURRENCIES[0],
			// 					},
			// 					fees,
			// 					feeAmount,
			// 					status: constant.TRANSACTION.STATUS[1],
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
		Logger.error(error)
		return error
	}
}
