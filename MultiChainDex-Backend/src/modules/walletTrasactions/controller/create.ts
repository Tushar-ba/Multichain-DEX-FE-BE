import { Request, Response } from 'express'
import { createWalletTransactionDto } from '../dto'
import requestValidator from '@helpers/request-validator.helper'

export default async function CreateWalletTransaction(req: Request, res: Response) {
    try {
        const error = await requestValidator(createWalletTransactionDto, req.body)
            if (error) {
                return res.unprocessableEntity({ message: error })
            }
            const _user = req.user._id

        const token = await App.Models.Token.findOne({
            address: req.body.contractAddress
        })
        const walletTransaction = await App.Models.WalletTransaction.create({...req.body,_user, _token: token?._id ?? null})
        
        return res.success({
            message: 'Wallet transaction created successfully',
            data: walletTransaction,
        })
    } catch (err) {
        return res.badRequest({ err })
    }
}
