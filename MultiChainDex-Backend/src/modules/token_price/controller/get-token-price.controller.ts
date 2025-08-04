import { Request, Response } from 'express'
import axios from 'axios'

// Define your CoinGecko API URL
const COINGECKO_API_BASE_URL = 'https://api.coingecko.com/api/v3'
const COINGECKO_API_KEY = process.env.COINGECKO_API_KEY // Ensure this is set correctly

// Constants for CoinGecko IDs
const COINGECKO_CONSTANTS = {
	SLT: 'slt', // Replace with actual CoinGecko ID if different
	WETH: 'weth',
	LINK: 'link',
	USDC: 'usd-coin',
}

// Function to get token prices from CoinGecko
const getTokenPrices = async (): Promise<any> => {
	try {
		const response = await axios.get(`${COINGECKO_API_BASE_URL}/simple/price`, {
			params: {
				ids: Object.values(COINGECKO_CONSTANTS).join(','),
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

		return response.data
	} catch (error) {
		console.error('Error fetching prices:', error)
		return null
	}
}
// Endpoint to get all tokens' prices and historical data
export default async function GetAllTokensPrice(req: Request, res: Response) {
	try {
		// Fetch tokens from your database
		const tokens = await App.Models.TokenPrice.find()

		// Fetch current prices for all tokens
		const prices = await getTokenPrices()
		if (!prices) {
			return res.badRequest({ message: 'Failed to fetch token prices' })
		}


		// Map prices and historical data to tokens
		const tokensWithPrices = tokens.map((token: any, index: number) => {
			const tokenPrice = prices[COINGECKO_CONSTANTS[token.ticker]] || null

			return {
				...token.toObject(),
				price: tokenPrice?.usd || null,
				market_cap: tokenPrice?.usd_market_cap || null,
				volume_24h: tokenPrice?.usd_24h_vol || null,
				price_change_24h: tokenPrice?.usd_24h_change || null,
				last_updated_at: tokenPrice?.last_updated_at || null
			}
		})

		return res.success({
			message: 'Tokens price and historical data retrieved successfully',
			data: tokensWithPrices,
		})
	} catch (err) {
		return res.badRequest({ err })
	}
}
