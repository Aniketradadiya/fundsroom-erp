import { Router } from 'express';
import {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  addFollowUp
} from '../controllers/customerController';
import { authenticateToken, authorizeRoles } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createCustomerSchema, updateCustomerSchema, addFollowUpSchema } from '../validations/customerValidation';

const router = Router();

router.use(authenticateToken);

router.get('/', getCustomers);
router.get('/:id', getCustomerById);
router.post('/', authorizeRoles('Admin', 'Sales'), validate(createCustomerSchema), createCustomer);
router.put('/:id', authorizeRoles('Admin', 'Sales'), validate(updateCustomerSchema), updateCustomer);
router.delete('/:id', authorizeRoles('Admin'), deleteCustomer);
router.post('/:id/follow-ups', authorizeRoles('Admin', 'Sales'), validate(addFollowUpSchema), addFollowUp);

export default router;
