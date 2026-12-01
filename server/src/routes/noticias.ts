import { Router } from 'express';
import { noticiaController } from '../controllers/noticiaController.js';
import { autenticar, autorizar } from '../middlewares/auth.js';
import { validar } from '../middlewares/validar.js';
import { esquemaNoticia, esquemaNoticiaId } from '../validators/noticiaValidator.js';
import { upload } from '../middlewares/upload.js';

const router = Router();

// Públicas
router.get('/', noticiaController.listar);
router.get('/:id', noticiaController.buscar);

// Administrador
// NOTA: upload.single debe ir ANTES de validar: el formulario envía multipart/form-data
// y req.body recién se llena cuando multer lo procesa. Si se valida antes, body llega vacío
// y toda creación/editación falla con 400.
router.post('/', autenticar, autorizar('administrador'), upload.single('imagen'), validar({ body: esquemaNoticia }), noticiaController.crear);
router.put('/:id', autenticar, autorizar('administrador', 'publicitario'), upload.single('imagen'), validar({ params: esquemaNoticiaId, body: esquemaNoticia }), noticiaController.actualizar);
router.delete('/:id', autenticar, autorizar('administrador', 'publicitario'), noticiaController.eliminar);

export default router;
