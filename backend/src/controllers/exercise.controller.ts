// backend/src/controllers/exercise.controller.ts
import { Request, Response } from 'express';
import { prisma } from '../config/db';

export const getExercises = async (req: Request, res: Response) => {
  try {
    const { muscleGroup, equipment, search, page = 1, limit = 20 } = req.query;
    
    const where: any = {};
    
    if (muscleGroup) where.muscleGroup = muscleGroup;
    if (equipment) where.equipment = equipment;
    if (search) {
      where.name = {
        contains: search as string,
        mode: 'insensitive',
      };
    }

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    
    const [exercises, total] = await Promise.all([
      prisma.exercise.findMany({
        where,
        skip,
        take: parseInt(limit as string),
        orderBy: {
          name: 'asc',
        },
      }),
      prisma.exercise.count({ where }),
    ]);

    res.json({
      exercises,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        pages: Math.ceil(total / parseInt(limit as string)),
      },
    });
  } catch (error) {
    console.error('Get exercises error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const createExercise = async (req: Request, res: Response) => {
  try {
    const { name, muscleGroup, equipment, description } = req.body;

    const exercise = await prisma.exercise.create({
      data: {
        name,
        muscleGroup,
        equipment,
        description,
        isCustom: true,
      },
    });

    res.status(201).json(exercise);
  } catch (error) {
    console.error('Create exercise error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getExerciseFilters = async (req: Request, res: Response) => {
  try {
    const muscleGroups = await prisma.exercise.groupBy({
      by: ['muscleGroup'],
      _count: true,
    });

    const equipment = await prisma.exercise.groupBy({
      by: ['equipment'],
      _count: true,
    });

    res.json({
      muscleGroups: muscleGroups.map(g => g.muscleGroup),
      equipment: equipment.map(e => e.equipment),
    });
  } catch (error) {
    console.error('Get filters error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};