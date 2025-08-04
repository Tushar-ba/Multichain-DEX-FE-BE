import '@core/declarations'
import { Schema, model as Model, ObjectId } from 'mongoose'
import constant from '@core/constants'

const { ObjectId } = Schema.Types
export interface I_Broker_Transaction {
	_broker: ObjectId
	_pool: ObjectId
	_token: ObjectId
	totalAmount: number
	availableAmount: number
	requestedAmount: number
	withdrawnAmount: number
}

const BrokerTransactionSchema = new Schema<I_Broker_Transaction>(
	{
		_broker: { type: ObjectId, ref: constant.MODELS.BROKER },
		_pool: { type: ObjectId, ref: constant.MODELS.POOL },
		_token: { type: ObjectId, ref: constant.MODELS.TOKEN },
		totalAmount: { type: Number, default: 0 },
		availableAmount: { type: Number, default: 0 },
		requestedAmount: { type: Number, default: 0 },
		withdrawnAmount: { type: Number, default: 0 },
	},
	{
		timestamps: true,
		versionKey: false,
	}
)

const BrokerTransactionModel = Model<I_Broker_Transaction>(
	constant.MODELS.BROKER_TRANSACTION,
	BrokerTransactionSchema
)

export default BrokerTransactionModel
