import { Router } from 'express';
import {
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  getTaskStats,
  toggleTaskComplete,
  updateTask
} from '../controllers/task.controller';
import { validateObjectId } from '../middleware/validateTask';

const router = Router();

// Register /stats before /:id so "stats" is never interpreted as an ObjectId
router.get('/stats', getTaskStats);

router.get('/', getTasks);
router.post('/', createTask);
router.get('/:id', validateObjectId, getTaskById);
router.put('/:id', validateObjectId, updateTask);
router.patch('/:id/complete', validateObjectId, toggleTaskComplete);
router.delete('/:id', validateObjectId, deleteTask);

export default router;
