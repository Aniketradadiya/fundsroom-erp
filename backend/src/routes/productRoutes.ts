import { Router } from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
} from '../controllers/productController';
import { authenticateToken, authorizeRoles } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createProductSchema, updateProductSchema } from '../validations/productValidation';

const router = Router();

router.use(authenticateToken);

router.get('/', getProducts);
router.get('/:id', getProductById);
router.post('/', authorizeRoles('Admin', 'Warehouse'), validate(createProductSchema), createProduct);
router.put('/:id', authorizeRoles('Admin', 'Warehouse'), validate(updateProductSchema), updateProduct);
router.delete('/:id', authorizeRoles('Admin'), deleteProduct);

export default router;
