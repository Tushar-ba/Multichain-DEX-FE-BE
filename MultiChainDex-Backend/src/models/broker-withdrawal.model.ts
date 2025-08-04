import '@core/declarations'
import { Schema, model as Model, ObjectId } from 'mongoose'
import constant from '@core/constants'

const { ObjectId } = Schema.Types

export enum BrokerWithdrawalStatus {
	Pending = 'Pending',
	Completed = 'Completed',
	Failed = 'Failed',
	Rejected = 'Rejected',
}

export interface I_Broker_Withdrawal {
	_broker: ObjectId
	_token: ObjectId
	_pool: ObjectId
	_brokerTransaction: ObjectId
	amount: number
	status: BrokerWithdrawalStatus
	rejectReason: string
	approvedBy: ObjectId
	rejectedBy: ObjectId
	approvedAt: Date
	rejectedAt: Date
	requestedAt: Date
}

const BrokerWithdrawalSchema = new Schema<I_Broker_Withdrawal>(
	{
		_broker: { type: ObjectId, ref: constant.MODELS.BROKER },
		_token: { type: ObjectId, ref: constant.MODELS.TOKEN },
		_pool: { type: ObjectId, ref: constant.MODELS.POOL },
		_brokerTransaction: { type: ObjectId, ref: constant.MODELS.BROKER_TRANSACTION },
		amount: Number,
		status: {
			type: String,
			enum: Object.values(BrokerWithdrawalStatus),
			default: BrokerWithdrawalStatus.Pending,
		},
		rejectReason: String,
		approvedBy: { type: ObjectId, ref: constant.MODELS.USER },
		rejectedBy: { type: ObjectId, ref: constant.MODELS.USER },
		approvedAt: Date,
		rejectedAt: Date,
		requestedAt: Date,
	},
	{
		timestamps: true,
		versionKey: false,
	}
)

const BrokerWithdrawalModel = Model<I_Broker_Withdrawal>(
	constant.MODELS.BROKER_WITHDRAWAL,
	BrokerWithdrawalSchema
)

export default BrokerWithdrawalModel
