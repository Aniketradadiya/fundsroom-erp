import { Router } from 'express';
import { getStockMovements, createStockMovement } from '../controllers/stockController';
import { authenticateToken, authorizeRoles } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createStockMovementSchema } from '../validations/stockValidation';

const router = Router();

router.use(authenticateToken);

router.get('/movements', getStockMovements);
router.post('/movements', authorizeRoles('Admin', 'Warehouse'), validate(createStockMovementSchema), createStockMovement);

export default router;
