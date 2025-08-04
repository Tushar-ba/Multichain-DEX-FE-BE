/* eslint-disable @typescript-eslint/no-unused-vars */
// import axios from 'axios'
// // import App from 'your-app-path' // Replace with the actual path to your app

// // Define your CoinGecko API URL
// const COINGECKO_API_BASE_URL = 'https://api.coingecko.com/api/v3'
// const COINGECKO_API_KEY = process.env.COINGECKO_API_KEY // Ensure this is set correctly

// // Constants for CoinGecko IDs
// const COINGECKO_CONSTANTS = {
// 	SLT: 'slt', // Replace with actual CoinGecko ID if different
// 	WETH: 'weth',
// 	LINK: 'link',
// 	USDC: 'usd-coin',
// }

// // Function to get token prices from CoinGecko
// const getTokenPrices = async (): Promise<any> => {
// 	try {
// 		const response = await axios.get(`${COINGECKO_API_BASE_URL}/simple/price`, {
// 			params: {
// 				ids: Object.values(COINGECKO_CONSTANTS).join(','),
// 				vs_currencies: 'usd',
// 				include_market_cap: 'true',
// 				include_24hr_vol: 'true',
// 				include_24hr_change: 'true',
// 				include_last_updated_at: 'true',
// 			},
// 			headers: {
// 				Authorization: `Bearer ${COINGECKO_API_KEY}`,
// 			},
// 		})

// 		return response.data
// 	} catch (error) {
// 		console.error('Error fetching prices:', error)
// 		return null
// 	}
// }

// // Function to update all tokens' prices and historical data
// export const updateAllTokensPrice = async (): Promise<void> => {
// 	try {
// 		// Fetch current prices for all tokens
// 		const prices = await getTokenPrices()
// 		if (!prices) {
// 			console.error('Failed to fetch token prices')
// 			return
// 		}

// 		// Update tokens in the database with prices
// 		const tokenUpdates = Object.keys(COINGECKO_CONSTANTS).map(async (ticker) => {
// 			const tokenPrice = prices[COINGECKO_CONSTANTS[ticker]] || {}

// 			await App.Models.Token.updateOne(
// 			// await App.Models.TokenPrice.updateOne(
// 				{ ticker: ticker },
// 				{
// 					$set: {
// 						price: tokenPrice?.usd || null,
// 						market_cap: tokenPrice?.usd_market_cap || null,
// 						volume_24h: tokenPrice?.usd_24h_vol || null,
// 						price_change_24h: tokenPrice?.usd_24h_change || null,
// 						last_updated_at: tokenPrice?.last_updated_at || null,
// 					},
// 				}
// 			)
// 		})

// 		// Wait for all updates to complete
// 		await Promise.all(tokenUpdates)

// 		console.log('Tokens price and historical data updated successfully')
// 	} catch (err) {
// 		console.error('Error:', err)
// 	}
// }

import { liquidityContract } from '@core/web3.helper'
import sendPriceUpdateNotification from '@modules/pricing-sockets/socket-client'
import axios from 'axios'

const COINGECKO_API_BASE_URL = 'https://api.coingecko.com/api/v3'
const COINGECKO_API_KEY = process.env.COINGECKO_API_KEY

export const getTokenPrices = async (ids: string[]): Promise<any> => {
	try {
		console.debug(`Fetching prices for token IDs: ${ids.join(', ')}`)
		const response = await axios.get(`${COINGECKO_API_BASE_URL}/simple/price`, {
			params: {
				ids: ids.join(','),
				vs_currencies: 'usd',
				include_market_cap: 'true',
				include_24hr_vol: 'true',
				include_24hr_change: 'true',
				include_last_updated_at: 'true',
			},
			headers: {
				Authorization: `Bearer ${COINGECKO_API_KEY}`,
			},
		})

		console.debug('Token prices fetched successfully:', response.data)
		return response.data
	} catch (error) {
		console.error('Error fetching prices:', error)
		return null
	}
}

const findCoinGeckoId = async (ticker: string): Promise<string | null> => {
	try {
		console.debug(`Searching for CoinGecko ID for ticker: ${ticker}`)
		const response = await axios.get(`${COINGECKO_API_BASE_URL}/coins/list`)
		const coins = response.data as { id: string; symbol: string; name: string }[]

		const coin = coins.find((coin) => coin.symbol.toLowerCase() === ticker.toLowerCase())
		if (coin) {
			console.debug(`Found CoinGecko ID for ticker ${ticker}: ${coin.id}`)
			return coin.id
		} else {
			console.warn(`No match found for ticker ${ticker}`)
			return null
		}
	} catch (error) {
		console.error(`Error finding CoinGecko ID for ticker ${ticker}:`, error)
		return null
	}
}

async function calculateNetLiquidity(tokenId: any) {
	try {
		// Aggregate the data
		const result = await App.Models.Liquidity.aggregate([
			{
				$match: {
					$or: [{ token1: tokenId }, { token2: tokenId }],
				},
			},
			{
				$group: {
					_id: null,
					totalAddLiquidity: {
						$sum: {
							$cond: {
                                if: { $and: [{ $eq: ['$type', 'Add'] }, { $eq: ['$token1', tokenId] }] },
                                then: '$amountToken1',
                                else: {
                                    $cond: {
                                        if: { $and: [{ $eq: ['$type', 'Add'] }, { $eq: ['$token2', tokenId] }] },
                                        then: '$amountToken2',
                                        else: 0
                                    }
                                }
                            }
						},
					},
					totalRemoveLiquidity: {
						$sum: {
							$cond: {
                                if: { $and: [{ $eq: ['$type', 'Remove'] }, { $eq: ['$token1', tokenId] }] },
                                then: '$amountToken1',
                                else: {
                                    $cond: {
                                        if: { $and: [{ $eq: ['$type', 'Remove'] }, { $eq: ['$token2', tokenId] }] },
                                        then: '$amountToken2',
                                        else: 0
                                    }
                                }
                            },
						},
					},
				},
			},
			{
				$project: {
					_id: 0,
					totalAddLiquidity: 1,
					totalRemoveLiquidity: 1,
					netLiquidity: {
						$subtract: ['$totalAddLiquidity', '$totalRemoveLiquidity'],
					},
				},
			},
		])
		console.log({rest: result[0]})
		// Return the calculated result
		return result[0] || { totalAddLiquidity: 0, totalRemoveLiquidity: 0, netLiquidity: 0 }
	} catch (error) {
		console.error('Error calculating net liquidity:', error)
		throw error
	}
}

export const updateAllTokensPrice = async (): Promise<void> => {
	try {
		// Fetch all tokens from the database
		console.debug('Fetching all tokens from the database...')
		const tokens = await App.Models.Token.find()
		// const tokens = await App.Models.TokenPrice.find() as Token[]
		const missingPriceTokens = []

		// console.debug('Tokens fetched from database:', tokens)

		const tokenTickers: string[] = tokens.map((token) => {
			if (!token.tickerId) {
				missingPriceTokens.push(token)
			}
			return token.tickerId
		})
		console.debug('Unique token tickers:', tokenTickers)

		const uniqueTokenTickers: string[] = [...new Set(tokenTickers)]
		console.debug('Fetching current prices for tickers:', uniqueTokenTickers)

		// Fetch current prices for all tokens
		let prices = await getTokenPrices(uniqueTokenTickers)

		if (!prices) {
			console.error('Failed to fetch token prices')
			return
		}

		// missing Token Price fetch

		//  end fetch missing price

		// Update tokens in the database with prices and add missing fields
		const tokenUpdates = tokens.map(async (token) => {
			const tokenPrice = prices[token.tickerId] || {}
			console.debug(`Updating token ${token.ticker} with price data:`, tokenPrice)

			// Construct the update object, only include fields that are available from CoinGecko
			const updateFields: Record<string, any> = {}
			if (tokenPrice.usd !== undefined) updateFields.price = tokenPrice.usd
			if (tokenPrice.usd_market_cap !== undefined)
				updateFields.market_cap = tokenPrice.usd_market_cap
			if (tokenPrice.usd_24h_vol !== undefined)
				updateFields.volume_24h = tokenPrice.usd_24h_vol
			if (tokenPrice.usd_24h_change !== undefined)
				updateFields.price_change_24h = tokenPrice.usd_24h_change
			if (tokenPrice.last_updated_at !== undefined && tokenPrice.usd)
				updateFields.last_updated_at = tokenPrice.last_updated_at

			// Update the token record in the database, adding missing fields if necessary
			if (Object.keys(updateFields).length > 0) {
				const result: any = await App.Models.Token.updateOne(
					// const result = await App.Models.TokenPrice.updateOne(
					{ _id: token._id },
					{ $set: updateFields }
				)
				const data = await calculateNetLiquidity(token._id)
				result.tvl = data.netLiquidity * (updateFields.price ?? token.price)
				console.debug(`Token ${token.ticker} updated in database:`, result)
				return result
			} else {
				console.debug(`No update necessary for token ${token.ticker}`)
			}
			return null
		})

		// Wait for all updates to complete and log the result
		const results = await Promise.all(tokenUpdates)

		// Log the outcome of each update operation
		const updatedResult = []
		results.forEach((result, index) => {
			if (result) {
				const { _id, createdAt, updatedAt, ...rest } = tokens[index]._doc
				updatedResult.push({ ...rest, tvl: result?.tvl })
				console.log(`Token ${tokens[index].ticker} updated successfully`, result)
			} else {
				console.log(`No update necessary for Token ${tokens[index].ticker}`)
			}
		})
		// console.log({updatedResult})
		await App.Models.TokenPrice.create(updatedResult)
		const tokenMap = new Map<string, any>()
		// console.log({missingPriceTokens})
		const relatedTokenPromises = missingPriceTokens.map(async (token) => {
			tokenMap.set(token.id, { ...token.toObject(), relatedTokens: [] })
			const pools = await App.Models.Pool.find({
				$or: [{ token1: token.id }, { token2: token.id }],
			})
			// console.log(`Pools for token ${token.id}:`, pools)
			const relatedTokenIds = pools.map((pool) => {
				return pool.token1.equals(token.id) ? pool.token2 : pool.token1
			})
			// console.log(`Related token IDs for token ${token.id}:`, relatedTokenIds)

			const relatedTokens = await App.Models.Token.find(
				{
					_id: { $in: relatedTokenIds },
				},
				{
					ticker: 1,
					img: 1,
					name: 1,
					address: 1,
					decimals: 1,
					_id: 1,
					price: 1,
					tickerId: 1,
				}
			).exec()
			// console.log(`Related tokens for token ${token.id}:`, relatedTokens)

			tokenMap.get(token.id).relatedTokens = relatedTokens
		})

		await Promise.all(relatedTokenPromises)

		const enrichedTokens = Array.from(tokenMap.values())
		const updatePricingArr = []
		// console.log({enrichedTokens})
		for (const ele of enrichedTokens) {
			for (const a of ele.relatedTokens) {
				// console.log({a,token:ele.ticker})
				if (a.tickerId && a.ticker !== 'SLT') {
					const aprice = await liquidityContract.getAmountsOut(
						ele.address,
						a.address,
						'1',
						+ele?.decimals
					)
					if (aprice) {
						const priceInUSD = a.price * Number(aprice)
						ele.price = priceInUSD

						await App.Models.Token.updateOne(
							{ _id: ele._id },
							{
								price: priceInUSD,
							}
						)
						const { relatedTokens, _id, createdAt, updatedAt, ...rest } = ele
						const data = await calculateNetLiquidity(_id)
						const tvl = data.netLiquidity * (priceInUSD ?? ele.price)
						updatePricingArr.push({ ...rest, tvl })
						break
					}
					continue
				} else if (a.price) {
					const aprice = await liquidityContract.getAmountsOut(
						ele.address,
						a.address,
						'1',
						+ele?.decimals
					)
					if (aprice) {
						const priceInUSD = a.price * Number(aprice)
						ele.price = priceInUSD

						await App.Models.Token.updateOne(
							{ _id: ele._id },
							{
								price: priceInUSD,
							}
						)
						const { relatedTokens, _id, createdAt, updatedAt, ...rest } = ele
						const data = await calculateNetLiquidity(_id)
						const tvl = data.netLiquidity * (priceInUSD ?? ele.price)
						updatePricingArr.push({ ...rest, tvl })
						
						break
					}
					continue
				}
			}
		}
		console.log({ updatePricingArr })
		await App.Models.TokenPrice.create(updatePricingArr)

		//@todo token price updated socket
		await sendPriceUpdateNotification('price')
		console.log('Tokens price and historical data updated successfully')
	} catch (err) {
		console.error('Error during token price update:', err)
	}
}
