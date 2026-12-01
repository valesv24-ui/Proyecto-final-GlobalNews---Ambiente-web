import { Router } from 'express';
import * as publicacionController from '../controllers/publicacionController.js';
import { autenticar, autorizar } from '../middlewares/auth.js';
import { validar } from '../middlewares/validar.js';
import { esquemaPublicacionId, esquemaRevision } from '../validators/publicacionValidator.js';

// Rutas de la bandeja del administrador (montadas en /api/admin/publicaciones)
const router = Router();

router.use(autenticar, autorizar('administrador'));

router.get('/', publicacionController.bandejaAdmin);
router.patch('/:id/revision', validar({ params: esquemaPublicacionId, body: esquemaRevision }), publicacionController.revisar);

export default router;
