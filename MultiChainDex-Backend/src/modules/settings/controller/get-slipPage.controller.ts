import { Request, Response } from 'express'

export default async function GetSlippage(req: Request, res: Response) {
    try {
        const {type} = req.query

        const strType = type && type.toString() !== '' ? type.toString() : 'swap'
        const tokens = await App.Models.Setting.findOne({
            walletAddress:req.user?.walletAddress,
            type:strType
        })

        return res.success({
            message: 'Slippage retrieved successfully',
            data: tokens
        })
    } catch (err) {
        return res.badRequest({ err })
    }
}
