// frontend/src/pages/Trainings.tsx
import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  Grid,
  Card,
  CardContent,
  CardActions,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  List,
  ListItem,
  ListItemText,
} from '@mui/material';
import {
  Add,
  Delete,
  FitnessCenter,
  CheckCircle,
  Edit,
} from '@mui/icons-material';
import { trainingAPI } from '../services/api';
import { Training, ExerciseInTraining } from '../types';
import { format } from 'date-fns';
import TrainingForm from './TrainingForm';

const Trainings: React.FC = () => {
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [loading, setLoading] = useState(true);
  const [openCreateDialog, setOpenCreateDialog] = useState(false);
  const [openLogDialog, setOpenLogDialog] = useState(false);
  const [selectedTraining, setSelectedTraining] = useState<Training | null>(null);
  const [editingTraining, setEditingTraining] = useState<Training | null>(null);

  useEffect(() => {
    loadTrainings();
  }, []);

  const loadTrainings = async () => {
    try {
      const response = await trainingAPI.getAll();
      setTrainings(response.data);
    } catch (error) {
      console.error('Failed to load trainings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogTraining = (training: Training) => {
    setSelectedTraining(training);
    setOpenLogDialog(true);
  };

  const handleCompleteLog = async (notes?: string, duration?: number) => {
    if (!selectedTraining) return;

    try {
      // Capture exercise details at the time of logging
      const exerciseDetails = selectedTraining.exercises.map(ex => ({
        exerciseId: ex.exerciseId,
        name: ex.exercise.name,
        sets: ex.sets,
        reps: ex.reps,
        weight: ex.weight,
      }));

      await trainingAPI.log({
        trainingId: selectedTraining.id,
        notes,
        duration,
        exercises: exerciseDetails,
      });

      alert('Training logged successfully!');
      setOpenLogDialog(false);
      setSelectedTraining(null);
    } catch (error) {
      console.error('Failed to log training:', error);
      alert('Failed to log training');
    }
  };

  const handleDeleteTraining = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this training?')) {
      try {
        await trainingAPI.delete(id);
        setTrainings(trainings.filter(t => t.id !== id));
      } catch (error) {
        console.error('Failed to delete training:', error);
        alert('Failed to delete training');
      }
    }
  };

  const handleEditTraining = (training: Training) => {
    setEditingTraining(training);
    setOpenCreateDialog(true);
  };

  const handleCloseCreateDialog = () => {
    setOpenCreateDialog(false);
    setEditingTraining(null);
  };

  if (loading) {
    return (
      <Container>
        <Typography>Loading trainings...</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 2, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Trainings</Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setOpenCreateDialog(true)}
        >
          Create Training
        </Button>
      </Box>

      {trainings.length === 0 ? (
        <Paper sx={{ p: 3, textAlign: 'center' }}>
          <FitnessCenter sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            No trainings yet
          </Typography>
          <Typography color="text.secondary" paragraph>
            Create your first training plan to get started with your fitness journey.
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setOpenCreateDialog(true)}
          >
            Create Your First Training
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {trainings.map((training) => (
            <Grid size={{ xs: 12, sm: 12, md: 6 }} key={training.id}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.2s',
                  '&:hover': { transform: 'scale(1.02)' }
                }}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" gutterBottom>
                    {training.name}
                  </Typography>
                  <Typography color="text.secondary" gutterBottom>
                    Type: {training.type.replace('_', ' ').toUpperCase()}
                  </Typography>
                  {training.description && (
                    <Typography paragraph>
                      {training.description}
                    </Typography>
                  )}

                  <Typography variant="subtitle2" gutterBottom>
                    Exercises:
                  </Typography>
                  <List dense>
                    {training.exercises.map((ex) => (
                      <ListItem key={ex.id}>
                        <ListItemText
                          primary={ex.exercise.name}
                          secondary={`${ex.sets} sets × ${ex.reps} reps${ex.weight ? ` @ ${ex.weight}kg` : ''}`}
                        />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
                <CardActions>
                  <Button
                    size="small"
                    startIcon={<CheckCircle />}
                    onClick={() => handleLogTraining(training)}
                  >
                    Log Completion
                  </Button>
                  <Button size="small" startIcon={<Edit />} onClick={() => handleEditTraining(training)}>
                    Edit
                  </Button>
                  <IconButton
                    size="small"
                    onClick={() => handleDeleteTraining(training.id)}
                    sx={{ ml: 'auto' }}
                  >
                    <Delete />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Log Training Dialog */}
      <Dialog open={openLogDialog} onClose={() => setOpenLogDialog(false)}>
        <DialogTitle>Log Training Completion</DialogTitle>
        <DialogContent>
          {selectedTraining && (
            <Box>
              <Typography variant="h6" gutterBottom>
                {selectedTraining.name}
              </Typography>
              <TextField
                fullWidth
                label="Notes (Optional)"
                multiline
                rows={3}
                margin="normal"
                id="notes"
              />
              <TextField
                fullWidth
                label="Duration (minutes)"
                type="number"
                margin="normal"
                id="duration"
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenLogDialog(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={() => {
              const notes = (document.getElementById('notes') as HTMLInputElement)?.value;
              const duration = parseInt((document.getElementById('duration') as HTMLInputElement)?.value || '0');
              handleCompleteLog(notes, duration);
            }}
          >
            Log Completion
          </Button>
        </DialogActions>
      </Dialog>

      <TrainingForm
        open={openCreateDialog}
        onClose={handleCloseCreateDialog}
        onSuccess={() => {
          loadTrainings();
          handleCloseCreateDialog();
        }}
        training={editingTraining}
      />
    </Container>
  );
};

export default Trainings;