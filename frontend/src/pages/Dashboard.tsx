// frontend/src/pages/Dashboard.tsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { trainingAPI, mealAPI } from '../services/api';
import { TrainingLog, Meal } from '../types';
import { Container, Grid, PageHeader } from '../components/Grid';
import { Card, CardContent, CardHeader } from '../components/Card';
import { Button } from '../components/Button';
import { Spinner } from '../components/Spinner';
import './Dashboard.scss';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recentTrainings, setRecentTrainings] = useState<TrainingLog[]>([]);
  const [recentMeals, setRecentMeals] = useState<Meal[]>([]);
  const [dailyStats, setDailyStats] = useState({ mealCount: 0, trainingCount: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadDashboardData(); }, []);

  const loadDashboardData = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const [trainingsRes, mealsRecentRes, mealsTodayRes] = await Promise.all([
        trainingAPI.getHistory({ limit: 3 }),
        mealAPI.getAll({ limit: 3 }),
        mealAPI.getAll({ startDate: today, endDate: today }),
      ]);
      setRecentTrainings(trainingsRes.data);
      setRecentMeals(mealsRecentRes.data.meals || []);
      setDailyStats({
        mealCount: mealsTodayRes.data.meals?.length || 0,
        trainingCount: trainingsRes.data.filter((t: any) =>
          new Date(t.completedAt).toISOString().split('T')[0] === today
        ).length || 0,
      });
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const getCalorieGoal = () => {
    if (!user?.profile) return 2000;
    const { weight, height, age, gender, activityLevel, fitnessGoal } = user.profile;
    let bmr = 10 * weight + 6.25 * height - 5 * age;
    bmr += gender === 'male' ? 5 : -161;
    const mults: Record<string, number> = { sedentary: 1.2, light: 1.375, moderate: 1.55, very_active: 1.725 };
    let tdee = bmr * (mults[activityLevel] || 1.2);
    if (fitnessGoal === 'cutting') tdee -= 500;
    else if (fitnessGoal === 'bulking') tdee += 500;
    return Math.round(tdee);
  };

  if (loading) return <Spinner fullPage label="Loading your progress..." />;

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <Container className="dashboard animate-in">
      {/* Welcome */}
      <div className="dashboard__welcome">
        <div className="dashboard__welcome-text">
          <h1>{greeting()}, <span className="dashboard__name">{user?.name || user?.email?.split('@')[0]}</span> 👋</h1>
          <p>Here's your fitness snapshot for today.</p>
        </div>
        <Button onClick={() => navigate('/trainings')} size="sm">
          + Log Workout
        </Button>
      </div>

      {/* Stat Cards */}
      <Grid cols={4} className="dashboard__stats">
        <Card variant="stat">
          <div className="card__icon card__icon--primary">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 5v14M18 5v14M2 9h4M18 9h4M2 15h4M18 15h4" />
            </svg>
          </div>
          <div className="card__stat">{dailyStats.trainingCount}</div>
          <div className="card__label">Workouts today</div>
        </Card>

        <Card variant="stat">
          <div className="card__icon card__icon--secondary">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8h1a4 4 0 0 1 0 8h-1M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8zM6 1v3M10 1v3M14 1v3" />
            </svg>
          </div>
          <div className="card__stat" style={{ color: 'var(--secondary)' }}>{dailyStats.mealCount}</div>
          <div className="card__label">Meals logged</div>
        </Card>

        <Card variant="stat">
          <div className="card__icon card__icon--primary">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
              <polyline points="17 6 23 6 23 12" />
            </svg>
          </div>
          <div className="card__stat">{getCalorieGoal()}</div>
          <div className="card__label">Calorie target</div>
        </Card>

        <Card variant="stat">
          <div className="card__icon card__icon--muted">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <div className="card__stat" style={{ color: 'var(--text-main)' }}>
            {recentTrainings.length + recentMeals.length}
          </div>
          <div className="card__label">Recent items</div>
        </Card>
      </Grid>

      {/* Quick Actions */}
      <div className="dashboard__actions">
        <h2 className="dashboard__section-title">Quick Actions</h2>
        <div className="dashboard__action-btns">
          <Button onClick={() => navigate('/trainings')} startIcon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 5v14M18 5v14M2 9h4M18 9h4M2 15h4M18 15h4" /></svg>
          }>
            Log Training
          </Button>
          <Button variant="secondary" onClick={() => navigate('/meals')} startIcon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" /></svg>
          }>
            Log Meal
          </Button>
          <Button variant="secondary" onClick={() => navigate('/history')} startIcon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
          }>
            View History
          </Button>
        </div>
      </div>

      {/* Recent activity */}
      <Grid cols={2} className="dashboard__recent">
        <Card>
          <CardHeader>
            <h2>Recent Trainings</h2>
          </CardHeader>
          <CardContent>
            {recentTrainings.length === 0 ? (
              <div className="dashboard__empty">
                <div className="dashboard__empty-icon">🏋️</div>
                <p>No recent trainings.<br />Time to hit the gym!</p>
                <Button size="sm" variant="secondary" onClick={() => navigate('/trainings')}>
                  Create Training
                </Button>
              </div>
            ) : (
              <div className="dashboard__list">
                {recentTrainings.map((log) => (
                  <div key={log.id} className="dashboard__list-item">
                    <div className="dashboard__list-dot dashboard__list-dot--primary" />
                    <div className="dashboard__list-info">
                      <div className="dashboard__list-name">{log.training?.name || 'Strength Training'}</div>
                      <div className="dashboard__list-meta">
                        {new Date(log.completedAt).toLocaleDateString()} • {log.duration || '0'} min
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2>Today's Meals</h2>
          </CardHeader>
          <CardContent>
            {recentMeals.length === 0 ? (
              <div className="dashboard__empty">
                <div className="dashboard__empty-icon">🥗</div>
                <p>No meals logged yet.<br />Fuel your gains!</p>
                <Button size="sm" variant="secondary" onClick={() => navigate('/meals')}>
                  Log Meal
                </Button>
              </div>
            ) : (
              <div className="dashboard__list">
                {recentMeals.map((meal) => (
                  <div key={meal.id} className="dashboard__list-item">
                    <div className="dashboard__list-dot dashboard__list-dot--secondary" />
                    <div className="dashboard__list-info">
                      <div className="dashboard__list-name">{meal.name}</div>
                      <div className="dashboard__list-meta">
                        {meal.calories} kcal • {new Date(meal.eatenAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Container>
  );
};

export default Dashboard;
