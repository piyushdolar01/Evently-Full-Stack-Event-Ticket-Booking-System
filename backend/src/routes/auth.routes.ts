import { Router } from 'express';
import { login, loginSchema, register, registerSchema } from '../services/auth.service';
const router = Router();
router.post('/register', async (req, res, next) => { try { res.status(201).json(await register(registerSchema.parse(req.body))); } catch (e) { next(e); } });
router.post('/login', async (req, res, next) => { try { res.json(await login(loginSchema.parse(req.body))); } catch (e) { next(e); } });
export default router;
