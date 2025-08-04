import { Request, Response } from 'express'
import moment from 'moment'

// Define types
interface TokenDetails {
    price: number;
}

export default async function GetAllPools(req: Request, res: Response) {
	try {
		const now = moment() // Get current date and time
		const oneDayAgo = now.clone().subtract(1, 'days').toDate()
		const sevenDaysAgo = now.clone().subtract(7, 'days').toDate()

		// Step 1: Fetch all pools
		const pools = await App.Models.Pool.find()
        
		// Collect all token IDs to fetch their details
		const tokenIds = pools.flatMap((pool) => [pool.token1, pool.token2])
		const uniqueTokenIds = [...new Set(tokenIds)] // Remove duplicate IDs

        const poolIds = pools.map((pool) => pool._id.toString()) // Convert pool IDs to string
		const uniquePoolIds = [...new Set(poolIds)] // Remove duplicate pool IDs

		// Step 2: Fetch token details and liquidity records
		const tokens = await App.Models.Token.find({ _id: { $in: uniqueTokenIds } })
		const liquidityRecords = await App.Models.Liquidity.find({ pool_id: { $in: uniquePoolIds } })

		// Create maps for token details and liquidity details
		const tokenMap = new Map(tokens.map((token) => [token._id.toString(), token])) // Convert ObjectId to string
        const tokenDetailsMap = new Map<string, TokenDetails>(tokens.map((token) => [token._id.toString(), token]));
		const liquidityMap = new Map<string, any[]>()

		liquidityRecords.forEach((liquidity) => {
			const poolId = liquidity.pool_id.toString()
			if (!liquidityMap.has(poolId)) {
				liquidityMap.set(poolId, [])
			}
			liquidityMap.get(poolId)?.push(liquidity)
		})
		// Step 3: Attach token details and liquidity details to pools
		const poolsWithTokenAndLiquidityDetails = pools.map((pool) => {
			let allLiquidity = liquidityMap.get(pool._id.toString()) || []
			allLiquidity = allLiquidity.filter(liquidity => liquidity.type !== "Remove")


			// Filter liquidity records by date
			const lastDayLiquidity = allLiquidity.filter(liquidity =>
				moment(liquidity.createdAt).isAfter(oneDayAgo)
			)
			const lastSevenDaysLiquidity = allLiquidity.filter(liquidity =>
				moment(liquidity.createdAt).isAfter(sevenDaysAgo)
			)

			// Add token details to liquidity records and calculate values
			const liquidityWithTokenDetails = allLiquidity.map((liquidity) => {
				const token1Details = tokenDetailsMap.get(pool.token1.toString()) || null
				const token2Details = tokenDetailsMap.get(pool.token2.toString()) || null

				const token1Price = token1Details?.price || 0
				const token2Price = token2Details?.price || 0

				const token1Value = liquidity.amountToken1 * token1Price
				const token2Value = liquidity.amountToken2 * token2Price

				return {
					...liquidity.toObject(),
					token1Details,
					token2Details,
					token1Value,
					token2Value,
				}
			})
            
			const totalToken1Volume = allLiquidity.reduce((total, liquidity) => {
				const token1Details = tokenDetailsMap.get(pool.token1.toString()) || null
				const token1Price = token1Details?.price || 0
				return total + (liquidity.amountToken1 * token1Price)
			}, 0)

			const totalToken2Volume = allLiquidity.reduce((total, liquidity) => {
				const token2Details = tokenDetailsMap.get(pool.token2.toString()) || null
				const token2Price = token2Details?.price || 0
				return total + (liquidity.amountToken2 * token2Price)
			}, 0)

			const totalToken1VolumeLastDay = lastDayLiquidity.reduce((total, liquidity) => {
				const token1Details = tokenDetailsMap.get(pool.token1.toString()) || null
				const token1Price = token1Details?.price || 0
				return total + (liquidity.amountToken1 * token1Price)
			}, 0)

			const totalToken2VolumeLastDay = lastDayLiquidity.reduce((total, liquidity) => {
				const token2Details = tokenDetailsMap.get(pool.token2.toString()) || null
				const token2Price = token2Details?.price || 0
				return total + (liquidity.amountToken2 * token2Price)
			}, 0)

			const totalToken1VolumeLast7Days = lastSevenDaysLiquidity.reduce((total, liquidity) => {
				const token1Details = tokenDetailsMap.get(pool.token1.toString()) || null
				const token1Price = token1Details?.price || 0
				return total + (liquidity.amountToken1 * token1Price)
			}, 0)

			const totalToken2VolumeLast7Days = lastSevenDaysLiquidity.reduce((total, liquidity) => {
				const token2Details = tokenDetailsMap.get(pool.token2.toString()) || null
				const token2Price = token2Details?.price || 0
				return total + (liquidity.amountToken2 * token2Price)
			}, 0)
			
			return {
				...pool.toObject(),
				token1Details: tokenDetailsMap.get(pool.token1.toString()) || null, // Convert ObjectId to string and get full details including price
				token2Details: tokenDetailsMap.get(pool.token2.toString()) || null, // Convert ObjectId to string and get full details including price
				CountOfTransaction: allLiquidity.length, // Count all transactions
				liquidityDetails: {
					all: {
						records: liquidityWithTokenDetails,
						totalToken1Volume,
						totalToken2Volume,
					},
					last1Day: {
						records: liquidityWithTokenDetails.filter(liquidity =>
							moment(liquidity.createdAt).isAfter(oneDayAgo)
						),
						totalToken1Volume: totalToken1VolumeLastDay,
						totalToken2Volume: totalToken2VolumeLastDay,
					},
					last7Days: {
						records: liquidityWithTokenDetails.filter(liquidity =>
							moment(liquidity.createdAt).isAfter(sevenDaysAgo)
						),
						totalToken1Volume: totalToken1VolumeLast7Days,
						totalToken2Volume: totalToken2VolumeLast7Days,
					},
				
				}
			}
		})

		// Step 4: Respond with pools including token details and categorized liquidity details
		return res.success({
			message: 'Pools retrieved successfully with token details and categorized liquidity details',
			data: poolsWithTokenAndLiquidityDetails,
		})
	} catch (err) {
		return res.badRequest({ err })
	}
}
