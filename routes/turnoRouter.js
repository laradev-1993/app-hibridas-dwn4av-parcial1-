import { Router } from 'express';

import TurnoController from '../controllers/TurnoController.js';

import authMiddleware from '../middlewares/authMiddleware.js';  // va 1ro poerque verifica el token y carga req.user
import roleMiddleware from '../middlewares/roleMiddleware.js'; //va despues de auth porque lee req.user.role
import lecturaMiddleware from '../middlewares/lecturaMiddleware.js';

const router = Router();

const controller = new TurnoController();

router.get('/', authMiddleware, lecturaMiddleware, controller.getAll);
router.get('/:id', authMiddleware, lecturaMiddleware, controller.getById);


router.post('/', authMiddleware, roleMiddleware, controller.create);
router.put('/:id', authMiddleware, roleMiddleware, controller.update);
router.delete('/:id', authMiddleware, roleMiddleware, controller.delete);



export default router;