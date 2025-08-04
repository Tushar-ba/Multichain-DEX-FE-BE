import Config, { ConfigInterface } from '@config'
import { Logger } from './logger'
import { GenerateCallableMessages } from './utils'
import messages from '../response-messages'
import notificationMessages from '../notification-messages'

// Database Models
import PoolModel from '@models/pool.model'
import TokenModel from '@models/token.model'
import TransactionModel from '@models/transaction.model'
import LiquidityTransactionModel from '@models/liquidity.model'
import TokenPriceModel from '@models/token_price.model'
import MarketValueModel from '@models/market_value.model'
import UserModel from '@models/user.model'
import SettingModel from '@models/setting.model'
import ActivityModel from '@models/activity.model'
import AlertModel from '@models/alert.model'
import SubscribedAssetModel from '@models/subscribed-assets.model'
import FCMModel from '@models/fcm.model'
import PoolPriceModel from '@models/pool-price.model'
import NotificationModel from '@models/notification.model'
import TvlHistoryModel from '@models/tvl-history.model'
import BrokerModel from '@models/broker.model'
import BrokerTransactionModel from '@models/broker-transaction.model'
import BrokerTransactionHistoryModel from '@models/broker-transaction-history.model'
import BrokerWithdrawalModel from '@models/broker-withdrawal.model'
import WalletTransactionModel from '@models/walletTxns'

const config: ConfigInterface = Config()
// Export Global Variables
export const Global: any = global
Global.Logger = Logger
Global.App = {
	Config: config,
	Message: GenerateCallableMessages(messages),
	Notification: GenerateCallableMessages(notificationMessages),
	Models: {
		Pool: PoolModel,
		Token: TokenModel,
		Transaction: TransactionModel,
		Liquidity: LiquidityTransactionModel,
		TokenPrice: TokenPriceModel,
		MarketValue: MarketValueModel,
		User: UserModel,
		Setting: SettingModel,
		Activity: ActivityModel,
		ALERT: AlertModel,
		SUBSCRIBED_ASSETS: SubscribedAssetModel,
		FCM: FCMModel,
		POOL_PRICE: PoolPriceModel,
		Notification: NotificationModel,
		TvlHistory: TvlHistoryModel,
		Broker: BrokerModel,
		BrokerTransaction: BrokerTransactionModel,
		BrokerTransactionHistory: BrokerTransactionHistoryModel,
		BrokerWithdrawal: BrokerWithdrawalModel,
		WalletTransaction:WalletTransactionModel
	},
}
