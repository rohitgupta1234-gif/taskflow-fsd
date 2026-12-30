import mongoose from 'mongoose';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../app';
import { Task } from '../models/task.model';

describe('TaskFlow Backend API', () => {
  const validId = new mongoose.Types.ObjectId().toString();

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('GET /api/health', () => {
    it('returns health status payload', async () => {
      const response = await request(app).get('/api/health');
      expect([200, 503]).toContain(response.status);
      expect(response.body).toHaveProperty('database');
      expect(response.body).toHaveProperty('timestamp');
    });
  });

  describe('GET /api/tasks', () => {
    it('returns a list of tasks', async () => {
      const mockTasks = [
        {
          id: validId,
          _id: validId,
          title: 'Study TypeScript',
          description: 'Read handbook',
          priority: 'High',
          category: 'Study',
          dueDate: null,
          completed: false
        }
      ];
      const sortMock = vi.fn().mockResolvedValue(mockTasks);
      vi.spyOn(Task, 'find').mockReturnValue({ sort: sortMock } as unknown as ReturnType<
        typeof Task.find
      >);

      const response = await request(app).get('/api/tasks?category=Study&priority=High');
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.count).toBe(1);
      expect(response.body.data[0].title).toBe('Study TypeScript');
    });
  });

  describe('GET /api/tasks/stats', () => {
    it('calculates task statistics correctly', async () => {
      vi.spyOn(Task, 'countDocuments')
        .mockResolvedValueOnce(10)
        .mockResolvedValueOnce(4);

      const response = await request(app).get('/api/tasks/stats');
      expect(response.status).toBe(200);
      expect(response.body.data).toEqual({
        total: 10,
        completed: 4,
        pending: 6,
        completionPercentage: 40
      });
    });

    it('returns 0% completion when there are no tasks', async () => {
      vi.spyOn(Task, 'countDocuments')
        .mockResolvedValueOnce(0)
        .mockResolvedValueOnce(0);

      const response = await request(app).get('/api/tasks/stats');
      expect(response.status).toBe(200);
      expect(response.body.data.completionPercentage).toBe(0);
    });
  });

  describe('GET /api/tasks/:id', () => {
    it('returns 400 for an invalid MongoDB ObjectId', async () => {
      const response = await request(app).get('/api/tasks/not-a-valid-id');
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toMatch(/invalid task id/i);
    });

    it('returns 404 when the task does not exist', async () => {
      vi.spyOn(Task, 'findById').mockResolvedValue(null);

      const response = await request(app).get(`/api/tasks/${validId}`);
      expect(response.status).toBe(404);
      expect(response.body.message).toMatch(/not found/i);
    });
  });

  describe('POST /api/tasks', () => {
    it('returns 400 when title is missing', async () => {
      const response = await request(app).post('/api/tasks').send({
        description: 'No title provided',
        priority: 'Low'
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Validation failed');
    });

    it('creates a new task with valid payload', async () => {
      const createdTask = {
        id: validId,
        _id: validId,
        title: 'Build TaskFlow',
        description: 'REST API + React UI',
        priority: 'High',
        category: 'Work',
        dueDate: null,
        completed: false
      };

      vi.spyOn(Task, 'create').mockResolvedValue(createdTask as unknown as never);

      const response = await request(app).post('/api/tasks').send({
        title: 'Build TaskFlow',
        description: 'REST API + React UI',
        priority: 'High',
        category: 'Work'
      });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('Build TaskFlow');
    });
  });

  describe('PUT /api/tasks/:id', () => {
    it('returns 400 for an empty update body', async () => {
      const response = await request(app).put(`/api/tasks/${validId}`).send({});
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('updates an existing task', async () => {
      vi.spyOn(Task, 'findByIdAndUpdate').mockResolvedValue({
        id: validId,
        _id: validId,
        title: 'Updated Title',
        completed: true
      } as unknown as never);

      const response = await request(app)
        .put(`/api/tasks/${validId}`)
        .send({ title: 'Updated Title', completed: true });

      expect(response.status).toBe(200);
      expect(response.body.data.title).toBe('Updated Title');
    });
  });

  describe('PATCH /api/tasks/:id/complete', () => {
    it('toggles completion state on an existing task', async () => {
      const save = vi.fn().mockResolvedValue(undefined);
      const mockTask = {
        id: validId,
        title: 'Review PR',
        completed: false,
        save
      };
      vi.spyOn(Task, 'findById').mockResolvedValue(mockTask as unknown as never);

      const response = await request(app)
        .patch(`/api/tasks/${validId}/complete`)
        .send({ completed: true });

      expect(response.status).toBe(200);
      expect(mockTask.completed).toBe(true);
      expect(save).toHaveBeenCalledOnce();
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    it('returns 404 if task to delete does not exist', async () => {
      vi.spyOn(Task, 'findByIdAndDelete').mockResolvedValue(null);

      const response = await request(app).delete(`/api/tasks/${validId}`);
      expect(response.status).toBe(404);
    });

    it('deletes an existing task', async () => {
      vi.spyOn(Task, 'findByIdAndDelete').mockResolvedValue({
        id: validId
      } as unknown as never);

      const response = await request(app).delete(`/api/tasks/${validId}`);
      expect(response.status).toBe(200);
      expect(response.body.data.id).toBe(validId);
    });
  });

  describe('Unknown routes', () => {
    it('returns 404 for unknown API paths', async () => {
      const response = await request(app).get('/api/does-not-exist');
      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });
});
