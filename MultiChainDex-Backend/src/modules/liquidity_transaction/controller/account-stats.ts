import { Request, Response } from 'express'

export default async function GetMyAccountStats(req: Request, res: Response) {
	try {
		const [stats] = await App.Models.Liquidity.aggregate([
			{
				$match: {
					accountWalletPublicAddress: req.user?.walletAddress,
				},
			},
			{
				$lookup: {
					from: 'tokens',
					localField: 'token1',
					foreignField: '_id',
					as: 'token1',
				},
			},
			{
				$lookup: {
					from: 'tokens',
					localField: 'token2',
					foreignField: '_id',
					as: 'token2',
				},
			},
			{
				$unwind: '$token1',
			},
			{
				$unwind: '$token2',
			},
			{
				$facet: {
                    walletTotalValueLocked: [{
                        $match:{
                            type: 'Add'
                        }
                    },
						{
							$group: {
								_id: '$accountWalletPublicAddress',
								totalValue: {
									$sum: {
										$add: [
											{ $multiply: ['$amountToken1', '$token1.price'] },
											{ $multiply: ['$amountToken2', '$token2.price'] },
										],
									},
								},
							},
						},
                        {
                            $project: {
                                totalValue: { $ifNull: ['$totalValue', 0] }
                            }
                        }
						
					],
					totalSwaps: [
                        { $match: { type: 'Swap' } },
                        {
                            $group: {
                                _id: null,
                                count: { $sum: 1 }
                            }
                        },
                        {
                            $project: {
                                count: { $ifNull: ['$count', 0] }
                            }
                        }
                    ],
					totalSwapVolume: [
						{ $match: { type: 'Swap' } },
						{
							$group: {
								_id: null,
								totalAmount: {
									$sum: {
										$add: [
											{ $multiply: ['$amountToken1', '$token1.price'] },
											{ $multiply: ['$amountToken2', '$token2.price'] },
										],
									},
								},
							},
						},
                        {
                            $project: {
                                totalAmount: { $ifNull: ['$totalAmount', 0] }
                            }
                        }
					],
					totalFeesPaid: [
                        { $match: { type: 'Swap' } },
                        {
                            $project: {
                                feeToken1: {
                                    $ifNull: [{ $multiply: [0.003, '$amountToken1', { $arrayElemAt: ['$token1Details.price', 0] }] }, 0],
                                },
                                feeToken2: {
                                    $ifNull: [{ $multiply: [0.003, '$amountToken2', { $arrayElemAt: ['$token2Details.price', 0] }] }, 0],
                                },
                            },
                        },
                        {
                            $group: {
                                _id: null,
                                totalFees: { $sum: { $add: ['$feeToken1', '$feeToken2'] } },
                            },
                        },
                        {
                            $project: {
                                totalFees: { $ifNull: ['$totalFees', 0] },
                            },
                        },
                        {
                            $unionWith: {
                                coll: 'liquidity',
                                pipeline: [
                                    {
                                        $match: { type: 'Swap' },
                                    },
                                    {
                                        $count: 'count',
                                    },
                                ],
                            },
                        },
                    ],
					numberOfPoolsPositioned: [
						{
							$match: {
								type: 'Add',
							},
						},
						{ $group: { _id: '$pool_id' } },
						{ $count: 'count' },
					],
					
					averageAPR: [
                        {

                            $match:{
                                type: 'Add'
                            }
                        },
						{
							$group: {
								_id: null,
								avgAPR: { $avg: '$poolToken' },
							},
						},
                        {
                            $project: {
                                avgAPR: { $ifNull: ['$avgAPR', 0] },
                            },
                        },
					],
				},
			},
		])

		return res.success({
			message: 'account analytics retrieved successfully',
			data: stats,
		})
	} catch (err) {
		return res.badRequest({ err })
	}
}
