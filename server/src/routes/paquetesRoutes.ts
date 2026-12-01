import { Router } from 'express';
import * as paqueteController from '../controllers/paqueteController.js';

const router = Router();

// Pública: es solo el catálogo de paquetes (informativo, sin datos personales)
router.get('/', paqueteController.listar);

export default router;
