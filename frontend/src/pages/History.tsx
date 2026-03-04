// frontend/src/pages/History.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { trainingAPI, mealAPI } from '../services/api';
import { TrainingLog, Meal } from '../types';
import { format } from 'date-fns';
import { Container, Grid } from '../components/Grid';
import { Button } from '../components/Button';
import { Spinner } from '../components/Spinner';
import { Badge } from '../components/Badge';
import './History.scss';

const History: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [trainingHistory, setTrainingHistory] = useState<TrainingLog[]>([]);
  const [mealHistory, setMealHistory] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const [trainingsResponse, mealsResponse] = await Promise.all([
        trainingAPI.getHistory({ limit: 100 }),
        mealAPI.getAll({ limit: 100 }),
      ]);

      setTrainingHistory(trainingsResponse.data);
      setMealHistory(mealsResponse.data.meals || []);
    } catch (error) {
      console.error('Failed to load history:', error);
    } finally {
      setLoading(false);
    }
  };

  const groupByDate = <T extends { completedAt?: string; eatenAt?: string }>(items: T[]): Record<string, T[]> => {
    return items.reduce((groups, item) => {
      const date = format(new Date(item.completedAt || item.eatenAt || ''), 'yyyy-MM-dd');
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(item);
      return groups;
    }, {} as Record<string, T[]>);
  };

  const trainingGroups = groupByDate(trainingHistory);
  const mealGroups = groupByDate(mealHistory);

  if (loading) return <Spinner fullPage label="Loading activity history..." />;

  const tabs = [
    { label: 'Trainings', icon: '🏋️' },
    { label: 'Meals', icon: '🍲' },
    { label: 'Overview', icon: '📊' }
  ];

  return (
    <Container className="history-page">
      <div className="history-page__header">
        <h1>Activity <span style={{ color: 'var(--primary)' }}>History</span></h1>
        <div className="history-page__tabs">
          {tabs.map((tab, idx) => (
            <button
              key={tab.label}
              className={`history-page__tab-btn ${tabValue === idx ? 'history-page__tab-btn--active' : ''}`}
              onClick={() => setTabValue(idx)}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {tabValue === 0 && (
        <div className="history-page__section">
          {Object.keys(trainingGroups).length === 0 ? (
            <div className="history-page__empty">
              <div className="history-page__empty-icon">🏋️</div>
              <p>No training history yet. Time to log your first workout!</p>
              <Button size="sm" onClick={() => navigate('/trainings')}>Log Training</Button>
            </div>
          ) : (
            Object.entries(trainingGroups)
              .sort(([dateA], [dateB]) => dateB.localeCompare(dateA))
              .map(([date, trainings]) => (
                <div key={date} className="history-page__day">
                  <div className="history-page__date-divider">
                    <span>{format(new Date(date), 'EEEE, MMMM d')}</span>
                  </div>
                  <div className="history-page__list">
                    {trainings.map((log) => (
                      <div key={log.id} className="history-page__item">
                        <div className="history-page__item-icon">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M6 5v14M18 5v14M2 9h4M18 9h4M2 15h4M18 15h4" />
                          </svg>
                        </div>
                        <div className="history-page__item-content">
                          <div className="history-page__item-title">{log.training?.name || 'Workout'}</div>
                          <div className="history-page__item-meta">
                            <span>{format(new Date(log.completedAt), 'h:mm a')}</span>
                            <span className="history-page__item-dot" />
                            <span>{log.duration || 0} minutes</span>
                            {log.training?.type && (
                              <>
                                <span className="history-page__item-dot" />
                                <Badge variant="primary" size="sm">
                                  {log.training.type.replace('_', ' ').toUpperCase()}
                                </Badge>
                              </>
                            )}
                          </div>
                          {log.notes && (
                            <div className="history-page__item-notes">"{log.notes}"</div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
          )}
        </div>
      )}

      {tabValue === 1 && (
        <div className="history-page__section">
          {Object.keys(mealGroups).length === 0 ? (
            <div className="history-page__empty">
              <div className="history-page__empty-icon">🥗</div>
              <p>No meal history yet. Log your first meal to track progress!</p>
              <Button size="sm" onClick={() => navigate('/meals')}>Log Meal</Button>
            </div>
          ) : (
            Object.entries(mealGroups)
              .sort(([dateA], [dateB]) => dateB.localeCompare(dateA))
              .map(([date, meals]) => (
                <div key={date} className="history-page__day">
                  <div className="history-page__date-divider">
                    <span>{format(new Date(date), 'EEEE, MMMM d')}</span>
                  </div>
                  <div className="history-page__grid">
                    {meals.map((meal) => (
                      <div key={meal.id} className="meal-card-history">
                        {meal.photoUrl && (
                          <img
                            src={meal.photoUrl.startsWith('http') ? meal.photoUrl : `http://localhost:5000${meal.photoUrl}`}
                            alt={meal.name}
                            className="meal-card-history__image"
                          />
                        )}
                        <div className="meal-card-history__content">
                          <div className="meal-card-history__time">
                            {format(new Date(meal.eatenAt), 'h:mm a')}
                          </div>
                          <div className="meal-card-history__name">{meal.name}</div>
                          <div className="meal-card-history__stats">
                            {meal.protein && <Badge variant="primary" size="sm">P: {meal.protein}g</Badge>}
                            {meal.carbs && <Badge variant="secondary" size="sm">C: {meal.carbs}g</Badge>}
                            {meal.fat && <Badge variant="danger" size="sm">F: {meal.fat}g</Badge>}
                          </div>
                          <div className="meal-card-history__total-cals">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>
                            {meal.calories} kcal
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
          )}
        </div>
      )}

      {tabValue === 2 && (
        <div className="history-page__section">
          <h2>Weekly Summary</h2>
          <div className="overview-stats">
            <div className="overview-stats__card">
              <div className="overview-stats__card-val">{trainingHistory.length}</div>
              <div className="overview-stats__card-label">Total Workouts</div>
            </div>
            <div className="overview-stats__card">
              <div className="overview-stats__card-val">{mealHistory.length}</div>
              <div className="overview-stats__card-label">Meals Logged</div>
            </div>
            <div className="overview-stats__card">
              <div className="overview-stats__card-val">
                {trainingHistory.reduce((sum, t) => sum + (t.duration || 0), 0)}
              </div>
              <div className="overview-stats__card-label">Total Minutes</div>
            </div>
          </div>
        </div>
      )}
    </Container>
  );
};

export default History;
