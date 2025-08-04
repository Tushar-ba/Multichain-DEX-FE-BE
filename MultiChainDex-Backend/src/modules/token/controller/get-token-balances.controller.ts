import '@core/declarations'
import requestValidator from '@helpers/request-validator.helper'
import { Request, Response } from 'express'
import { GetTokenBalancesDTO } from '../dto/index'
import { ethers } from 'ethers'

export default async function GetTokenBalances(req: Request, res: Response) {
	// Validate request
	const error = await requestValidator(GetTokenBalancesDTO, req.body)
	if (error) {
		return res.unprocessableEntity({ message: error })
	}

	const { address, tokens } = req.body

	console.log('GetTokenBalances called with:', { address, tokensCount: tokens.length });
	console.log('Available RPC URLs:', Object.keys(App.Config.WEB3_PROVIDER_URLS));

	try {
		const balances: { [key: string]: string } = {}

		// Process each token
		for (const token of tokens) {
			try {
				console.log(`Processing token: ${token.symbol} (${token.address}) on chain ${token.chainId}`);
				
				let balance = "0.00"

				// Get RPC URL for this chain
				const rpcUrl = App.Config.WEB3_PROVIDER_URLS[token.chainId] || App.Config.WEB3_PROVIDER_URL;
				console.log(`Using RPC URL: ${rpcUrl}`);
				
				const provider = new ethers.JsonRpcProvider(rpcUrl)

				// Check if it's a native token (ETH, MATIC, BNB, AVAX, etc.)
				const isNativeToken = token.symbol === 'ETH' || token.symbol === 'MATIC' || 
									token.symbol === 'BNB' || token.symbol === 'AVAX' || 
									token.symbol === 'ARB' || token.address === '0x0000000000000000000000000000000000000000';

				if (isNativeToken) {
					// For native tokens, get balance from the network
					console.log(`Fetching native balance for ${token.symbol}`);
					const nativeBalance = await provider.getBalance(address)
					balance = ethers.formatEther(nativeBalance)
					console.log(`Native balance for ${token.symbol}: ${balance}`);
				} else {
					// For ERC20 tokens, use balanceOf function
					console.log(`Fetching ERC20 balance for ${token.symbol} at ${token.address}`);
					const tokenContract = new ethers.Contract(
						token.address,
						[
							'function balanceOf(address owner) view returns (uint256)',
							'function decimals() view returns (uint8)'
						],
						provider
					)
					
					// Get token balance using balanceOf
					const tokenBalance = await tokenContract.balanceOf(address)
					
					// Get token decimals
					let decimals = token.decimals
					try {
						decimals = await tokenContract.decimals()
					} catch (e) {
						// Use provided decimals if contract call fails
						decimals = token.decimals || 18
					}
					
					balance = ethers.formatUnits(tokenBalance, decimals)
					console.log(`ERC20 balance for ${token.symbol}: ${balance} (decimals: ${decimals})`);
				}

				balances[token.address] = parseFloat(balance).toFixed(4)
			} catch (error) {
				console.error(`Error fetching balance for token ${token.symbol} (${token.address}):`, error)
				// Return 0.00 on error
				balances[token.address] = "0.00"
			}
		}

		console.log('Final balances:', balances);
		return res.success({
			data: balances
		})
	} catch (error) {
		console.error('Error in GetTokenBalances:', error)
		return res.internalServerError({ message: 'Failed to fetch token balances' })
	}
} 