import { Router } from 'express'
import Controller from '../controller'
import { Wrap } from '@core/utils'
import { authorize, isBrowser } from '@helpers/authorizer'
// import { jwtAuthorize } from '@middlewares/authorizer'

const userRouter = Router()

userRouter.post('/', isBrowser, Wrap(Controller.CreateUser))
userRouter.get('/', Wrap(Controller.GetAllTransactions))
userRouter.post('/generate-qr', authorize, Wrap(Controller.GenerateQR))
userRouter.post('/enable-multi-factor', authorize, Wrap(Controller.EnableMultiFactor))
userRouter.post('/disable-multi-factor', authorize, Wrap(Controller.DisableMultiFactor))
userRouter.post('/verify-multi-factor', Wrap(Controller.VerifyMultiFactor))
userRouter.post('/recover-multi-factor', Wrap(Controller.RecoverMultiFactor))
userRouter.post('/multi-factor-wallet-addresses', Wrap(Controller.MultiFactorWalletAddresses))
userRouter.post('/addToken',authorize, Wrap(Controller.UpdateToken))
export default userRouter
