import '@core/declarations'
import { Schema, model as Model, ObjectId } from 'mongoose'
import constant from '@core/constants'

export interface I_Transaction {
    transactionHash: string
    accountWalletPublicAddress: string
    token1: ObjectId
    token2: ObjectId
    amountToken1: number
    amountToken2: number
    transaction: string
    
}

const TransactionSchema = new Schema<I_Transaction>(
    {
        transactionHash: {
            type: String,
            required: true
        },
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
        amountToken1: {
            type: Number,
            required: true
        },
        amountToken2: {
            type: Number,
            required: true
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
)

const TransactionModel = Model<I_Transaction>(constant.MODELS.TRANSACTION, TransactionSchema)
export default TransactionModel
