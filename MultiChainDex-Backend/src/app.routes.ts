import '@core/declarations'
import { Router } from 'express'

import poolRouter from '@modules/pool/routes'
import tokenRouter from '@modules/token/routes'
import transactionRouter from '@modules/transaction/routes'
import liquidityRouter from '@modules/liquidity_transaction/routes'
import tokenPriceRouter from '@modules/token_price/routes'
import MarketValueRouter from '@modules/market_value/routes'
import UserRouter from '@modules/user/routes'
import SettingRouter from '@modules/settings/routes'
import activityrouter from '@modules/activity/routes'
import notificationRouter from '@modules/notification/routes'
// import adminPlatformRouter from '@modules/admin/platform/routes'
import alertRouter from '@modules/alerts/routes'
import accountRouter from '@modules/alerts/routes/account'
import walletRouter from '@modules/walletTrasactions/routes'

const router = Router()

router.use('/pool', poolRouter)
router.use('/token', tokenRouter)
router.use('/transaction', transactionRouter)
router.use('/liquidity', liquidityRouter)
router.use('/tokenprice', tokenPriceRouter)
router.use('/marketvalue', MarketValueRouter)
router.use('/user', UserRouter)
router.use('/setting', SettingRouter)
router.use('/activity', activityrouter)
router.use('/alert', alertRouter)
router.use('/account', accountRouter)
router.use('/notification', notificationRouter)
router.use('/walletTransaction', walletRouter)

export const AppRoutes = router
