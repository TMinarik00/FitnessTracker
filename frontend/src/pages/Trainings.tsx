// frontend/src/pages/Trainings.tsx
import React, { useState, useEffect } from 'react';
import { trainingAPI } from '../services/api';
import { Training } from '../types';
import { format } from 'date-fns';
import { Container, Grid, PageHeader } from '../components/Grid';
import { Card, CardContent, CardFooter } from '../components/Card';
import { Button } from '../components/Button';
import { Input, Textarea } from '../components/Input';
import { Modal } from '../components/Modal';
import { Badge } from '../components/Badge';
import { Spinner } from '../components/Spinner';
import TrainingForm from './TrainingForm';
import './Trainings.scss';

const Trainings: React.FC = () => {
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [selectedTraining, setSelectedTraining] = useState<Training | null>(null);
  const [editingTraining, setEditingTraining] = useState<Training | null>(null);
  const [logNotes, setLogNotes] = useState('');
  const [logDuration, setLogDuration] = useState('');

  useEffect(() => { loadTrainings(); }, []);

  const loadTrainings = async () => {
    try {
      const res = await trainingAPI.getAll();
      setTrainings(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleLog = async () => {
    if (!selectedTraining) return;
    try {
      const exerciseDetails = selectedTraining.exercises.map(ex => ({
        exerciseId: ex.exerciseId,
        name: ex.exercise.name,
        sets: ex.sets,
        reps: ex.reps,
        weight: ex.weight,
      }));
      await trainingAPI.log({
        trainingId: selectedTraining.id,
        notes: logNotes,
        duration: parseInt(logDuration) || undefined,
        exercises: exerciseDetails,
      });
      alert('Training logged! 💪');
      setLogOpen(false);
      setSelectedTraining(null);
      setLogNotes('');
      setLogDuration('');
    } catch { alert('Failed to log training'); }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this training?')) return;
    try {
      await trainingAPI.delete(id);
      setTrainings(t => t.filter(x => x.id !== id));
    } catch { alert('Failed to delete training'); }
  };

  const typeLabel = (type: string) => type.replace('_', ' ').toUpperCase();

  const getTypeBadge = (type: string) => {
    const map: Record<string, 'primary' | 'secondary' | 'warning' | 'muted'> = {
      push: 'primary', pull: 'secondary', legs: 'warning', full_body: 'muted', custom: 'muted',
    };
    return (map[type] || 'muted') as 'primary' | 'secondary' | 'warning' | 'muted';
  };

  if (loading) return <Spinner fullPage label="Loading trainings..." />;

  return (
    <Container className="trainings-page animate-in">
      <PageHeader
        title="Trainings"
        subtitle="Build and track your workout plans"
        actions={
          <Button onClick={() => setCreateOpen(true)} startIcon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          }>
            New Training
          </Button>
        }
      />

      {trainings.length === 0 ? (
        <div className="trainings-page__empty">
          <div className="trainings-page__empty-icon">🏋️</div>
          <h3>No training plans yet</h3>
          <p>Create your first training plan to start tracking your workouts.</p>
          <Button onClick={() => setCreateOpen(true)}>Create Your First Training</Button>
        </div>
      ) : (
        <Grid cols={2}>
          {trainings.map(training => (
            <Card key={training.id} className="training-card">
              <div className="training-card__header">
                <div className="training-card__title-row">
                  <h3 className="training-card__name">{training.name}</h3>
                  <Badge variant={getTypeBadge(training.type)}>{typeLabel(training.type)}</Badge>
                </div>
                {training.description && (
                  <p className="training-card__desc">{training.description}</p>
                )}
              </div>

              {/* Exercise list */}
              <div className="training-card__exercises">
                <div className="training-card__exercises-title">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 5v14M18 5v14M2 9h4M18 9h4M2 15h4M18 15h4" />
                  </svg>
                  Exercises ({training.exercises.length})
                </div>
                {training.exercises.slice(0, 4).map(ex => (
                  <div key={ex.id} className="training-card__exercise-item">
                    <div className="training-card__exercise-name">{ex.exercise.name}</div>
                    <div className="training-card__exercise-detail">
                      {ex.sets}×{ex.reps}{ex.weight ? ` @ ${ex.weight}kg` : ''}
                    </div>
                  </div>
                ))}
                {training.exercises.length > 4 && (
                  <div className="training-card__exercise-more">+{training.exercises.length - 4} more exercises</div>
                )}
              </div>

              <CardFooter>
                <div className="training-card__footer-actions">
                  <Button
                    size="sm"
                    onClick={() => { setSelectedTraining(training); setLogOpen(true); }}
                    startIcon={
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    }
                  >
                    Log
                  </Button>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <Button variant="secondary" size="sm" onClick={() => { setEditingTraining(training); setCreateOpen(true); }} startIcon={
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                    }>Edit</Button>
                    <Button variant="danger" size="sm" onClick={() => handleDelete(training.id)} startIcon={
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                      </svg>
                    }>Delete</Button>
                  </div>
                </div>
              </CardFooter>
            </Card>
          ))}
        </Grid>
      )}

      {/* Log completion modal */}
      <Modal
        open={logOpen}
        onClose={() => { setLogOpen(false); setSelectedTraining(null); setLogNotes(''); setLogDuration(''); }}
        title={`Log: ${selectedTraining?.name}`}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setLogOpen(false)}>Cancel</Button>
            <Button onClick={handleLog}>Log Completion 💪</Button>
          </>
        }
      >
        {selectedTraining && (
          <>
            <div className="trainings-page__log-exercises">
              {selectedTraining.exercises.map(ex => (
                <div key={ex.id} className="trainings-page__log-ex">
                  <span className="trainings-page__log-ex-name">{ex.exercise.name}</span>
                  <span className="trainings-page__log-ex-detail">{ex.sets}×{ex.reps}{ex.weight ? ` @ ${ex.weight}kg` : ''}</span>
                </div>
              ))}
            </div>
            <Input
              label="Duration (minutes)"
              type="number"
              placeholder="45"
              value={logDuration}
              onChange={e => setLogDuration(e.target.value)}
            />
            <Textarea
              label="Notes (optional)"
              placeholder="How did it go? PRs, observations..."
              value={logNotes}
              onChange={e => setLogNotes(e.target.value)}
            />
          </>
        )}
      </Modal>

      {/* Create / Edit training form */}
      <TrainingForm
        open={createOpen}
        onClose={() => { setCreateOpen(false); setEditingTraining(null); }}
        onSuccess={() => { loadTrainings(); setCreateOpen(false); setEditingTraining(null); }}
        training={editingTraining}
      />
    </Container>
  );
};

export default Trainings;