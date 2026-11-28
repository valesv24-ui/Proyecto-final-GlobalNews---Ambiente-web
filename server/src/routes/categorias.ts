import { Router } from 'express';
import { categoriaController } from '../controllers/categoriaController.js';
import { autenticar, autorizar } from '../middlewares/auth.js';
import { validar } from '../middlewares/validar.js';
import { esquemaCategoria, esquemaCategoriaId } from '../validators/categoriaValidator.js';

const router = Router();

// Públicas
router.get('/', categoriaController.listar);
router.get('/:id', categoriaController.obtener);

// Administrador
router.post('/', autenticar, autorizar('administrador'), validar({ body: esquemaCategoria }), categoriaController.crear);
router.put('/:id', autenticar, autorizar('administrador'), validar({ params: esquemaCategoriaId, body: esquemaCategoria }), categoriaController.actualizar);
router.delete('/:id', autenticar, autorizar('administrador'), categoriaController.eliminar);

export default router;
