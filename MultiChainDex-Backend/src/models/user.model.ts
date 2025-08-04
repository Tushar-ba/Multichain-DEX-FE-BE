import '@core/declarations'
import { Schema, model as Model, ObjectId } from 'mongoose'
import constant from '@core/constants'

export interface ITokenInfo {
	contractAddress: string;
	symbol: string;
	decimals: number;
	isNative: boolean;
	chainId: number;
	lastKnownBalance?: string;
	lastUpdated?: Date;
  }
  
  export interface IWalletAddress {
	address: string;
	label?: string;
	isPrimary: boolean;
	tokens: ITokenInfo[];
	chainId: number;
	network: string;
  }

export interface I_User {
	walletAddress: string
	wallets: IWalletAddress[];
	accountTypeCode: string
	_broker?: ObjectId
	multiFactor: {
		isEnable: boolean
		recoveryCode: string
		googleAuthenticator: {
			secretKey: string
		}
	}
	brokerRegisteredAt: Date
}
const TokenInfoSchema = new Schema<ITokenInfo>({
	contractAddress: {
	  type: String,
	//   required: true
	},
	symbol: {
	  type: String,
	//   required: true
	},
	decimals: {
	  type: Number,
	  default: 18
	},
	isNative: {
	  type: Boolean,
	  default: false
	},
	chainId: {
	  type: Number,
	  
	},
	lastKnownBalance: String,
	lastUpdated: Date
  }, { _id: false });
  
  const WalletAddressSchema = new Schema<IWalletAddress>({
	address: {
	  type: String,
	},
	label: String,
	isPrimary: {
	  type: Boolean,
	  default: false
	},
	tokens: [TokenInfoSchema],
	chainId: {
	  type: Number,
	 
	},
	network: {
	  type: String,
	 
	}
  }, { _id: false });


const UserSchema = new Schema<I_User>(
	{
		walletAddress: {
			type: String,
		},
		wallets: {
			type: [WalletAddressSchema],
			default: []
		  },	  
		accountTypeCode: {
			type: String,
			enum: constant.ACCOUNT_TYPE,
			default: constant.ACCOUNT_TYPE[0],
		},
		_broker: {
			type: Schema.Types.ObjectId,
			ref: constant.MODELS.BROKER,
		},
		multiFactor: {
			isEnable: {
				type: Boolean,
				default: false,
			},
			recoveryCode: String,
			googleAuthenticator: {
				secretKey: String,
			},
		},

		brokerRegisteredAt: Date,
	},
	{
		timestamps: true,
		versionKey: false,
	}
)

const UserModel = Model<I_User>(constant.MODELS.USER, UserSchema)



UserSchema.index({ walletAddress: 1 })
UserSchema.index({ 'wallets.address': 1 })

export default UserModel
