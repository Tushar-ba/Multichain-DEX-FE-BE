import { Router } from 'express'
import Controller from '../controller'
import { Wrap } from '@core/utils'
import { authorize } from '@helpers/authorizer'
// import { jwtAuthorize } from '@middlewares/authorizer'

const settingRouter = Router()

settingRouter.post('/',authorize, Wrap(Controller.CreateSetting))
settingRouter.get('/',authorize,Wrap(Controller.GetSlippage))

export default settingRouter
