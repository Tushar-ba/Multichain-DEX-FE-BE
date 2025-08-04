import { Schema, model, Model, Document } from 'mongoose'
import { BaseModel } from '@core/database'
import constant from '@core/constants'

const { ObjectId } = Schema.Types

export interface WalletTransactionAttrs {
    _user: typeof ObjectId
    _token: typeof ObjectId
    _pool: typeof ObjectId
    totalAmount: number
    fromAddress: string
    toAddress: string
    txnHash: string
    contractAddress: string
    symbol:string    
}

export interface WalletTransactionDoc extends BaseModel, Document {
    _user: typeof ObjectId
    _token: typeof ObjectId
    _pool: typeof ObjectId
    fromAddress: string,
    toAddress: string
    totalAmount: number
    txnHash: string
    contractAddress: string
    symbol:string
}

// Static Methods
interface WalletTransactionModel extends Model<WalletTransactionDoc> {
    build(attrs: WalletTransactionAttrs): WalletTransactionDoc
}

const walletTransactionSchema = new Schema<WalletTransactionDoc>(
    {
        _user: { type: ObjectId, ref: constant.MODELS.USER },
        _token: { type: ObjectId, ref: constant.MODELS.TOKEN },
        _pool: { type: ObjectId, ref: constant.MODELS.POOL },
        totalAmount: { type: Number },
        txnHash: {type: String},
        fromAddress:  {type: String},
        toAddress:  {type: String},
        contractAddress: {type:String},
        symbol: {type:String}
    },
    {
        autoIndex: true,
        versionKey: false,
        timestamps: true,
    }
)

const WalletTransaction = model<WalletTransactionDoc, WalletTransactionModel>(
    'WalletTransaction',
    walletTransactionSchema
)

// Static Methods
walletTransactionSchema.statics.build = async (attrs: WalletTransactionAttrs) => {
    const walletTransaction = new WalletTransaction(attrs)
    await walletTransaction.save()
    return walletTransaction
}


export default WalletTransaction