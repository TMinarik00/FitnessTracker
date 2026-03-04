// frontend/src/pages/Onboarding.tsx
import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { profileAPI } from '../services/api';
import { Input } from '../components/Input';
import { Select } from '../components/Input';
import { Button } from '../components/Button';
import './Onboarding.scss';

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

const steps = [
  { label: 'Personal Info', icon: '👤' },
  { label: 'Fitness Goals', icon: '🎯' },
  { label: 'Training Style', icon: '💪' },
];

const Onboarding: React.FC = () => {
  const [activeStep, setActiveStep] = React.useState(0);
  const [error, setError] = React.useState('');
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileForm>({ resolver: zodResolver(profileSchema) });

  const onSubmit = async (data: ProfileForm) => {
    try {
      setError('');
      await profileAPI.createOrUpdate(data);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save profile');
    }
  };

  const renderStep = (step: number) => {
    switch (step) {
      case 0:
        return (
          <div className="onboarding__fields">
            <Input
              label="Age"
              type="number"
              placeholder="25"
              error={errors.age?.message as string}
              {...register('age', { valueAsNumber: true })}
            />
            <div className="onboarding__row">
              <Input
                label="Height (cm)"
                type="number"
                placeholder="175"
                error={errors.height?.message as string}
                {...register('height', { valueAsNumber: true })}
              />
              <Input
                label="Weight (kg)"
                type="number"
                placeholder="75"
                error={errors.weight?.message as string}
                {...register('weight', { valueAsNumber: true })}
              />
            </div>
            <Select
              label="Gender"
              error={errors.gender?.message as string}
              options={[
                { value: 'male', label: 'Male' },
                { value: 'female', label: 'Female' },
                { value: 'other', label: 'Other' },
              ]}
              placeholder="Select gender"
              {...register('gender')}
            />
          </div>
        );
      case 1:
        return (
          <div className="onboarding__fields">
            <p className="onboarding__step-desc">What's your primary fitness goal?</p>
            <div className="onboarding__goal-grid">
              {[
                { value: 'cutting', label: 'Cut 🔥', desc: 'Lose fat & get lean' },
                { value: 'bulking', label: 'Bulk 💪', desc: 'Build muscle & mass' },
                { value: 'maintaining', label: 'Maintain ⚖️', desc: 'Stay in great shape' },
              ].map(goal => (
                <label key={goal.value} className="onboarding__goal-card">
                  <input type="radio" value={goal.value} {...register('fitnessGoal')} className="onboarding__goal-radio" />
                  <div className="onboarding__goal-content">
                    <div className="onboarding__goal-label">{goal.label}</div>
                    <div className="onboarding__goal-desc">{goal.desc}</div>
                  </div>
                </label>
              ))}
            </div>
            {errors.fitnessGoal && <span className="onboarding__error">{errors.fitnessGoal.message as string}</span>}

            <Select
              label="Experience Level"
              error={errors.experienceLevel?.message as string}
              options={[
                { value: 'beginner', label: 'Beginner (< 1 year)' },
                { value: 'intermediate', label: 'Intermediate (1–3 years)' },
                { value: 'advanced', label: 'Advanced (3+ years)' },
              ]}
              placeholder="Select your level"
              {...register('experienceLevel')}
            />
          </div>
        );
      case 2:
        return (
          <div className="onboarding__fields">
            <p className="onboarding__step-desc">How do you prefer to train?</p>
            <div className="onboarding__goal-grid">
              {[
                { value: 'gym', label: 'Gym 🏋️', desc: 'Weights & machines' },
                { value: 'calisthenics', label: 'Calisthenics 🤸', desc: 'Bodyweight training' },
                { value: 'home', label: 'Home 🏠', desc: 'Home workouts' },
              ].map(opt => (
                <label key={opt.value} className="onboarding__goal-card">
                  <input type="radio" value={opt.value} {...register('trainingType')} className="onboarding__goal-radio" />
                  <div className="onboarding__goal-content">
                    <div className="onboarding__goal-label">{opt.label}</div>
                    <div className="onboarding__goal-desc">{opt.desc}</div>
                  </div>
                </label>
              ))}
            </div>
            {errors.trainingType && <span className="onboarding__error">{errors.trainingType.message as string}</span>}

            <Select
              label="Activity Level"
              error={errors.activityLevel?.message as string}
              options={[
                { value: 'sedentary', label: 'Sedentary – little or no exercise' },
                { value: 'light', label: 'Light – 1–3 days/week' },
                { value: 'moderate', label: 'Moderate – 3–5 days/week' },
                { value: 'very_active', label: 'Very Active – 6–7 days/week' },
              ]}
              placeholder="Select activity level"
              {...register('activityLevel')}
            />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="onboarding-page">
      <div className="auth-page__orb auth-page__orb--1" />
      <div className="auth-page__orb auth-page__orb--2" />

      <div className="onboarding-card animate-in">
        {/* Header */}
        <div className="onboarding-card__header">
          <div className="auth-card__logo">
            <div className="auth-card__logo-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 5v14M18 5v14M2 9h4M18 9h4M2 15h4M18 15h4" />
              </svg>
            </div>
            <span className="auth-card__logo-text">FitTrack</span>
          </div>
          <h1 className="auth-card__title">Set Up Your Profile</h1>
          <p className="auth-card__subtitle">Help us personalize your fitness experience</p>
        </div>

        {/* Stepper */}
        <div className="onboarding__stepper">
          {steps.map((step, i) => (
            <div
              key={step.label}
              className={`onboarding__step ${i === activeStep ? 'onboarding__step--active' : ''} ${i < activeStep ? 'onboarding__step--done' : ''}`}
            >
              <div className="onboarding__step-dot">
                {i < activeStep ? '✓' : i + 1}
              </div>
              <span className="onboarding__step-label">{step.label}</span>
            </div>
          ))}
        </div>

        {error && (
          <div className="auth-alert auth-alert--error">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /></svg>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          {renderStep(activeStep)}

          <div className="onboarding__nav">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setActiveStep(p => p - 1)}
              disabled={activeStep === 0}
            >
              ← Back
            </Button>

            {activeStep < steps.length - 1 ? (
              <Button type="button" onClick={() => setActiveStep(p => p + 1)}>
                Next →
              </Button>
            ) : (
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Saving...' : 'Complete Setup 🚀'}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default Onboarding;