import { Request, Response } from 'express';
import requestValidator from '@helpers/request-validator.helper';
import { CreatePoolDTO } from '../dto';

export default async function CreatePool(req: Request, res: Response) {
    // Validate request body
    const error = await requestValidator(CreatePoolDTO, req.body);
    if (error) {
        return res.unprocessableEntity({ message: error });
    }

    // Destructure data from request body
    const { poolName, poolDetails, pairContract, token1, token2, } = req.body;
    
    // Create a new pool record
    try {
        const pool = await App.Models.Pool.create({
            poolName,
            poolDetails,
            pairContract, 
            token1, 
            token2,
        });

        return res.success({
            message: 'Pool created successfully',
            data: pool
        });
    } catch (err) {
        return res.badRequest({err})
    }
}
