// frontend/src/pages/Dashboard.tsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FitnessCenter,
  Restaurant,
  History,
  TrendingUp,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { trainingAPI, mealAPI } from '../services/api';
import { TrainingLog, Meal } from '../types';
import { Container, Grid } from '../components/Grid';
import { Card, CardContent, CardHeader } from '../components/Card';
import { Button } from '../components/Button';
import '../components/common.css';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recentTrainings, setRecentTrainings] = useState<TrainingLog[]>([]);
  const [recentMeals, setRecentMeals] = useState<Meal[]>([]);
  const [dailyStats, setDailyStats] = useState({
    mealCount: 0,
    trainingCount: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const [trainingsResponse, mealsRecentResponse, mealsTodayResponse] = await Promise.all([
        trainingAPI.getHistory({ limit: 3 }),
        mealAPI.getAll({ limit: 3 }),
        mealAPI.getAll({ startDate: today, endDate: today }),
      ]);

      setRecentTrainings(trainingsResponse.data);
      setRecentMeals(mealsRecentResponse.data.meals || []);
      setDailyStats({
        mealCount: mealsTodayResponse.data.meals?.length || 0,
        trainingCount: trainingsResponse.data.filter((t: any) =>
          new Date(t.completedAt).toISOString().split('T')[0] === today
        ).length || 0
      });
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCalorieGoal = () => {
    if (!user?.profile) return 2000;

    const { weight, height, age, gender, activityLevel, fitnessGoal } = user.profile;

    let bmr = 10 * weight + 6.25 * height - 5 * age;
    if (gender === 'male') bmr += 5;
    else bmr -= 161;

    const activityMultipliers = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      very_active: 1.725,
    };

    let tdee = bmr * (activityMultipliers[activityLevel as keyof typeof activityMultipliers] || 1.2);

    if (fitnessGoal === 'cutting') tdee -= 500;
    else if (fitnessGoal === 'bulking') tdee += 500;

    return Math.round(tdee);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: 'var(--primary)' }}>
        <h2 className="typography-h2">Loading your progress...</h2>
      </div>
    );
  }

  return (
    <Container className="dashboard-page" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      <header style={{ marginBottom: '3rem' }}>
        <h1 className="typography-h1">
          Welcome back, <span style={{ color: 'var(--primary)' }}>{user?.name || user?.email.split('@')[0]}</span>!
        </h1>
        <p className="typography-body">Here's what's happening with your fitness journey today.</p>
      </header>

      <Grid cols={4}>
        <Card>
          <CardHeader>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FitnessCenter style={{ color: 'var(--primary)' }} />
              <span className="typography-h2" style={{ margin: 0 }}>Trainings</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="typography-stat">{dailyStats.trainingCount}</div>
            <p className="typography-body">Workouts today</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Restaurant style={{ color: 'var(--secondary)' }} />
              <span className="typography-h2" style={{ margin: 0 }}>Meals</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="typography-stat" style={{ color: 'var(--secondary)' }}>{dailyStats.mealCount}</div>
            <p className="typography-body">Logged today</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp style={{ color: 'var(--primary)' }} />
              <span className="typography-h2" style={{ margin: 0 }}>Daily Goal</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="typography-stat">{getCalorieGoal()}</div>
            <p className="typography-body">Calories target</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <History style={{ color: 'var(--text-muted)' }} />
              <span className="typography-h2" style={{ margin: 0 }}>Activity</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="typography-stat" style={{ color: 'var(--text-main)' }}>{recentTrainings.length + recentMeals.length}</div>
            <p className="typography-body">Recent items</p>
          </CardContent>
        </Card>
      </Grid>

      <section style={{ marginTop: '3rem' }}>
        <h2 className="typography-h2">Quick Actions</h2>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <Button onClick={() => navigate('/trainings')} startIcon={<FitnessCenter />}>
            Log Training
          </Button>
          <Button variant="secondary" onClick={() => navigate('/meals')} startIcon={<Restaurant />}>
            Log Meal
          </Button>
          <Button variant="secondary" onClick={() => navigate('/history')}>
            View History
          </Button>
        </div>
      </section>

      <Grid cols={2} style={{ marginTop: '3rem' }}>
        <Card>
          <CardHeader>
            <h2 className="typography-h2">Recent Trainings</h2>
          </CardHeader>
          <CardContent>
            {recentTrainings.length === 0 ? (
              <p className="typography-body">No recent trainings logged yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {recentTrainings.map((log) => (
                  <div key={log.id} style={{ padding: '1rem', background: 'var(--glass)', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
                    <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--primary)' }}>{log.training?.name || 'Strength Training'}</div>
                    <div className="typography-body" style={{ fontSize: '0.9rem' }}>
                      {new Date(log.completedAt).toLocaleDateString()} • {log.duration || '0'} min
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="typography-h2">Today's Meals</h2>
          </CardHeader>
          <CardContent>
            {recentMeals.length === 0 ? (
              <p className="typography-body">No meals logged today.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {recentMeals.map((meal) => (
                  <div key={meal.id} style={{ padding: '1rem', background: 'var(--glass)', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
                    <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--secondary)' }}>{meal.name}</div>
                    <div className="typography-body" style={{ fontSize: '0.9rem' }}>
                      {meal.calories} kcal • {new Date(meal.eatenAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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
