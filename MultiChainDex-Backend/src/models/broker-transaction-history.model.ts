import '@core/declarations'
import { Schema, model as Model, ObjectId } from 'mongoose'
import constant from '@core/constants'

const { ObjectId } = Schema.Types
export interface I_Broker_Transaction_History {
	_broker: ObjectId
	_pool: ObjectId
	_user: ObjectId
	_token: ObjectId
	_brokerTransaction: ObjectId
	amount: number
}

const BrokerTransactionHistorySchema = new Schema<I_Broker_Transaction_History>(
	{
		_broker: { type: ObjectId, ref: constant.MODELS.BROKER },
		_pool: { type: ObjectId, ref: constant.MODELS.POOL },
		_user: { type: ObjectId, ref: constant.MODELS.USER },
		_token: { type: ObjectId, ref: constant.MODELS.TOKEN },
		_brokerTransaction: { type: ObjectId, ref: constant.MODELS.BROKER_TRANSACTION },
		amount: Number,
	},
	{
		timestamps: true,
		versionKey: false,
	}
)

const BrokerTransactionHistoryModel = Model<I_Broker_Transaction_History>(
	constant.MODELS.BROKER_TRANSACTION_HISTORY,
	BrokerTransactionHistorySchema
)

export default BrokerTransactionHistoryModel
