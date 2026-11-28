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
router.post('/', autenticar, autorizar('administrador'), validar({ body: esquemaNoticia }), upload.single('imagen'), noticiaController.crear);
router.put('/:id', autenticar, autorizar('administrador', 'publicitario'), validar({ params: esquemaNoticiaId, body: esquemaNoticia }), upload.single('imagen'), noticiaController.actualizar);
router.delete('/:id', autenticar, autorizar('administrador', 'publicitario'), noticiaController.eliminar);

export default router;
