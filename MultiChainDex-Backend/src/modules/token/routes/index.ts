import { Router } from 'express'
import Controller from '../controller'
import { Wrap } from '@core/utils'

// import { jwtAuthorize } from '@middlewares/authorizer'

const router = Router()

router.post('/', Wrap(Controller.CreateToken))
router.get('/', Wrap(Controller.GetAllTokens))
router.get('/all', Wrap(Controller.TokensAll))
router.get('/get-token-to-display', Wrap(Controller.TokenDetailsToDisplay))
router.get('/get-token-graph/:ticker', Wrap(Controller.GetTokenGraph))
router.get('/key-stats/:ticker', Wrap(Controller.TokenKeyStats))
router.post('/socket-emit', Wrap(Controller.socketEmit))
router.get('/get-tokens', Wrap(Controller.GetTokens))
router.post('/get-balances', Wrap(Controller.GetTokenBalances))
export default router
