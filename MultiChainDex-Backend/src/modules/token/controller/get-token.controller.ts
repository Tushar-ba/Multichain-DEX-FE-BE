import { Request, Response } from 'express'

export default async function GetAllTokens(req: Request, res: Response) {
	try {
		const { search, _token } = req.query
		const searchStr = search && search.toString() !== '' ? search : ''

		if (_token) {
			// Find the related tokens
			const token = await App.Models.Token.findOne({
				_id: _token,
				isDeleted: false,
				isActive: true,
			})
			if (!token) {
				return res.badRequest({
					message: 'Token not found.',
				})
			}
			const pools = await App.Models.Pool.find({
				isDisabled: false,
				$or: [{ token1: token._id }, { token2: token._id }],
			})
			const relatedTokenIds = pools.map((pool: any) => {
				return pool.token1.equals(token.id) ? pool.token2 : pool.token1
			})

			const relatedTokens = await App.Models.Token.find(
				{
					_id: { $in: relatedTokenIds },
					isDeleted: false,
					isActive: true,
					...(searchStr !== ''
						? {
								$or: [
									{ name: { $regex: searchStr, $options: 'i' } },
									{ ticker: { $regex: searchStr, $options: 'i' } },
								],
						  }
						: {}),
				},
				{
					ticker: 1,
					img: 1,
					name: 1,
					address: 1,
					decimals: 1,
					_id: 1,
					price: 1,
				}
			)
			return res.success({
				message: 'Related Tokens retrieved successfully',
				data: relatedTokens,
			})
		} else {
			const tokens = await App.Models.Token.find({
				isDeleted: false,
				isActive: true,
				...(searchStr !== ''
					? {
							$or: [
								{ name: { $regex: searchStr, $options: 'i' } },
								{ ticker: { $regex: searchStr, $options: 'i' } },
							],
					  }
					: {}),
			})
			const tokenMap = new Map<string, any>()
			const relatedTokenPromises = tokens.map(async (token) => {
				tokenMap.set(token.id, { ...token.toObject(), relatedTokens: [] })
				const pools = await App.Models.Pool.find({
					isDisabled: false,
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
						isDeleted: false,
						isActive: true,
					},
					{
						ticker: 1,
						img: 1,
						name: 1,
						address: 1,
						decimals: 1,
						_id: 1,
						price: 1,
					}
				).exec()
				// console.log(`Related tokens for token ${token.id}:`, relatedTokens)

				tokenMap.get(token.id).relatedTokens = relatedTokens
			})

			await Promise.all(relatedTokenPromises)

			const enrichedTokens = Array.from(tokenMap.values())

			return res.success({
				message: 'Tokens retrieved successfully',
				data: enrichedTokens,
			})
		}
	} catch (err) {
		Logger.error('Error retrieving tokens:', err)
		return res.badRequest({ err })
	}
}
