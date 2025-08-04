import { Request, Response } from 'express'

export default async function GetMyAccountSwapGraph(req: Request, res: Response) {
	try {
        const { timePeriod } = req.query
        const {pool_id} = req.params
        const filterObj:any = {}
        if (timePeriod) {
			switch (timePeriod) {
                case 'y': {
                    const startOfYear = new Date()
                    startOfYear.setMonth(0)  
                    startOfYear.setDate(1)   
                    startOfYear.setHours(0, 0, 0, 0) 
                    filterObj.createdAt = { $gte: startOfYear }
                    break
                }
                case 'm': {
                    const startOfMonth = new Date()
                    startOfMonth.setDate(1) 
                    startOfMonth.setHours(0, 0, 0, 0)
                    filterObj.createdAt = { $gte: startOfMonth }
                    break
                }
                case 'w': {
                    const currentDate = new Date()
                    const dayOfWeek = currentDate.getDay()
                    const startOfWeek = new Date(currentDate)
                    startOfWeek.setDate(currentDate.getDate() - dayOfWeek) 
                    startOfWeek.setHours(0, 0, 0, 0) 
                    filterObj.createdAt = { $gte: startOfWeek }
                    break
                }
                case 'all': {
                    
                    break
                }
                default:
                    break
            }
        }
		
		const transactions = await App.Models.Liquidity.find({ pool_id,accountWalletPublicAddress: req.user?.walletAddress,...filterObj})
        .select('createdAt amountToken1 amountToken2')
        .sort({ createdAt: 1 })  
    const tok1graph = transactions.map(txn => ({
        x: txn.createdAt,  
        y: txn.amountToken1
    }))
    
    const token2graph = transactions.map(txn => ({
        x: txn.createdAt,  
        y: txn.amountToken2
    }))

    
    return res.success({
        message: 'account analytics swap graph retrieved successfully',
        data: { tok1graph, token2graph },
    })
	} catch (err) {
		return res.badRequest({ err })
	}
}
