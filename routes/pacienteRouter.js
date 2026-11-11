import { Router } from 'express';

import PacienteController from '../controllers/PacienteController.js';

import authMiddleware from '../middlewares/authMiddleware.js';
import roleMiddleware from '../middlewares/roleMiddleware.js';
import lecturaMiddleware from '../middlewares/lecturaMiddleware.js';


const router = Router();

const controller = new PacienteController();

router.get('/', authMiddleware, lecturaMiddleware, controller.getAll);
router.get('/:id', authMiddleware, lecturaMiddleware, controller.getById);

router.post('/', authMiddleware, roleMiddleware, controller.create);
router.put('/:id', authMiddleware, roleMiddleware, controller.update);
router.delete('/:id', authMiddleware, roleMiddleware, controller.delete);

export default router;