import express from 'express'
import Controller from '../controller'
import { Wrap } from '@core/utils'



const router = express.Router()

router.post('/fcm/register', Wrap(Controller.registerFcm))
router.post('/fcm/remove', Wrap(Controller.removeFcm))

export default router