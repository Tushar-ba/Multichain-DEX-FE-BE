import { Router } from 'express'
import Controller from '../controller'
import { Wrap } from '@core/utils'
import { authorize } from '@helpers/authorizer'
// import { jwtAuthorize } from '@middlewares/authorizer'

const notificationRouter = Router()

notificationRouter.get('/get-all', authorize, Wrap(Controller.GetAll))
notificationRouter.post('/mark-as-read', authorize, Wrap(Controller.MarkAsRead))

export default notificationRouter
