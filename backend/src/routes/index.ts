import express from 'express';
import { authMiddleware } from '../middleware/auth';
import * as authController from '../controllers/auth.controller';
import * as profileController from '../controllers/profile.controller';
import * as trainingController from '../controllers/training.controller';
import * as exerciseController from '../controllers/exercise.controller';
import * as mealController from '../controllers/meal.controller';

const router = express.Router();

// Auth routes
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);
router.get('/auth/me', authMiddleware, authController.getCurrentUser);

// Profile routes
router.post('/profile', authMiddleware, profileController.createOrUpdateProfile);
router.get('/profile', authMiddleware, profileController.getProfile);

// Training routes
router.post('/trainings', authMiddleware, trainingController.createTraining);
router.get('/trainings', authMiddleware, trainingController.getTrainings);
router.put('/trainings/:id', authMiddleware, trainingController.updateTraining);
router.delete('/trainings/:id', authMiddleware, trainingController.deleteTraining);
router.post('/trainings/log', authMiddleware, trainingController.logTraining);
router.get('/trainings/history', authMiddleware, trainingController.getTrainingHistory);

// Exercise routes
router.get('/exercises', exerciseController.getExercises);
router.post('/exercises', exerciseController.createExercise);
router.get('/exercises/filters', exerciseController.getExerciseFilters);

router.post('/meals', 
  authMiddleware,
  mealController.uploadMiddleware,
  mealController.createMeal
);
router.get('/meals', authMiddleware, mealController.getMeals);
router.put('/meals/:id',
  authMiddleware,
  mealController.uploadMiddleware,
  mealController.updateMeal
);
router.delete('/meals/:id', authMiddleware, mealController.deleteMeal);

// Serve uploaded files
router.use('/uploads', express.static('uploads'));

export default router;