import mongoose, { Document, Schema } from 'mongoose';

export const TASK_PRIORITIES = ['Low', 'Medium', 'High'] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export const TASK_CATEGORIES = ['Study', 'Work', 'Personal', 'Other'] as const;
export type TaskCategory = (typeof TASK_CATEGORIES)[number];

export interface ITask {
  title: string;
  description: string;
  priority: TaskPriority;
  category: TaskCategory;
  dueDate: Date | null;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ITaskDocument extends ITask, Document {}

const taskSchema = new Schema<ITaskDocument>(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [1, 'Task title cannot be empty'],
      maxlength: [120, 'Task title must be at most 120 characters']
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Description must be at most 1000 characters']
    },
    priority: {
      type: String,
      enum: {
        values: TASK_PRIORITIES,
        message: 'Priority must be Low, Medium, or High'
      },
      default: 'Medium'
    },
    category: {
      type: String,
      enum: {
        values: TASK_CATEGORIES,
        message: 'Category must be Study, Work, Personal, or Other'
      },
      default: 'Other'
    },
    dueDate: {
      type: Date,
      default: null
    },
    completed: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        ret.id = String(ret._id);
        return ret;
      }
    }
  }
);

taskSchema.index({ completed: 1, category: 1, priority: 1 });
taskSchema.index({ createdAt: -1 });
taskSchema.index({ dueDate: 1 });

export const Task = mongoose.model<ITaskDocument>('Task', taskSchema);
