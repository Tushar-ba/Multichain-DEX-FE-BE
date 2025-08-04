import { Router } from 'express'
import Controller from '../controller'
import { Wrap } from '@core/utils'
// import { jwtAuthorize } from '@middlewares/authorizer'

const router = Router()

router.get('/', Wrap(Controller.GetAllTokensPrice))
router.post('/', Wrap(Controller.CreateTokenPrice))

export default router
