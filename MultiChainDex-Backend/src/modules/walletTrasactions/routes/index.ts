import { Router } from 'express'
import Controller from '../controller'
import { Wrap } from '@core/utils'
import { authorize } from '@helpers/authorizer'

const walletRouter = Router()

walletRouter.post('/create', authorize, Wrap(Controller.CreateWalletTransaction))


export default walletRouter