// frontend/src/pages/History.tsx
import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Chip,
  Divider,
} from '@mui/material';
import {
  FitnessCenter,
  Restaurant,
  Timeline,
} from '@mui/icons-material';
import { trainingAPI, mealAPI } from '../services/api';
import { TrainingLog, Meal } from '../types';
import { format, isSameDay } from 'date-fns';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`history-tabpanel-${index}`}
      aria-labelledby={`history-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const History: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [trainingHistory, setTrainingHistory] = useState<TrainingLog[]>([]);
  const [mealHistory, setMealHistory] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const [trainingsResponse, mealsResponse] = await Promise.all([
        trainingAPI.getHistory({ limit: 50 }),
        mealAPI.getAll({ limit: 50 }),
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

  if (loading) {
    return (
      <Container>
        <Typography>Loading history...</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 2, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        History
      </Typography>

      <Paper sx={{ width: '100%' }}>
        <Tabs
          value={tabValue}
          onChange={(_, newValue) => setTabValue(newValue)}
          indicatorColor="primary"
          textColor="primary"
          variant="fullWidth"
        >
          <Tab icon={<FitnessCenter />} label="Trainings" />
          <Tab icon={<Restaurant />} label="Meals" />
          <Tab icon={<Timeline />} label="Overview" />
        </Tabs>

        <TabPanel value={tabValue} index={0}>
          {Object.keys(trainingGroups).length === 0 ? (
            <Typography color="text.secondary" align="center">
              No training history yet. Complete your first training!
            </Typography>
          ) : (
            Object.entries(trainingGroups)
              .sort(([dateA], [dateB]) => dateB.localeCompare(dateA))
              .map(([date, trainings]) => (
                <Box key={date} sx={{ mb: 4 }}>
                  <Typography variant="h6" gutterBottom>
                    {format(new Date(date), 'EEEE, MMMM d, yyyy')}
                  </Typography>
                  <List>
                    {trainings.map((log) => (
                      <React.Fragment key={log.id}>
                        <ListItem alignItems="flex-start">
                          <ListItemAvatar>
                            <Avatar>
                              <FitnessCenter />
                            </Avatar>
                          </ListItemAvatar>
                          <ListItemText
                            primary={log.training?.name || 'Unknown Training'}
                            secondary={
                              <Box component="span">
                                <Typography component="span" variant="body2" color="text.primary">
                                  {format(new Date(log.completedAt), 'h:mm a')}
                                  {log.duration && ` • ${log.duration} minutes`}
                                </Typography>
                                {log.notes && (
                                  <Typography component="div" variant="body2" color="text.secondary">
                                    {log.notes}
                                  </Typography>
                                )}
                              </Box>
                            }
                          />
                          <Chip
                            label={log.training?.type?.replace('_', ' ').toUpperCase() || 'CUSTOM'}
                            size="small"
                            variant="outlined"
                          />
                        </ListItem>
                        <Divider variant="inset" component="li" />
                      </React.Fragment>
                    ))}
                  </List>
                </Box>
              ))
          )}
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          {Object.keys(mealGroups).length === 0 ? (
            <Typography color="text.secondary" align="center">
              No meal history yet. Log your first meal!
            </Typography>
          ) : (
            Object.entries(mealGroups)
              .sort(([dateA], [dateB]) => dateB.localeCompare(dateA))
              .map(([date, meals]) => (
                <Box key={date} sx={{ mb: 4 }}>
                  <Typography variant="h6" gutterBottom>
                    {format(new Date(date), 'EEEE, MMMM d, yyyy')}
                  </Typography>
                  <Box
                    sx={{
                      display: 'grid',
                      gap: 2,
                      gridTemplateColumns: {
                        xs: '1fr',
                        sm: 'repeat(2, 1fr)',
                        md: 'repeat(3, 1fr)'
                      }
                    }}
                  >
                    {meals.map((meal) => (
                      <Paper key={meal.id} sx={{ p: 2, display: 'flex', flexDirection: 'column' }}>
                        {meal.photoUrl && (
                          <Box sx={{ mb: 1 }}>
                            <img
                              src={meal.photoUrl.startsWith('http') ? meal.photoUrl : `http://localhost:5000${meal.photoUrl}`}
                              alt={meal.name}
                              style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '8px' }}
                            />
                          </Box>
                        )}
                        <Typography variant="subtitle1" gutterBottom>
                          {meal.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {format(new Date(meal.eatenAt), 'h:mm a')} • {meal.calories} cal
                        </Typography>
                        {(meal.protein || meal.carbs || meal.fat) && (
                          <Box sx={{ mt: 1 }}>
                            {meal.protein && (
                              <Chip size="small" label={`P: ${meal.protein}g`} sx={{ mr: 0.5 }} />
                            )}
                            {meal.carbs && (
                              <Chip size="small" label={`C: ${meal.carbs}g`} sx={{ mr: 0.5 }} />
                            )}
                            {meal.fat && (
                              <Chip size="small" label={`F: ${meal.fat}g`} />
                            )}
                          </Box>
                        )}
                      </Paper>
                    ))}
                  </Box>
                </Box>
              ))
          )}
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <Typography variant="h6" gutterBottom>
            Weekly Overview
          </Typography>
          <Typography color="text.secondary" paragraph>
            Overview feature coming soon! Track your progress over time.
          </Typography>
          <Paper sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="body1">
              Total Trainings: {trainingHistory.length}
            </Typography>
            <Typography variant="body1">
              Total Meals Logged: {mealHistory.length}
            </Typography>
          </Paper>
        </TabPanel>
      </Paper>
    </Container>
  );
};

export default History;