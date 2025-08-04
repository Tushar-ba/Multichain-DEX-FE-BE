import joi from 'joi'

export const TokenInfoDTO = joi.object({
  contractAddress: joi.string().required(),
  symbol: joi.string().required(),
  decimals: joi.number().default(18),
  isNative: joi.boolean().default(false),
  chainId: joi.number().required(),
  lastKnownBalance: joi.string().optional(),
  lastUpdated: joi.date().optional()
})

export const WalletAddressDTO = joi.object({
  address: joi.string().required(),
  label: joi.string().optional(),
  isPrimary: joi.boolean().default(false),
  tokens: joi.array().items(TokenInfoDTO).default([]),
  chainId: joi.number().required(),
  network: joi.string().required()
})

export const CreateUserDTO = joi.object({
  walletAddress: joi.string().optional(), // Keeping for backward compatibility
  wallets: joi.array()
    .items(
      joi.object().length(1).pattern(
        joi.string(), joi.string().trim()
      )
    )
    .optional()
    .default([]),
  walletId: joi.string().optional(),
  referralCode: joi.string().optional(),

})


export const MultiFactorDTO = joi.object({
	otp: joi.number().required(),
})

export const VerifyMultiFactorDTO = joi.object({
	walletAddress: joi.string().required(),
	otp: joi.number().required(),
})

export const RecoverMultiFactorDTO = joi.object({
	walletAddress: joi.string().required(),
	recoveryCode: joi.string().required(),
})

export const MultiFactorWalletAddressesDTO = joi.object({
	walletAddresses: joi.array().required(),
})

// Add this to your existing dto file
export const UpdateTokenDTO = joi.object({
  tokens: joi.array().items(
      joi.object({
          ticker: joi.string().required(),
          contract: joi.string(),
          walletAddress: joi.string().required(),
          network: joi.string().required(),
          chainId: joi.number().optional(),
          decimals: joi.number().default(18),
          isNative: joi.boolean().default(false),
          lastKnownBalance: joi.string().optional()
      })
  ).min(1).optional()
})

