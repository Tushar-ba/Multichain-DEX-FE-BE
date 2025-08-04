import { Request, Response } from 'express';

export default async function GetAllTokens(req: Request, res: Response) {
    try {
        const MarketValue = await App.Models.MarketValue.find().sort({ createdAt: 1 });

        return res.success({
            message: 'MarketValue retrieved successfully',
            data: MarketValue
        });
    } catch (err) {
        return res.badRequest({ err });
    }
}
