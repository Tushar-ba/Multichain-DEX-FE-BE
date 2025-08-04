import '@core/declarations'
import mongoose, { Schema, model as Model, Document } from 'mongoose'
import constant from '@core/constants'

const { ObjectId } = Schema.Types

// Interface for the alert document
export interface I_Alert extends Document {
  _account: mongoose.Types.ObjectId;
  walletAddress: string;
  token: {
    name: string;
    symbol: string;
  };
  type: string;
  price?: string;
  change?: string;
  frequency: string;
  shouldAlert: boolean;
  priceMove?: string;
  lastTriggered?: Date;
  status: string;
}

// Schema for the alert
const alertSchema = new Schema<I_Alert>(
  {
    _account: {
      type: ObjectId,
      ref:constant.MODELS.USER,
    },
    walletAddress: {
      type: String,
      required: true,
    },
    token: {
      name: {
        type: String,
        required: true,
      },
      symbol: {
        type: String,
        required: true,
      },
    },
    type: {
      type: String,
      required: true,
    },
    price: {
      type: String,
    },
    change: {
      type: String,
    },
    frequency: {
      type: String,
      required: true,
    },
    shouldAlert: {
      type: Boolean,
      default: true,
    },
    priceMove: {
      type: String,
    },
    lastTriggered: {
      type: Date,
    },
    status: {
      type: String,
      default: 'active',
    },
  },
  {
    collection: constant.MODELS.ALERT,
    timestamps: true,
  }
)

// Export the model
const AlertModel =  Model<I_Alert>(constant.MODELS.ALERT, alertSchema)
export default AlertModel
