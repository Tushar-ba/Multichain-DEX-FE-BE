import { Request, Response } from 'express'
import requestValidator from '@helpers/request-validator.helper'
import { CreateTransactionDTO } from '../dto'
import { liquidityContract } from '@core/web3.helper'
import { weiToEther } from '@core/utils'
import databaseService from '@helpers/database-factory.helper'

export default async function CreateTransaction(req: Request, res: Response) {
	// Validate request body
	const error = await requestValidator(CreateTransactionDTO, req.body)
	if (error) {
		return res.unprocessableEntity({ message: error })
	}

	// Destructure data from request body
	const {
		transactionHash,
		accountWalletPublicAddress,
		token1,
		token2,
		amountToken1,
		amountToken2,
		pool_id,
	} = req.body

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
		if (!token1Doc) {
			return res.internalServerError()
		}
		const token2Doc = await App.Models.Token.findById(token2)
		if (!token2Doc) {
			return res.internalServerError()
		}

		const priceToken1 = token1Doc.price
		const priceToken2 = token2Doc.price

		// Get latest reserves of the pool
		const poolReserved = await liquidityContract.getReserves(poolDoc.pairContract)

		const latestReserve1 =
			poolReserved && poolReserved.length ? weiToEther(Number(poolReserved[0])) : undefined
		const latestReserve2 =
			poolReserved && poolReserved.length ? weiToEther(Number(poolReserved[1])) : undefined

		const lastTrasaction = await App.Models.Liquidity.findOne({
			pool_id: poolId,
		}).sort({ createdAt: -1 })
		const kLast = lastTrasaction?.latestReserve1 * lastTrasaction?.latestReserve2
		// find the broker commission
		const user = await App.Models.User.findOne({
			walletAddress: databaseService.exactCaseInsensitiveSearchObj(
				accountWalletPublicAddress.toString()
			),
			_broker: { $exists: true },
		}).populate('_broker')
		const transaction = await App.Models.Liquidity.create({
			pool_id: poolId,
			transactionHash,
			accountWalletPublicAddress,
			token1: token1,
			token2,
			amountToken1,
			amountToken2,
			type: 'Swap',
			priceToken1,
			priceToken2,
			latestReserve1,
			latestReserve2,
			tradeVolume: amountToken1 * priceToken1,
		})

		// If broker found then give the commission to broker
		if (user && user._broker) {
			const brokerCommision = user._broker?.commissionPercentage
			if (brokerCommision && brokerCommision > 0) {
				const totalSupply = await liquidityContract.getTotalSupply(poolDoc.pairContract)
				const kNew = latestReserve1 * latestReserve2

				const adminAmount =
					(Number(totalSupply) * (Math.sqrt(Number(kNew)) - Math.sqrt(Number(kLast)))) /
					(Math.sqrt(Number(kNew)) * 5 + Math.sqrt(Number(kLast)))
				// const adminAmount =
				const brokerAmount = adminAmount * (brokerCommision / 100)

				let brokerTransaction = await App.Models.BrokerTransaction.findOne({
					_pool: poolId,
					_broker: user._broker._id,
				})
				if (brokerTransaction) {
					brokerTransaction.totalAmount += brokerAmount
					brokerTransaction.availableAmount += brokerAmount
					await brokerTransaction.save()
				} else {
					brokerTransaction = await App.Models.BrokerTransaction.create({
						_token: token1,
						_pool: poolId,
						_broker: user._broker._id,
						totalAmount: brokerAmount,
						availableAmount: brokerAmount,
					})
				}

				await App.Models.BrokerTransactionHistory.create({
					_token: token1,
					_pool: poolId,
					_broker: user._broker._id,
					_user: user._id,
					_brokerTransaction: brokerTransaction._id,
					amount: brokerAmount,
				})
			}
		}

		await App.Models.Activity.create({
			accountWalletPublicAddress,
			token1: token1,
			token2,
			amountToken1,
			amountToken2,
			type: 'Swap',
		})
		return res.success({
			message: 'Transaction created successfully',
			data: transaction,
		})
	} catch (err) {
		return res.badRequest({ err })
	}
}
