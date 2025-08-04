import '@core/declarations'
import { Schema, model as Model, ObjectId } from 'mongoose'
import constant from '@core/constants'

export interface I_Activity {
    accountWalletPublicAddress: string
    token1: ObjectId
    token2: ObjectId
    pool_id: ObjectId
    amountToken1: number
    amountToken2: number
    type: string
    poolToken: number
}

const ActivitySchema = new Schema<I_Activity>(
    {
        accountWalletPublicAddress: {
            type: String,
            required: true
        },
        token1: {
            type: Schema.Types.ObjectId,
            ref: constant.MODELS.TOKEN,
            required: true
        },
        token2: {
            type: Schema.Types.ObjectId,
            ref: constant.MODELS.TOKEN,
            required: true
        },
        pool_id: {
            type: Schema.Types.ObjectId,
            ref: constant.MODELS.POOL,
            // required: true
        },
        amountToken1: {
            type: Number,
        },
        amountToken2: {
            type: Number,
        },
        type: {
            type: String,
            enum:['Swap','Add','Remove']
        },
        poolToken:{
            type:Number
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
)

const ActivityModel = Model<I_Activity>(constant.MODELS.ACTIVITY, ActivitySchema)
export default ActivityModel
