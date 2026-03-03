import { Request, Response } from 'express';
import { prisma } from '../config/db';
import { AuthRequest } from '../middleware/auth';

export const createOrUpdateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const {
      age,
      height,
      weight,
      gender,
      fitnessGoal,
      trainingType,
      activityLevel,
      experienceLevel,
    } = req.body;

    // Validate required fields
    if (!age || !height || !weight || !fitnessGoal || !trainingType || !activityLevel || !experienceLevel) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const profile = await prisma.profile.upsert({
      where: { userId },
      update: {
        age: parseInt(age),
        height: parseFloat(height),
        weight: parseFloat(weight),
        gender,
        fitnessGoal,
        trainingType,
        activityLevel,
        experienceLevel,
      },
      create: {
        userId,
        age: parseInt(age),
        height: parseFloat(height),
        weight: parseFloat(weight),
        gender,
        fitnessGoal,
        trainingType,
        activityLevel,
        experienceLevel,
      },
    });

    res.json({
      message: 'Profile saved successfully',
      profile,
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    
    const profile = await prisma.profile.findUnique({
      where: { userId },
    });

    if (!profile) {
      return res.status(404).json({ message: 'Profile not found. Please complete onboarding.' });
    }

    res.json(profile);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};