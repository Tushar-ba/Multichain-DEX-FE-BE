export default async function UpdateTvl() {
	const pools = await App.Models.Pool.find({
		isDisabled: false,
	})
	let tvl = 0
	const poolData = []
	if (pools && pools.length) {
		for (let i = 0; i < pools.length; i++) {
			const pool = pools[i]
			const transaction = await App.Models.Liquidity.findOne({
				type: { $in: ['Add', 'Remove'] },
				pool_id: pool._id,
			}).sort({ createdAt: -1 })
			if (transaction) {
				if (
					transaction.latestReserve1 &&
					transaction.latestReserve2 &&
					transaction.priceToken1 &&
					transaction.priceToken2
				) {
					const latestReserve1 = Number(transaction.latestReserve1)
					const latestReserve2 = Number(transaction.latestReserve2)
					const priceToken1 = Number(transaction.priceToken1)
					const priceToken2 = Number(transaction.priceToken2)

					poolData.push({
						_id: pool._id,
						latestReserve1: latestReserve1,
						latestReserve2: latestReserve2,
						priceToken1: priceToken1,
						priceToken2: priceToken2,
					})

					const poolValue = latestReserve1 * priceToken1 + latestReserve2 * priceToken2
					tvl += poolValue
				}
			}
		}
	}

	await App.Models.TvlHistory.create({
		tvl,
		pools: poolData,
	})

	return true
}
