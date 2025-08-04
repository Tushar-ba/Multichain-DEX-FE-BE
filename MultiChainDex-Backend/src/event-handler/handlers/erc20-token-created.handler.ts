import constant from '@core/constants'
import { decimalToMatic, weiToEther } from '@core/utils'
import { I_Token } from '@models/token.model'
// import { I_Transaction } from '@models/transaction.model'
import mongoose, { ClientSession } from 'mongoose'

export default async (event: any) => {
	try {
		if (event) {
			const { transactionHash, returnValues } = event
			const { supply, description, image } = JSON.parse(returnValues.metadata)
			const tokenAddress = returnValues.tokenAddress
			const name = returnValues.name
			const symbol = returnValues.symbol
			const userAddress = returnValues.user
			const fee = decimalToMatic(weiToEther(Number(returnValues.fee)))

			// Add fee if applicable
			const feeAmount = {
				value: 0,
				currency: constant.CURRENCIES[0],
			}
			if (fee && fee > 0) {
				feeAmount.value = fee
			}

			const user = await App.Models.Pool.findOne({ 'wallet.address': userAddress, }).lean()

			if (user) {
				const session: ClientSession = await mongoose.startSession()
				session.startTransaction()
				try {
					// const token: I_Token = {
					// 	_user: user._id,
					// 	name: name,
					// 	symbol: symbol,
					// 	fees: feeAmount,
					// 	supply: supply,
					// 	description: description,
					// 	tokenAddress: tokenAddress,
					// 	image: image,
					// 	decimals: constant.TOKEN_DECIMALS,
					// 	isActive: true,
					// }
					// const tokenData = await App.Models.Token.create([token], { session })
					// const tokens = tokenData[0]

					// // Transaction
					// const transaction: I_Transaction = {
					// 	_token: tokens._id,
					// 	_user: user._id,
					// 	userType: user.userType,
					// 	type: constant.TRANSACTION.TYPES[2],
					// 	status: constant.TRANSACTION.STATUS[1],
					// 	feeAmount,
					// 	txnHash: transactionHash,
					// }
					// await App.Models.Transaction.create([transaction], { session })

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
