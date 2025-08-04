import { ObjectId, Schema, model } from 'mongoose'
import constants from '@core/constants'
import constant from '@core/constants'

const { ObjectId } = Schema.Types
export interface I_Notification {
	_account?: ObjectId
	title: string
	description: string
	url?: string
	readAt?: Date
	isRead?: boolean
	isDeleted?: boolean
	metadata: {
		token: {
			name: string
			symbol: string
		}
	}
}

const NoticationSchema = new Schema<I_Notification>(
	{
		_account: {
			type: ObjectId,
			ref: constant.MODELS.USER,
		},
		title: { type: String },
		description: { type: String },
		url: String,
		readAt: Date,
		isRead: { type: Boolean, default: false },
		isDeleted: { type: Boolean, default: false },
		metadata: {
			token: {
				name: String,
				symbol: String,
			},
		},
	},
	{
		timestamps: true,
		versionKey: false,
	}
)

const NotificationModel = model<I_Notification>(constants.MODELS.NOTIFICATION, NoticationSchema)
export default NotificationModel
