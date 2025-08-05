import '@core/declarations'
import requestValidator from '@helpers/request-validator.helper'
import { Request, Response } from 'express'
import { GetTokenBalancesDTO } from '../dto/index'
import { ethers } from 'ethers'

export default async function GetTokenBalances(req: Request, res: Response) {
	// Validate request
	const error = await requestValidator(GetTokenBalancesDTO, req.body)
	if (error) {
		console.error('Validation error:', error);
		return res.unprocessableEntity({ message: error })
	}

	const { address, tokens } = req.body

	console.log('GetTokenBalances called for:', tokens.length, 'tokens');
	console.log('Wallet address:', address);
	console.log('Chain ID:', tokens[0]?.chainId);

	if (!address || !tokens || tokens.length === 0) {
		console.error('Invalid request: missing address or tokens');
		return res.badRequest({ message: 'Address and tokens are required' });
	}

	try {
		const balances: { [key: string]: string } = {}

		// Process each token
		for (const token of tokens) {
			try {
				console.log(`Processing token: ${token.symbol} (${token.address}) on chain ${token.chainId}`);
				
				let balance = "0.00"

				// Get RPC URL for this chain
				const rpcUrl = App.Config.WEB3_PROVIDER_URLS[token.chainId] || App.Config.WEB3_PROVIDER_URL;
				console.log(`Using RPC URL for chain ${token.chainId}:`, rpcUrl);
				
				if (!rpcUrl) {
					console.error(`No RPC URL found for chain ID: ${token.chainId}`);
					balances[token.address] = "0.00";
					continue;
				}

				const provider = new ethers.JsonRpcProvider(rpcUrl)

				// Check if it's a native token (ETH, MATIC, BNB, AVAX, etc.)
				const isNativeToken = token.symbol === 'ETH' || token.symbol === 'MATIC' || 
									token.symbol === 'BNB' || token.symbol === 'AVAX' || 
									token.symbol === 'ARB' || token.address === '0x0000000000000000000000000000000000000000';

				console.log(`Token ${token.symbol} is native:`, isNativeToken);

				if (isNativeToken) {
					// For native tokens, get balance from the network
					console.log(`Fetching native balance for ${token.symbol}`);
					const nativeBalance = await provider.getBalance(address)
					balance = ethers.formatEther(nativeBalance)
					console.log(`Native balance for ${token.symbol}:`, balance);
				} else {
					// For ERC20 tokens, use balanceOf function
					console.log(`Fetching ERC20 balance for ${token.symbol}`);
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
						console.warn(`Failed to get decimals for ${token.symbol}, using provided value:`, token.decimals);
						decimals = token.decimals || 18
					}
					
					balance = ethers.formatUnits(tokenBalance, decimals)
					console.log(`ERC20 balance for ${token.symbol}:`, balance, `(decimals: ${decimals})`);
				}

				balances[token.address] = parseFloat(balance).toFixed(4)
				console.log(`Final balance for ${token.symbol}:`, balances[token.address]);
			} catch (error) {
				console.error(`Error fetching balance for token ${token.symbol} (${token.address}):`, error)
				// Return 0.00 on error
				balances[token.address] = "0.00"
			}
		}

		console.log('Final balances object:', balances);
		return res.success({
			data: balances
		})
	} catch (error) {
		console.error('Error in GetTokenBalances:', error)
		return res.internalServerError({ message: 'Failed to fetch token balances' })
	}
} 