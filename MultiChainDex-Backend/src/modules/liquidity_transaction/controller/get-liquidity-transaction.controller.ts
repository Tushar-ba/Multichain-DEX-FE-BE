import { Request, Response } from 'express';

export default async function GetAllTransactions(req: Request, res: Response) {
    try {
        const tokens = await App.Models.Liquidity.find();

        return res.success({
            message: 'liquidity retrieved successfully',
            data: tokens
        });
    } catch (err) {
        return res.badRequest({ err });
    }
}
