/* eslint-disable prefer-const */
/* eslint-disable no-useless-catch */
import { createPublicClient, http } from 'viem'
import { formatUnits } from 'ethers'

import { polygon } from 'viem/chains'

import * as dotenv from 'dotenv'
import SolulabLiquidityTokenAbi from '../abis/PayfundsLiquidity.json'
import TokenAbi from '../abis/token.json'
import PoolAbi from '../abis/poolABI.json'
import RouterAbi from '../abis/routerABI.json'

dotenv.config()

class LiquidityContract {
	private client: any
	private contractAddress: `0x${string}`
	private abi: any
	private tokenABI: any
	private poolABI: any
	private routerABI: any

	constructor() {
		// Initialize the public client
		this.client = createPublicClient({
			chain: polygon,
			transport: http(),
		})

		// Load contract address and ABI
		this.contractAddress = process.env.LIQUIDITY_CONTRACT_ADDRESS as `0x${string}`
		this.abi = SolulabLiquidityTokenAbi
		this.tokenABI = TokenAbi
		this.poolABI = PoolAbi
		this.routerABI = RouterAbi
	}
	private getZero = (decimal) => {
		return ''?.padEnd(decimal, '0')
	}

	async getTokenZero(contractAddress: string) {
		try {
			const result = await this.client.readContract({
				abi: this.poolABI,
				address: contractAddress,
				functionName: 'token0',
			})
			return result
		} catch (error) {
			// console.error('Error calling getReserves:', error)
			return null
		}
	}

	private convertToDecimal = (value = '', decimal) => {
		const strValue = value?.toString()
		if (strValue?.includes('.')) {
			const strarr = strValue.split('.')
			let resStr = `${strarr[0]}${strarr[1]}${this.getZero(+decimal - +strarr[1].length)}`
			return resStr
		} else {
			let resStr = `${value}${this.getZero(+decimal)}`
			return resStr
		}
	}
	// Method to call getAmountsOut
	async getAmountsOut(tkn1Address: string, tkn2Address: string, amount: string, decimal: number) {
		try {
			const result = await this.client.readContract({
				abi: this.routerABI,
				address: this.contractAddress,
				functionName: 'getAmountsOut',
				args: [
					this.convertToDecimal(amount, decimal).toString(),
					[tkn1Address, tkn2Address],
				],
			})
			const rate2 = formatUnits(result[1], decimal)
			return rate2
		} catch (error) {
			console.log(error)
			return null
		}
	}

	// Example of another method: getReserves
	async getReserves(contractAddress: string) {
		try {
			const result = await this.client.readContract({
				abi: this.poolABI,
				address: contractAddress,
				functionName: 'getReserves',
			})
			return result
		} catch (error) {
			// console.error('Error calling getReserves:', error)
			return null
		}
	}

	async getPoolBalance(pairContractAddress: string, walletAddress: string) {
		try {
			const result = await this.client.readContract({
				abi: this.tokenABI,
				address: pairContractAddress,
				functionName: 'balanceOf',
				args: [walletAddress],
			})
			const rate2 = formatUnits(result, 18)
			return rate2
		} catch (error) {
			console.log(error)
			return null
		}
	}
	async getTotalSupply(tokenContractAddress: string) {
		try {
			const result = await this.client.readContract({
				abi: this.tokenABI,
				address: tokenContractAddress,
				functionName: 'totalSupply',
			})
			const rate2 = formatUnits(result, 18)
			return rate2
		} catch (error) {
			console.log(error)
			return null
		}
	}
}

// Export an instance of the class
export const liquidityContract = new LiquidityContract()
