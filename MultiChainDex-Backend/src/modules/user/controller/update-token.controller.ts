import { Request, Response } from 'express'
import requestValidator from '@helpers/request-validator.helper'
import { UpdateTokenDTO } from '../dto'


export default async function UpdateToken(req: Request, res: Response) {
    // Validate request body
    const error = await requestValidator(UpdateTokenDTO, req.body)
    if (error) {
        return res.unprocessableEntity({ message: error })
    }

    // Get tokens array from request body
    const { tokens } = req.body
    
    if (!tokens || !Array.isArray(tokens) || tokens.length === 0) {
        return res.badRequest({
            message: 'Tokens array is required and cannot be empty',
        })
    }

    try {
        // Process each token
        const user = await App.Models.User.findOne({
            _id: req.user._id
        })

        if (!user) {
            return res.badRequest({
                message: 'User not found.',
            })
        }
        for (const token of tokens) {
            const { walletAddress, network, ticker, contract, chainId, decimals, isNative, lastKnownBalance } = token
            
            if (!walletAddress || !network || !ticker) {
                return res.badRequest({
                    message: 'Each token must have walletAddress, network, contract, ticker, and specified',
                })
            }

            // Find the user with the specified wallet address
            

            // Find the wallet index that matches the token's network and chainId
            const walletIndex = user.wallets.findIndex(
                wallet => wallet.address.toLowerCase() === walletAddress.toLowerCase() && 
                         wallet.network.toLowerCase() === network.toLowerCase()
            )

            // Process the token to add
            const processedToken = {
                contractAddress: contract,
                symbol: ticker,
                decimals: decimals || 18,
                isNative: (isNative || !contract ) || false,
                
                lastKnownBalance: lastKnownBalance,
                lastUpdated: new Date()
            }

            if (walletIndex === -1) {
                // If no matching wallet found, create a new wallet entry
                user.wallets.push({
                    address: walletAddress.toLowerCase(),
                    network: network.toLowerCase(),
                    chainId: chainId,
                    isPrimary: user.wallets.length === 0, // First wallet is primary
                    tokens: [processedToken]
                })
            } else {
                // Check if token already exists in the wallet
                const tokenIndex = user.wallets[walletIndex].tokens.findIndex(
                    t => t?.contractAddress?.toLowerCase() === contract?.toLowerCase()
                )

                if (tokenIndex !== -1) {
                    // Update existing token
                    user.wallets[walletIndex].tokens[tokenIndex] = {
                        ...user.wallets[walletIndex].tokens[tokenIndex],
                        ...processedToken
                    }
                } else {
                    // Add new token
                    user.wallets[walletIndex].tokens.push(processedToken)
                }
            }

            // Save the updated user document
            await user.save()
        }

        return res.success({
            message: 'Tokens updated successfully',
            data: {
                tokensCount: tokens.length
            }
        })
    } catch (error) {
        console.error('Error updating tokens:', error)
        return res.internalServerError({
            message: 'An error occurred while updating tokens',
            error: error.message
        })
    }
}