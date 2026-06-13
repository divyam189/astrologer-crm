import { Router } from 'express';
import * as clientController from '../controllers/clientController.js';
import { validate } from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);
router.get('/', clientController.getClients);
router.get('/:id', clientController.getClientById);
router.post('/', clientController.clientValidation, validate, clientController.createClient);
router.put('/:id', clientController.updateClient);
router.delete('/:id', clientController.deleteClient);

export default router;
