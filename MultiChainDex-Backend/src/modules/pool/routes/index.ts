import { Router } from 'express'
import Controller from '../controller'
import { Wrap } from '@core/utils'
// import { jwtAuthorize } from '@middlewares/authorizer'

const router = Router()

router.post('/', Wrap(Controller.CreatePool))
router.post('/tokenpool', Wrap(Controller.CreateTokenPool))
router.get('/', Wrap(Controller.GetAllPools))

export default router
