// frontend/src/components/TrainingForm.tsx
import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  IconButton,
  MenuItem,
  Typography,
  Autocomplete,
} from '@mui/material';
import { Add, Delete } from '@mui/icons-material';
import { exerciseAPI, trainingAPI } from '../services/api';
import { Exercise } from '../types';

interface TrainingFormProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  training?: any | null;
}

const TrainingForm: React.FC<TrainingFormProps> = ({ open, onClose, onSuccess, training }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState('');
  const [description, setDescription] = useState('');
  const [exercises, setExercises] = useState<Array<{
    exerciseId: string;
    sets: number;
    reps: number;
    weight?: number;
    notes?: string;
  }>>([]);
  const [allExercises, setAllExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadExercises();
  }, []);

  useEffect(() => {
    if (training) {
      setName(training.name || '');
      setType(training.type || '');
      setDescription(training.description || '');
      if (training.exercises && training.exercises.length > 0) {
        setExercises(training.exercises.map((ex: any) => ({
          exerciseId: ex.exerciseId || ex.exercise?.id || '',
          sets: ex.sets || 3,
          reps: ex.reps || 10,
          weight: ex.weight || undefined,
          notes: ex.notes || undefined,
        })));
      }
    } else {
      resetForm();
    }
  }, [training, open]);

  const loadExercises = async () => {
    try {
      const response = await exerciseAPI.getAll();
      setAllExercises(response.data.exercises);
    } catch (error) {
      console.error('Failed to load exercises:', error);
    }
  };

  const handleAddExercise = () => {
    setExercises([...exercises, { exerciseId: '', sets: 3, reps: 10 }]);
  };

  const handleRemoveExercise = (index: number) => {
    setExercises(exercises.filter((_, i) => i !== index));
  };

  const handleExerciseChange = (index: number, field: string, value: any) => {
    const updated = [...exercises];
    updated[index] = { ...updated[index], [field]: value };
    setExercises(updated);
  };

  const handleSubmit = async () => {
    if (!name.trim() || exercises.length === 0) {
      alert('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      if (training) {
        await trainingAPI.update(training.id, {
          name,
          type,
          description,
          exercises,
        });
      } else {
        await trainingAPI.create({
          name,
          type,
          description,
          exercises,
        });
      }
      onSuccess();
      onClose();
      resetForm();
    } catch (error) {
      console.error('Failed to save training:', error);
      alert('Failed to save training');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setName('');
    setType('');
    setDescription('');
    setExercises([]);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{training ? 'Edit Training' : 'Create New Training'}</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField
            label="Training Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            fullWidth
            required
          />

          <TextField
            select
            label="Training Type"
            value={type}
            onChange={(e) => setType(e.target.value)}
            fullWidth
          >
            <MenuItem value="push">Push</MenuItem>
            <MenuItem value="pull">Pull</MenuItem>
            <MenuItem value="legs">Legs</MenuItem>
            <MenuItem value="full_body">Full Body</MenuItem>
            <MenuItem value="custom">Custom</MenuItem>
          </TextField>

          <TextField
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            fullWidth
            multiline
            rows={2}
          />

          <Box>
            <Typography variant="h6" gutterBottom>
              Exercises
            </Typography>

            {exercises.map((exercise, index) => (
              <Box key={index} sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center' }}>
                <Autocomplete
                  options={allExercises}
                  getOptionLabel={(option) => option.name}
                  value={allExercises.find(e => e.id === exercise.exerciseId) || null}
                  onChange={(_, newValue) => {
                    handleExerciseChange(index, 'exerciseId', newValue?.id || '');
                  }}
                  renderInput={(params) => (
                    <TextField {...params} label="Exercise" fullWidth />
                  )}
                  sx={{ flex: 2 }}
                />

                <TextField
                  label="Sets"
                  type="number"
                  value={exercise.sets}
                  onChange={(e) => handleExerciseChange(index, 'sets', parseInt(e.target.value))}
                  sx={{ flex: 1 }}
                />

                <TextField
                  label="Reps"
                  type="number"
                  value={exercise.reps}
                  onChange={(e) => handleExerciseChange(index, 'reps', parseInt(e.target.value))}
                  sx={{ flex: 1 }}
                />

                <TextField
                  label="Weight (kg)"
                  type="number"
                  value={exercise.weight || ''}
                  onChange={(e) => handleExerciseChange(index, 'weight', parseFloat(e.target.value))}
                  sx={{ flex: 1 }}
                />

                <IconButton onClick={() => handleRemoveExercise(index)} color="error">
                  <Delete />
                </IconButton>
              </Box>
            ))}

            <Button
              startIcon={<Add />}
              onClick={handleAddExercise}
              variant="outlined"
            >
              Add Exercise
            </Button>
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained" disabled={loading}>
          {loading ? (training ? 'Updating...' : 'Creating...') : (training ? 'Update Training' : 'Create Training')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default TrainingForm;