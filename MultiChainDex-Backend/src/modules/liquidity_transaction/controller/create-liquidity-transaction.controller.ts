import { Request, Response } from 'express'
import requestValidator from '@helpers/request-validator.helper'
import { CreateLiquidityTransactionDTO } from '../dto'
import sendPriceUpdateNotification from '@modules/pricing-sockets/socket-client'
import { liquidityContract } from '@core/web3.helper'
import { weiToEther } from '@core/utils'
import UpdateTvl from '../service/update-tvl.service'

export default async function CreateTransaction(req: Request, res: Response) {
	// Validate request body

	const error = requestValidator(CreateLiquidityTransactionDTO, req.body)
	if (error) {
		return res.unprocessableEntity({ message: error })
	}

	// Destructure data from request body
	const {
		pool_id,
		transactionHash,
		accountWalletPublicAddress,
		token1,
		token2,
		amountToken1,
		amountToken2,
		type,
		poolToken,
	} = req.body
	let priceToken1 = 0
	let priceToken2 = 0

	// Create a new transaction record
	try {
		let poolId = pool_id
		if (!pool_id) {
			const data = await App.Models.Pool.findOne({
				$and: [
					{ $or: [{ token1: token1 }, { token1: token2 }] },
					{ $or: [{ token2: token1 }, { token2: token2 }] },
				],
			})
			if (data) {
				poolId = data._id
			}
		}
		const poolDoc = await App.Models.Pool.findById(poolId)
		if (!poolDoc) {
			return res.internalServerError()
		}

		const token1Doc = await App.Models.Token.findById(token1)
		if (token1Doc && token1Doc.price) {
			priceToken1 = token1Doc.price
		}
		const token2Doc = await App.Models.Token.findById(token2)
		if (token2Doc && token2Doc.price) {
			priceToken2 = token2Doc.price
		}

		// Get latest reserves of the pool
		const poolReserved = await liquidityContract.getReserves(poolDoc.pairContract)

		const liquidity_transaction = await App.Models.Liquidity.create({
			pool_id: poolId,
			transactionHash,
			accountWalletPublicAddress,
			token1: token1,
			token2,
			amountToken1,
			amountToken2,
			type,
			priceToken1,
			priceToken2,
			latestReserve1:
				poolReserved && poolReserved.length
					? weiToEther(Number(poolReserved[0]))
					: undefined,
			latestReserve2:
				poolReserved && poolReserved.length
					? weiToEther(Number(poolReserved[1]))
					: undefined,
			tradeVolume: amountToken1 * priceToken1,
			poolToken,
		})

		await App.Models.Activity.create({
			pool_id: poolId,
			accountWalletPublicAddress,
			token1: token1,
			token2,
			amountToken1,
			amountToken2,
			type,
			poolToken,
		})

		await sendPriceUpdateNotification('price')

		// Update the TVL history
		UpdateTvl()

		return res.success({
			message: 'Swap Transaction created successfully',
			data: liquidity_transaction,
			// data:{poolId}
		})
	} catch (err) {
		Logger.info(JSON.stringify(err))
		return res.badRequest({ err })
	}
}
