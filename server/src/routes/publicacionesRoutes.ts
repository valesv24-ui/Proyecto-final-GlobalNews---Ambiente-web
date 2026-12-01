import { Router } from 'express';
import * as publicacionController from '../controllers/publicacionController.js';
import { autenticar, autorizar } from '../middlewares/auth.js';
import { validar } from '../middlewares/validar.js';
import { esquemaPublicacionCrear } from '../validators/publicacionValidator.js';

const router = Router();

// Pública: la columna de publicidad del Inicio muestra lo aprobado y vigente
router.get('/aprobadas', publicacionController.aprobadas);

// Solo publicitario: crear una publicación (nace en pendiente_pago) y ver las suyas
router.post('/', autenticar, autorizar('publicitario'), validar({ body: esquemaPublicacionCrear }), publicacionController.crear);
router.get('/mias', autenticar, autorizar('publicitario'), publicacionController.mias);

export default router;
