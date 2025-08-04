import axios from "axios";
const COINGECKO_API_BASE_URL = 'https://api.coingecko.com/api/v3'

export const updateAllTickersIds = async (): Promise<void> => {
	try {
		const tokens = await App.Models.Token.find({
			isUnRegistered: false,
			$or: [{ tickerId: { $exists: false } }, { tickerId: null }],
		})
        console.log(tokens)
		if (tokens.length > 0) {
			const response = await axios.get(`${COINGECKO_API_BASE_URL}/coins/list`)
			const coins = response.data as { id: string; symbol: string; name: string }[]

            for (const token of tokens) {
                const coin = coins.find((coin) => coin.symbol.toLowerCase() === token.ticker.toLowerCase())
                
                if (coin) {
                 
                  token.tickerId = coin.id
            
                 
                  await token.save()
                }else{
					token.isUnRegistered = true
					await token.save()
				}
              }
		}
		
	} catch (error) {
		console.log(error)
	}
}
