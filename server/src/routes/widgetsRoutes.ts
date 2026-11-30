import { Router } from 'express';
import * as widgetsController from '../controllers/widgetsController.js';

const router = Router();

// Públicas: no reciben datos del usuario, así que no hay nada que validar ni inyectar en la API externa
router.get('/clima', widgetsController.clima);
router.get('/tipo-cambio', widgetsController.tipoCambio);

export default router;
