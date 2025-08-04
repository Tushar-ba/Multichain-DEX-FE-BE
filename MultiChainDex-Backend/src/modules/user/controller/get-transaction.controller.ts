import { Request, Response } from 'express';

export default async function GetAllTransactions(req: Request, res: Response) {
    try {
        const tokens = await App.Models.Transaction.find();

        return res.success({
            message: 'Tokens retrieved successfully',
            data: tokens
        });
    } catch (err) {
        console.log(err);
        return res.badRequest({ err });
    }
}
