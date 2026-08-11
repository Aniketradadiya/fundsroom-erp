import { Router } from 'express';
import {
  getChallans,
  getChallanById,
  createChallan,
  confirmChallan,
  cancelChallan
} from '../controllers/challanController';
import { authenticateToken, authorizeRoles } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createChallanSchema } from '../validations/challanValidation';

const router = Router();

router.use(authenticateToken);

router.get('/', getChallans);
router.get('/:id', getChallanById);
router.post('/', authorizeRoles('Admin', 'Sales', 'Accounts'), validate(createChallanSchema), createChallan);
router.post('/:id/confirm', authorizeRoles('Admin', 'Warehouse', 'Sales', 'Accounts'), confirmChallan);
router.put('/:id/confirm', authorizeRoles('Admin', 'Warehouse', 'Sales', 'Accounts'), confirmChallan);
router.put('/:id/cancel', authorizeRoles('Admin', 'Sales', 'Accounts'), cancelChallan);

export default router;
