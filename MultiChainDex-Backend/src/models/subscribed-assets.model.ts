import  { Schema, model as Model, Document } from 'mongoose'
import constant from '@core/constants'


// Interface for the subscribed asset document
export interface I_SubscribedAsset extends Document {
  asset_id: string;
  exchange_id: string;
}

// Schema for the subscribed asset
const subscribedAssetSchema = new Schema<I_SubscribedAsset>(
  {
    asset_id: {
      type: String,
    },
    exchange_id: {
      type: String,
    },
  },
  {
    collection: constant.MODELS.SUBSCRIBED_ASSETS,
    timestamps: true,
  }
)

// Export the model
const SubscribedAssetModel = Model<I_SubscribedAsset>(constant.MODELS.SUBSCRIBED_ASSETS, subscribedAssetSchema)
export default SubscribedAssetModel
