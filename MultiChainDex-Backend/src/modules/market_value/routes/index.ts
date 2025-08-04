import { Router } from 'express'
import Controller from '../controller'
import { Wrap } from '@core/utils'
// import { jwtAuthorize } from '@middlewares/authorizer'

const router = Router()

router.get('/', Wrap(Controller.GetAllMarketValuess))

export default router
