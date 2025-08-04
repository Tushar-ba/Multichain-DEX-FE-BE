import constant from '@core/constants'
import { decimalToMatic, weiToEther } from '@core/utils'

import mongoose, { ClientSession } from 'mongoose'

export default async (event: any) => {
	try {
		if (event) {
			const { transactionHash, returnValues } = event
			const projectId = Number(returnValues.projectId)
			const investorAddress = returnValues.investor
			const investmentToken = Number(returnValues.investmentToken)
			const creatorShare = decimalToMatic(weiToEther(Number(returnValues.creatorShare)))
			const adminShare = decimalToMatic(weiToEther(Number(returnValues.adminShare)))
			const isHardCapReached = returnValues.isHardCapReached
			const isSoftCapReached = returnValues.isSoftCapReached

			// if (projectId) {
			// 	let project = await App.Models.Project.findOne({
			// 		projectId,
			// 	})
			// 	if (project) {
			// 		const session: ClientSession = await mongoose.startSession()
			// 		session.startTransaction()
			// 		try {
			// 			// Seller Side
			// 			const tokenOwner = await App.Models.TokenOwner.findOne({
			// 				_project: project._id,
			// 				_user: project._user,
			// 			})
			// 			if (tokenOwner) {
			// 				// Token Owner
			// 				tokenOwner.availableQuantity = Math.max(
			// 					0,
			// 					tokenOwner.availableQuantity - investmentToken
			// 				)
			// 				if (tokenOwner.availableQuantity == 0) {
			// 					tokenOwner.isActive = false
			// 				}
			// 				await tokenOwner.save({ session })

			// 				// Token List
			// 				const tokenList = await App.Models.TokenList.findOne({
			// 					_tokenOwner: tokenOwner._id,
			// 				})
			// 				if (tokenList) {
			// 					tokenList.onListQuantity = Math.max(
			// 						0,
			// 						tokenList.onListQuantity - investmentToken
			// 					)
			// 					if (tokenList.onListQuantity == 0) {
			// 						tokenList.isActive = false
			// 					}
			// 					tokenList.soldQuantity += investmentToken
			// 					await tokenList.save({ session })
			// 				}
			// 			}

			// 			// Buyer Side
			// 			const buyerUser = await App.Models.User.findOne({
			// 				'wallet.address': investorAddress,
			// 			})
			// 			if (buyerUser) {
			// 				const tokenOwner = await App.Models.TokenOwner.findOne({
			// 					_project: project._id,
			// 					_user: buyerUser._id,
			// 				})
			// 				if (tokenOwner) {
			// 					tokenOwner.totalQuantity += investmentToken
			// 					tokenOwner.availableQuantity += investmentToken
			// 					if (tokenOwner.availableQuantity > 0) {
			// 						tokenOwner.isActive = true
			// 					}
			// 					await tokenOwner.save({ session })
			// 				} else {
			// 					const tokenOwner: I_Token_Owner = {
			// 						_project: project._id,
			// 						_user: buyerUser._id,
			// 						userType: buyerUser.userType,
			// 						projectId,
			// 						totalQuantity: investmentToken,
			// 						availableQuantity: investmentToken,
			// 						isActive: investmentToken > 0 ? true : false,
			// 					}
			// 					await App.Models.TokenOwner.create([tokenOwner], { session })
			// 				}
			// 			}

			// 			// Calculate fee if Softcap reached
			// 			const fees = {
			// 				platformFee: {
			// 					value: 0,
			// 					unit: constant.PLATFORM_VARIABLE.METADATA.UNIT[0],
			// 				},
			// 			}
			// 			const feeAmount = {
			// 				value: 0,
			// 				currency: constant.CURRENCIES[0],
			// 			}
			// 			if (isSoftCapReached) {
			// 				const platformFee = project.fees.platformFee
			// 				fees.platformFee = platformFee
			// 				feeAmount.value = adminShare

			// 				project.isSoftCapReached = true
			// 				project = await project.save({ session })
			// 			}

			// 			// Transaction
			// 			const transaction: I_Transaction = {
			// 				_project: project._id,
			// 				_user: buyerUser._id,
			// 				_fromUser: project._user,
			// 				userType: buyerUser.userType,
			// 				quantity: investmentToken,
			// 				amount: project.tokenDetail.price,
			// 				totalAmount: {
			// 					value: creatorShare,
			// 					currency: constant.CURRENCIES[0],
			// 				},
			// 				fees,
			// 				feeAmount,
			// 				type: constant.TRANSACTION.TYPES[1],
			// 				status: constant.TRANSACTION.STATUS[1],
			// 				txnHash: transactionHash,
			// 			}
			// 			await App.Models.Transaction.create([transaction], { session })

			// 			if (isHardCapReached) {
			// 				project.isHardCapReached = true
			// 				project = await project.save({ session })
			// 				CheckProjectCompleted(project._id.toString())
			// 			}

			// 			await session.commitTransaction()
			// 			session.endSession()
			// 		} catch (error) {
			// 			Logger.error(error)
			// 			await session.abortTransaction()
			// 			session.endSession()
			// 		} finally {
			// 			session.endSession()
			// 		}
			// 	}
			// }
		}
	} catch (error) {
		Logger.error(error)
		return error
	}
}
