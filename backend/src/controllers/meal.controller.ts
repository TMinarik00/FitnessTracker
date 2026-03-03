// backend/src/controllers/meal.controller.ts
import { Request, Response } from 'express';
import { prisma } from '../config/db';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { AuthRequest } from '../middleware/auth';

// Configure multer for image upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/meals';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

export const uploadMiddleware = upload.single('photo');

export const createMeal = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { name, calories, protein, carbs, fat, notes, eatenAt } = req.body;
    
    let photoUrl = null;
    if (req.file) {
      photoUrl = `/uploads/meals/${req.file.filename}`;
    }

    const meal = await prisma.meal.create({
      data: {
        userId,
        name,
        calories: parseInt(calories),
        protein: protein ? parseInt(protein) : null,
        carbs: carbs ? parseInt(carbs) : null,
        fat: fat ? parseInt(fat) : null,
        photoUrl,
        notes,
        eatenAt: eatenAt ? new Date(eatenAt) : new Date(),
      },
    });

    res.status(201).json(meal);
  } catch (error) {
    console.error('Create meal error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getMeals = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { startDate, endDate, limit = 20, offset = 0 } = req.query;

    const where: any = { userId };
    
    if (startDate || endDate) {
      where.eatenAt = {};
      if (startDate) {
        // Parse as UTC to avoid timezone issues
        const start = new Date(startDate as string + 'T00:00:00.000Z');
        where.eatenAt.gte = start;
      }
      if (endDate) {
        // Parse as UTC and set to end of day
        const end = new Date(endDate as string + 'T23:59:59.999Z');
        where.eatenAt.lte = end;
      }
    }

    const meals = await prisma.meal.findMany({
      where,
      orderBy: {
        eatenAt: 'desc',
      },
      take: parseInt(limit as string),
      skip: parseInt(offset as string),
    });

    // Calculate daily totals
    const dailyTotals = await prisma.meal.groupBy({
      by: ['eatenAt'],
      where: { userId },
      _sum: {
        calories: true,
        protein: true,
        carbs: true,
        fat: true,
      },
    });

    res.json({
      meals,
      dailyTotals,
    });
  } catch (error) {
    console.error('Get meals error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateMeal = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const id = req.params.id as string;
    const { name, calories, protein, carbs, fat, notes, eatenAt } = req.body;

    // Check if meal exists and belongs to user
    const existingMeal = await prisma.meal.findFirst({
      where: { id, userId },
    });

    if (!existingMeal) {
      return res.status(404).json({ message: 'Meal not found' });
    }

    let photoUrl = existingMeal.photoUrl;
    if (req.file) {
      // Delete old photo if it exists
      if (existingMeal.photoUrl) {
        const oldPhotoPath = path.join(process.cwd(), existingMeal.photoUrl);
        if (fs.existsSync(oldPhotoPath)) {
          fs.unlinkSync(oldPhotoPath);
        }
      }
      photoUrl = `/uploads/meals/${req.file.filename}`;
    }

    const meal = await prisma.meal.update({
      where: { id },
      data: {
        name,
        calories: parseInt(calories),
        protein: protein ? parseInt(protein) : null,
        carbs: carbs ? parseInt(carbs) : null,
        fat: fat ? parseInt(fat) : null,
        photoUrl,
        notes,
        eatenAt: eatenAt ? new Date(eatenAt) : existingMeal.eatenAt,
      },
    });

    res.json(meal);
  } catch (error) {
    console.error('Update meal error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteMeal = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const id = req.params.id as string;

    // Check if meal exists and belongs to user
    const meal = await prisma.meal.findFirst({
      where: { id, userId },
    });

    if (!meal) {
      return res.status(404).json({ message: 'Meal not found' });
    }

    // Delete photo if it exists
    if (meal.photoUrl) {
      const photoPath = path.join(process.cwd(), meal.photoUrl);
      if (fs.existsSync(photoPath)) {
        fs.unlinkSync(photoPath);
      }
    }

    await prisma.meal.delete({
      where: { id },
    });

    res.json({ message: 'Meal deleted successfully' });
  } catch (error) {
    console.error('Delete meal error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};