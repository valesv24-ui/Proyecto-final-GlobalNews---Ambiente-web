import { Router } from 'express';
import * as widgetsController from '../controllers/widgetsController.js';
import { autenticar, autorizar } from '../middlewares/auth.js';
import { validar } from '../middlewares/validar.js';
import { esquemaGeocodificar } from '../validators/widgetValidator.js';

const router = Router();

// Públicas: no reciben datos del usuario, así que no hay nada que validar ni inyectar en la API externa
router.get('/clima', widgetsController.clima);
router.get('/tipo-cambio', widgetsController.tipoCambio);

// Geocodificación: recibe texto del usuario, por eso exige sesión de administrador
// (la usa el formulario de noticias) y se valida con Zod antes de reenviarla.
router.get('/buscar-ubicacion', autenticar, autorizar('administrador'), validar({ query: esquemaGeocodificar }), widgetsController.buscarUbicacion);

export default router;
