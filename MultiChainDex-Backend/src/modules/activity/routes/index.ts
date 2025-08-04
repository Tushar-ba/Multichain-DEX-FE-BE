import { Router } from 'express';
import { Wrap } from '../../../core/utils';
import GetActivity from '../controller/get-activity.controller';

const router = Router();

router.get('/', Wrap(GetActivity));

export default router;