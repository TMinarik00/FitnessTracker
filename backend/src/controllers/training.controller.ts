// backend/src/controllers/training.controller.ts
import { Request, Response } from 'express';
import { prisma } from '../config/db';
import { AuthRequest } from '../middleware/auth';

export const createTraining = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { name, type, description, exercises } = req.body;

    const training = await prisma.training.create({
      data: {
        userId,
        name,
        type,
        description,
        exercises: {
          create: exercises.map((ex: any, index: number) => ({
            exerciseId: ex.exerciseId,
            sets: ex.sets,
            reps: ex.reps,
            weight: ex.weight,
            notes: ex.notes,
            order: index,
          })),
        },
      },
      include: {
        exercises: {
          include: {
            exercise: true,
          },
          orderBy: {
            order: 'asc',
          },
        },
      },
    });

    res.status(201).json(training);
  } catch (error) {
    console.error('Create training error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getTrainings = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const trainings = await prisma.training.findMany({
      where: { userId },
      include: {
        exercises: {
          include: {
            exercise: true,
          },
          orderBy: {
            order: 'asc',
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json(trainings);
  } catch (error) {
    console.error('Get trainings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const logTraining = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { trainingId, notes, duration, exercises } = req.body;

    const trainingLog = await prisma.trainingLog.create({
      data: {
        userId,
        trainingId,
        notes,
        duration,
        exercises,
      },
    });

    res.status(201).json(trainingLog);
  } catch (error) {
    console.error('Log training error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getTrainingHistory = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { limit = 20, offset = 0 } = req.query;

    const history = await prisma.trainingLog.findMany({
      where: { userId },
      include: {
        training: true,
      },
      orderBy: {
        completedAt: 'desc',
      },
      take: parseInt(limit as string),
      skip: parseInt(offset as string),
    });

    res.json(history);
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateTraining = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const id = req.params.id as string;
    const { name, type, description, exercises } = req.body;

    // Check if training exists and belongs to user
    const existingTraining = await prisma.training.findFirst({
      where: { id, userId },
    });

    if (!existingTraining) {
      return res.status(404).json({ message: 'Training not found' });
    }

    // Update training by deleting existing exercises and creating new ones
    // This is the simplest way to update a many-to-many relation with metadata
    const training = await prisma.training.update({
      where: { id },
      data: {
        name,
        type,
        description,
        exercises: {
          deleteMany: {},
          create: exercises.map((ex: any, index: number) => ({
            exerciseId: ex.exerciseId,
            sets: ex.sets,
            reps: ex.reps,
            weight: ex.weight,
            notes: ex.notes,
            order: index,
          })),
        },
      },
      include: {
        exercises: {
          include: {
            exercise: true,
          },
          orderBy: {
            order: 'asc',
          },
        },
      },
    });

    res.json(training);
  } catch (error) {
    console.error('Update training error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteTraining = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const id = req.params.id as string;

    // Check if training exists and belongs to user
    const training = await prisma.training.findFirst({
      where: { id, userId },
    });

    if (!training) {
      return res.status(404).json({ message: 'Training not found' });
    }

    // Delete training (cascade will handle ExerciseInTraining)
    await prisma.training.delete({
      where: { id },
    });

    res.json({ message: 'Training deleted successfully' });
  } catch (error) {
    console.error('Delete training error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};