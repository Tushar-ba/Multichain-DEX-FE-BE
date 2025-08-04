import { Request, Response } from 'express';
import requestValidator from '@helpers/request-validator.helper';
import { CreatePoolTokenDTO } from '../dto';
import AlchemyHelper from '@helpers/alchemy.helper'; // Update import path as needed

export default async function CreateTokenPool(req: Request, res: Response) {
    // Validate request body
    const error = await requestValidator(CreatePoolTokenDTO, req.body);
    if (error) {
        return res.unprocessableEntity({ message: error });
    }
 
    // Destructure data from request body
    let { pairContract, token1_Address, token2_Address, transactionHash } = req.body;

    const alchemyHelper = new AlchemyHelper('POLYGON'); // Use appropriate network

    try {
        // Check if both tokens exist in the Token model
        const token1Details = await App.Models.Token.findOne({ address: token1_Address });
        const token2Details = await App.Models.Token.findOne({ address: token2_Address });
        
        const missingTokens = [];
        if (!token1Details) {
            missingTokens.push(token1_Address);
        }
        if (!token2Details) {
            missingTokens.push(token2_Address);
        }
        if (missingTokens.length > 0) {
            return res.badRequest({
                message: `The following token addresses do not exist: ${missingTokens.join(
                    ', '
                )}. Please create these tokens before creating a pool.`,
            });
        }

        // Check and create pairContract address if not provided
        if (!pairContract) {
            if (transactionHash) {
                // Attempt to get the pair contract from the transaction receipt
                const { isSuccess, data } = await alchemyHelper.getPair(transactionHash);
                if (isSuccess && data) {
                    pairContract = data;
                } else {
                    return res.badRequest({
                        message: 'Could not extract pairContract from transaction.',
                    });
                }
			}
            // } else {
            //     // Attempt to get the pair contract using token addresses
            //     const { isSuccess, data } = await alchemyHelper.getPairContractAddress(token1_Address, token2_Address);
            //     if (isSuccess && data) {
            //         pairContract = data;
            //     } else {
            //         return res.badRequest({
            //             message: `Could not find or create pairContract for tokens: ${token1_Address} and ${token2_Address}.`,
            //         });
            //     }
            // }
        }

        const poolName = `${token1Details.ticker}/${token2Details.ticker}`;

        // Create a new pool record with token
        const pool = await App.Models.Pool.create({
            poolName: poolName,
            pairContract,
            token1: token1Details._id,
            token2: token2Details._id,
            token1_Address,
            token2_Address,
            transactionHash,
        });

        return res.success({
            message: 'Pool Token created successfully',
            data: pool,
        });
    } catch (err) {
        console.log(err, 'errr');
        return res.badRequest({ message: 'An error occurred while creating the pool', error: err.message });
    }
}
