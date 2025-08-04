import { Request, Response } from 'express'
import requestValidator from '@helpers/request-validator.helper'
import { CreateUserDTO } from '../dto'
import jwt from '@helpers/jwt'
import databaseService from '@helpers/database-factory.helper'

export default async function CreateUser(req: Request, res: Response) {
	// Validate request body
	const error = await requestValidator(CreateUserDTO, req.body)
	if (error) {
		return res.unprocessableEntity({ message: error })
	}

	const { isBrowser } = req

	// Destructure data from request body
	const walletAddress = req.body.walletAddress?.toLowerCase()
	const referralCode = req.body.referralCode

	
	const walletsInput = req.body.wallets || []
	let wallets: any[] = []
	
	if (Array.isArray(walletsInput) && walletsInput.length > 0) {
	  wallets = walletsInput.map((entry: Record<string, string>) => {
		const [network, address] = Object.entries(entry)[0] // only one key-value per object
		const lower = address.toLowerCase()
		return {
		  address: lower,
		  network: network.toLowerCase(),
		  isPrimary: lower === walletAddress,
		  tokens: [],
		  chainId: req.body.chainId || 1,
		}
	  })
	
	  // Ensure walletAddress is included as primary
	  const hasPrimary = wallets.some((w) => w.address === walletAddress)
	  if (!hasPrimary && walletAddress) {
		wallets.unshift({
		  address: walletAddress,
		  network: req.body.network || 'ethereum',
		  isPrimary: true,
		  tokens: [],
		  chainId: req.body.chainId || 1,
		})
	  }
	} else {
	  // If no wallet array provided, fall back to just walletAddress
	  wallets = [
		{
		  address: walletAddress,
		  network: req.body.network || 'ethereum',
		  isPrimary: true,
		  tokens: [],
		  chainId: req.body.chainId || 1,
		},
	  ]
	}

	// Ensure walletAddress is provided
	if (!walletAddress) {
		return res.badRequest({
			message: 'Wallet address is required',
		})
	}

	try {
		// Prepare wallet data
		let newWallets = []

		if (wallets && wallets.length > 0) {
			// Process provided wallets array
			newWallets = wallets.map((wallet) => ({
				...wallet,
				address: wallet.address.toLowerCase(),
				// Set isPrimary based on whether this wallet matches the walletAddress
				isPrimary: wallet.address.toLowerCase() === walletAddress.toLowerCase(),
			}))

			// Check if walletAddress exists in the wallets array
			const primaryWalletExists = newWallets.some(
				(w) => w.address.toLowerCase() === walletAddress.toLowerCase()
			)

			// If walletAddress is not in the wallets array, add it as the primary wallet
			if (!primaryWalletExists) {
				newWallets.unshift({
					address: walletAddress,
					isPrimary: true,
					tokens: [],
					chainId: req.body.chainId || 1, // Default to Ethereum mainnet if not specified
					network: req.body.network || 'ethereum',
				})
			}
		} else {
			// No wallets array provided, create one with walletAddress as primary
			newWallets = [
				{
					address: walletAddress,
					isPrimary: true,
					tokens: [],
					chainId: req.body.chainId || 1,
					network: req.body.network || 'ethereum',
				},
			]
		}

		// Check if user already exists with the primary wallet address
		const existingUser = await App.Models.User.findOne({
			$or: [
				{ walletAddress: databaseService.exactCaseInsensitiveSearchObj(walletAddress) },
				{ 'wallets.address': databaseService.exactCaseInsensitiveSearchObj(walletAddress) },
			],
		})

		if (existingUser) {
			// User exists - check if we need to add new wallets
			let userUpdated = false

			// If user doesn't have wallets array yet (legacy user), initialize it
			if (!existingUser.wallets || existingUser.wallets.length === 0) {
				existingUser.wallets = [
					{
						address: existingUser.walletAddress.toLowerCase(),
						isPrimary: true,
						tokens: [],
						chainId: 1, // Default
						network: 'ethereum', // Default
					},
				]
				userUpdated = true
			}

			// Ensure the walletAddress is marked as primary
			let primaryWalletExists = false
			for (let i = 0; i < existingUser.wallets.length; i++) {
				if (existingUser.wallets[i].address.toLowerCase() === walletAddress.toLowerCase()) {
					if (!existingUser.wallets[i].isPrimary) {
						existingUser.wallets[i].isPrimary = true
						userUpdated = true
					}
					primaryWalletExists = true
				} else if (existingUser.wallets[i].isPrimary) {
					// Ensure other wallets are not primary
					existingUser.wallets[i].isPrimary = false
					userUpdated = true
				}
			}

			// If walletAddress is not in existing wallets, add it
			if (!primaryWalletExists) {
				existingUser.wallets.push({
					address: walletAddress,
					isPrimary: true,
					tokens: [],
					chainId: req.body.chainId || 1,
					network: req.body.network || 'ethereum',
				})
				userUpdated = true
			}

			// Add any new wallets from the request that don't already exist
			const existingWalletAddresses = existingUser.wallets.map((w) => w.address.toLowerCase())

			for (const newWallet of newWallets) {
				if (!existingWalletAddresses.includes(newWallet.address.toLowerCase())) {
					// This is a new wallet - add it to the user (not as primary)
					existingUser.wallets.push({
						...newWallet,
						isPrimary: false, // Ensure it's not primary
					})
					userUpdated = true
				} else if (newWallet.tokens && newWallet.tokens.length > 0) {
					// Wallet exists - update tokens if needed
					const existingWalletIndex = existingUser.wallets.findIndex(
						(w) => w.address.toLowerCase() === newWallet.address.toLowerCase()
					)

					const existingTokenAddresses = existingUser.wallets[
						existingWalletIndex
					].tokens.map((t) => t.contractAddress.toLowerCase())

					for (const newToken of newWallet.tokens) {
						if (
							!existingTokenAddresses.includes(newToken.contractAddress.toLowerCase())
						) {
							existingUser.wallets[existingWalletIndex].tokens.push(newToken)
							userUpdated = true
						}
					}
				}
			}

			// Always ensure walletAddress field is set to the primary wallet
			if (existingUser.walletAddress.toLowerCase() !== walletAddress.toLowerCase()) {
				existingUser.walletAddress = walletAddress
				userUpdated = true
			}

			// Save changes if user was updated
			if (userUpdated) {
				await existingUser.save()
			}

			if (!isBrowser) {
				// Check if multifactor is enabled
				if (existingUser.multiFactor?.isEnable) {
					return res.success({
						message: 'Two factor authentication is required.',
						data: { isMultiFactor: true },
					})
				}
			}

			const token = await jwt.GenerateToken({
				_id: existingUser._id.toString(),
			})

			return res.success({
				message: userUpdated
					? 'User updated with new wallet information'
					: 'User already exists',
				data: {
					token,
					...existingUser._doc,
					recordExist: true,
					isMultiFactor: false,
					walletsAdded: userUpdated,
				},
			})
		}

		// User doesn't exist - create new user
		// Check the referral code of broker
		let brokerId = null
		if (referralCode) {
			const broker = await App.Models.Broker.findOne({ referralCode, isDeleted: false })
			if (!broker) {
				return res.badRequest({
					message: 'This referral code does not exist.',
				})
			}
			brokerId = broker._id
		}

		// Create user with the walletAddress as primary and any additional wallets
		const user = await App.Models.User.create({
			walletAddress: walletAddress,
			wallets: newWallets,
			accountTypeCode: req.body.accountTypeCode,
			_broker: brokerId || undefined,
			brokerRegisteredAt: brokerId ? new Date() : undefined,
		})

		const newToken = await jwt.GenerateToken({
			_id: user._id.toString(),
		})

		return res.success({
			message: 'User created successfully',
			data: { token: newToken, ...user._doc, isMultiFactor: false },
		})
	} catch (err) {
		console.error('Error creating/updating user:', err)
		return res.internalServerError({ err })
	}
}
