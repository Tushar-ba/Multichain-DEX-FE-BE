import { Router } from 'express'
import Controller from '../controller'
import { Wrap } from '@core/utils'
import { authorize } from '@helpers/authorizer'
// import { jwtAuthorize } from '@middlewares/authorizer'

const router = Router()

router.post('/', Wrap(Controller.CreateTransaction))
router.get('/', Wrap(Controller.GetAllTransactions))
router.get('/all', Wrap(Controller.GetAllTxns))
router.get('/pool-details/:pool_id', authorize, Wrap(Controller.PoolTxns))
router.get('/pool-txns/:pool_id', Wrap(Controller.GetPoolAllTransactions))
router.get('/list', Wrap(Controller.GetAllPools))
router.get('/view-pool/:poolId', Wrap(Controller.viewPool))
router.get('/graph', Wrap(Controller.exploreGraph))
router.get('/explore-tvl-graph', Wrap(Controller.exploreTvlGraph))
router.get('/explore-volume-graph', Wrap(Controller.exploreVolumeGraph))
router.get('/pool-stats/:poolId', Wrap(Controller.PoolStats))
router.get('/get-pools', Wrap(Controller.GetPools))

export default router
