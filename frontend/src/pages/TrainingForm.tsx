import React, { useState, useEffect } from 'react';
import { exerciseAPI, trainingAPI } from '../services/api';
import { Exercise } from '../types';
import { Modal } from '../components/Modal';
import { Button } from '../components/Button';
import { Input, Select, Textarea } from '../components/Input';
import toast from 'react-hot-toast';
import './TrainingForm.scss';

interface TrainingFormProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  training?: any | null;
}

const trainingTypeOptions = [
  { value: 'push', label: 'Push' },
  { value: 'pull', label: 'Pull' },
  { value: 'legs', label: 'Legs' },
  { value: 'full_body', label: 'Full Body' },
  { value: 'custom', label: 'Custom' },
];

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
      setAllExercises(response.data.exercises || []);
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
      toast.error('Please name the training and add at least one exercise.');
      return;
    }

    // Check if any exercise has no ID
    if (exercises.some(ex => !ex.exerciseId)) {
      toast.error('Please select an exercise for all entries.');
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
        toast.success('Training updated successfully');
      } else {
        await trainingAPI.create({
          name,
          type,
          description,
          exercises,
        });
        toast.success('Training created successfully');
      }
      onSuccess();
      onClose();
      resetForm();
    } catch (error) {
      console.error('Failed to save training:', error);
      toast.error('Failed to save training');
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

  const exerciseOptions = allExercises.map(ex => ({
    value: ex.id,
    label: ex.name,
  }));

  const modalFooter = (
    <div className="training-form__actions">
      <Button variant="ghost" onClick={onClose}>
        Cancel
      </Button>
      <Button
        onClick={handleSubmit}
        disabled={loading}
      >
        {loading ? (training ? 'Saving...' : 'Creating...') : (training ? 'Update Training' : 'Create Training')}
      </Button>
    </div>
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={training ? 'Edit Training' : 'New Plan'}
      size="lg"
      footer={modalFooter}
    >
      <div className="training-form">
        <section className="training-form__section">
          <Input
            label="Plan Name"
            placeholder="e.g. Master Upper Body"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem' }}>
            <Select
              label="Type"
              options={trainingTypeOptions}
              value={type}
              onChange={(e) => setType(e.target.value)}
              placeholder="Select Type"
            />
            <Input
              label="Quick Notes"
              placeholder="Optional description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </section>

        <section className="training-form__section">
          <h3 className="training-form__section-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 5v14M18 5v14M2 9h4M18 9h4M2 15h4M18 15h4" />
            </svg>
            Exercises
          </h3>

          <div className="training-form__exercises">
            {exercises.map((exercise, index) => (
              <div key={index} className="training-form__exercise-row">
                <Select
                  label="Exercise"
                  options={exerciseOptions}
                  value={exercise.exerciseId}
                  onChange={(e) => handleExerciseChange(index, 'exerciseId', e.target.value)}
                  placeholder="Selection..."
                />

                <Input
                  label="Sets"
                  type="number"
                  min="1"
                  value={exercise.sets}
                  onChange={(e) => handleExerciseChange(index, 'sets', parseInt(e.target.value))}
                />

                <Input
                  label="Reps"
                  type="number"
                  min="1"
                  value={exercise.reps}
                  onChange={(e) => handleExerciseChange(index, 'reps', parseInt(e.target.value))}
                />

                <Input
                  label="Weight (kg)"
                  type="number"
                  min="0"
                  step="0.5"
                  value={exercise.weight || ''}
                  onChange={(e) => handleExerciseChange(index, 'weight', parseFloat(e.target.value))}
                />

                <button
                  className="training-form__remove-btn"
                  onClick={() => handleRemoveExercise(index)}
                  title="Remove exercise"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6" />
                  </svg>
                </button>
              </div>
            ))}
          </div>

          <Button
            className="training-form__add-exercise"
            variant="ghost"
            fullWidth
            onClick={handleAddExercise}
            startIcon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            }
          >
            Add Another Exercise
          </Button>
        </section>
      </div>
    </Modal>
  );
};

export default TrainingForm;