import { Router } from 'express';
import * as pagoController from '../controllers/pagoController.js';
import { autenticar, autorizar } from '../middlewares/auth.js';
import { validar } from '../middlewares/validar.js';
import { esquemaPagoCrear } from '../validators/pagoValidator.js';

const router = Router();

// Solo publicitario: pago simulado de una publicación propia pendiente de pago
router.post('/', autenticar, autorizar('publicitario'), validar({ body: esquemaPagoCrear }), pagoController.crear);

export default router;
