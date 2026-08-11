import { Router } from 'express';
import { login, register, getMe, getUsers, createUser } from '../controllers/authController';
import { authenticateToken, authorizeRoles } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { loginSchema, registerSchema, createUserSchema } from '../validations/authValidation';

const router = Router();

router.post('/login', validate(loginSchema), login);
router.post('/register', validate(registerSchema), register);
router.get('/me', authenticateToken, getMe);
router.get('/users', authenticateToken, authorizeRoles('Admin'), getUsers);
router.post('/users', authenticateToken, authorizeRoles('Admin'), validate(createUserSchema), createUser);

export default router;
