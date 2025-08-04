import { Router } from 'express'
import Controller from '../controller'
import { Wrap } from '@core/utils'
import { authorize } from '@helpers/authorizer'
// import { jwtAuthorize } from '@middlewares/authorizer'

const router = Router()

router.post('/', Wrap(Controller.CreateLiquidityTransaction))
router.get('/', Wrap(Controller.GetAllLiquidityTransactions))
router.get('/user-transactions', authorize, Wrap(Controller.GetAllUserTransactions))
router.get('/account-stats', authorize, Wrap(Controller.GetMyAccountStats))
// router.get('/account-swap-graph/:pool_id', authorize, Wrap(Controller.GetMyAccountSwapGraph))
router.get('/account-liquidity-graph', authorize, Wrap(Controller.GetAccountLiquidity))
router.get('/account-analytics', authorize, Wrap(Controller.AccountAnalytics))
router.get('/account-swap-graph/:pool_id', authorize, Wrap(Controller.AccountSwapGraph))

export default router
