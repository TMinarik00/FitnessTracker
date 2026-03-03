import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  MenuItem,
  Stepper,
  Step,
  StepLabel,
  Alert,
} from '@mui/material';
import { profileAPI } from '../services/api';

const profileSchema = z.object({
  age: z.number().min(13).max(100),
  height: z.number().min(100).max(250),
  weight: z.number().min(30).max(300),
  gender: z.enum(['male', 'female', 'other']),
  fitnessGoal: z.enum(['cutting', 'bulking', 'maintaining']),
  trainingType: z.enum(['gym', 'calisthenics', 'home']),
  activityLevel: z.enum(['sedentary', 'light', 'moderate', 'very_active']),
  experienceLevel: z.enum(['beginner', 'intermediate', 'advanced']),
});

type ProfileForm = z.infer<typeof profileSchema>;

const steps = ['Personal Info', 'Fitness Goals', 'Training Preferences'];

const Onboarding: React.FC = () => {
  const [activeStep, setActiveStep] = React.useState(0);
  const [error, setError] = React.useState('');
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
  });

  useEffect(() => {
    // Check if profile already exists
    profileAPI.get().catch(() => {
      // Profile doesn't exist, continue onboarding
    });
  }, []);

  const handleNext = () => {
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const onSubmit = async (data: ProfileForm) => {
    try {
      setError('');
      await profileAPI.createOrUpdate(data);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save profile');
    }
  };

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <>
            <TextField
              fullWidth
              label="Age"
              type="number"
              {...register('age', { valueAsNumber: true })}
              error={!!errors.age}
              helperText={errors.age?.message as React.ReactNode}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Height (cm)"
              type="number"
              {...register('height', { valueAsNumber: true })}
              error={!!errors.height}
              helperText={errors.height?.message as React.ReactNode}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Weight (kg)"
              type="number"
              {...register('weight', { valueAsNumber: true })}
              error={!!errors.weight}
              helperText={errors.weight?.message as React.ReactNode}
              margin="normal"
            />
            <TextField
              select
              fullWidth
              label="Gender"
              {...register('gender')}
              error={!!errors.gender}
              helperText={errors.gender?.message as React.ReactNode}
              margin="normal"
            >
              <MenuItem value="male">Male</MenuItem>
              <MenuItem value="female">Female</MenuItem>
              <MenuItem value="other">Other</MenuItem>
            </TextField>
          </>
        );
      case 1:
        return (
          <>
            <TextField
              select
              fullWidth
              label="Fitness Goal"
              {...register('fitnessGoal')}
              error={!!errors.fitnessGoal}
              helperText={errors.fitnessGoal?.message as React.ReactNode}
              margin="normal"
            >
              <MenuItem value="cutting">Shredding/Cutting</MenuItem>
              <MenuItem value="bulking">Bulking</MenuItem>
              <MenuItem value="maintaining">Maintaining</MenuItem>
            </TextField>
            <TextField
              select
              fullWidth
              label="Experience Level"
              {...register('experienceLevel')}
              error={!!errors.experienceLevel}
              helperText={errors.experienceLevel?.message as React.ReactNode}
              margin="normal"
            >
              <MenuItem value="beginner">Beginner</MenuItem>
              <MenuItem value="intermediate">Intermediate</MenuItem>
              <MenuItem value="advanced">Advanced</MenuItem>
            </TextField>
          </>
        );
      case 2:
        return (
          <>
            <TextField
              select
              fullWidth
              label="Training Type"
              {...register('trainingType')}
              error={!!errors.trainingType}
              helperText={errors.trainingType?.message as React.ReactNode}
              margin="normal"
            >
              <MenuItem value="gym">Gym</MenuItem>
              <MenuItem value="calisthenics">Calisthenics</MenuItem>
              <MenuItem value="home">Home Workouts</MenuItem>
            </TextField>
            <TextField
              select
              fullWidth
              label="Activity Level"
              {...register('activityLevel')}
              error={!!errors.activityLevel}
              helperText={errors.activityLevel?.message as React.ReactNode}
              margin="normal"
            >
              <MenuItem value="sedentary">Sedentary (little or no exercise)</MenuItem>
              <MenuItem value="light">Light (exercise 1-3 times/week)</MenuItem>
              <MenuItem value="moderate">Moderate (exercise 3-5 times/week)</MenuItem>
              <MenuItem value="very_active">Very Active (exercise 6-7 times/week)</MenuItem>
            </TextField>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 4 }}>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant="h4" component="h1" gutterBottom align="center">
            Complete Your Profile
          </Typography>
          <Typography variant="body1" gutterBottom align="center" color="text.secondary">
            Help us personalize your fitness journey
          </Typography>

          <Stepper activeStep={activeStep} sx={{ mt: 4, mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            {renderStepContent(activeStep)}

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
              <Button
                onClick={handleBack}
                disabled={activeStep === 0}
              >
                Back
              </Button>

              {activeStep < steps.length - 1 ? (
                <Button onClick={handleNext} variant="contained">
                  Next
                </Button>
              ) : (
                <Button
                  type="submit"
                  variant="contained"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Saving...' : 'Complete Profile'}
                </Button>
              )}
            </Box>
          </form>
        </Paper>
      </Box>
    </Container>
  );
};

export default Onboarding;