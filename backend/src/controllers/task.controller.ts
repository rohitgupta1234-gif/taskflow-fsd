import { NextFunction, Request, Response } from 'express';
import { FilterQuery, SortOrder } from 'mongoose';
import {
  ITaskDocument,
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  Task,
  TaskCategory,
  TaskPriority
} from '../models/task.model';
import { AppError } from '../middleware/errorHandler';
import {
  createTaskSchema,
  toggleCompleteSchema,
  updateTaskSchema
} from '../middleware/validateTask';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function getTasks(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const filter: FilterQuery<ITaskDocument> = {};

    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    if (search) {
      filter.title = { $regex: escapeRegex(search), $options: 'i' };
    }

    const category = typeof req.query.category === 'string' ? req.query.category : '';
    if (category && category !== 'All' && TASK_CATEGORIES.includes(category as TaskCategory)) {
      filter.category = category as TaskCategory;
    }

    const priority = typeof req.query.priority === 'string' ? req.query.priority : '';
    if (priority && priority !== 'All' && TASK_PRIORITIES.includes(priority as TaskPriority)) {
      filter.priority = priority as TaskPriority;
    }

    const status = typeof req.query.status === 'string' ? req.query.status : '';
    if (status === 'completed') {
      filter.completed = true;
    } else if (status === 'pending') {
      filter.completed = false;
    }

    const sortBy = req.query.sortBy === 'dueDate' ? 'dueDate' : 'createdAt';
    const order: SortOrder = req.query.order === 'asc' ? 1 : -1;

    const tasks = await Task.find(filter).sort({ [sortBy]: order, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    next(error);
  }
}

export async function getTaskStats(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const [total, completed] = await Promise.all([
      Task.countDocuments(),
      Task.countDocuments({ completed: true })
    ]);

    const pending = Math.max(0, total - completed);
    const completionPercentage = total === 0 ? 0 : Math.round((completed / total) * 100);

    res.status(200).json({
      success: true,
      data: {
        total,
        completed,
        pending,
        completionPercentage
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function getTaskById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      throw new AppError('Task not found', 404);
    }

    res.status(200).json({
      success: true,
      data: task
    });
  } catch (error) {
    next(error);
  }
}

export async function createTask(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const validated = createTaskSchema.parse(req.body);
    const task = await Task.create({
      title: validated.title,
      description: validated.description,
      priority: validated.priority,
      category: validated.category,
      dueDate: validated.dueDate ?? null,
      completed: validated.completed
    });

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: task
    });
  } catch (error) {
    next(error);
  }
}

export async function updateTask(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const validated = updateTaskSchema.parse(req.body);

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: validated },
      { new: true, runValidators: true }
    );

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: task
    });
  } catch (error) {
    next(error);
  }
}

export async function toggleTaskComplete(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const body = toggleCompleteSchema.parse(req.body ?? {});
    const task = await Task.findById(req.params.id);

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    task.completed = body.completed !== undefined ? body.completed : !task.completed;
    await task.save();

    res.status(200).json({
      success: true,
      message: task.completed ? 'Task marked as completed' : 'Task marked as pending',
      data: task
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteTask(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      throw new AppError('Task not found', 404);
    }

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      data: { id: task.id }
    });
  } catch (error) {
    next(error);
  }
}
