// frontend/src/pages/Meals.tsx
import React, { useState, useEffect } from 'react';
import { mealAPI } from '../services/api';
import { Meal } from '../types';
import { format } from 'date-fns';
import { Container, Grid, PageHeader } from '../components/Grid';
import { Card, CardContent } from '../components/Card';
import { Button } from '../components/Button';
import { Input, Textarea } from '../components/Input';
import { Modal } from '../components/Modal';
import { Badge } from '../components/Badge';
import { Spinner } from '../components/Spinner';
import './Meals.scss';

const Meals: React.FC = () => {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [editingMeal, setEditingMeal] = useState<Meal | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { loadMeals(); }, [selectedDate]);

  const loadMeals = async () => {
    try {
      const res = await mealAPI.getAll({ startDate: selectedDate, endDate: selectedDate });
      setMeals(res.data.meals || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData(e.currentTarget);
    try {
      if (editingMeal) await mealAPI.update(editingMeal.id, formData);
      else await mealAPI.create(formData);
      closeDialog();
      loadMeals();
    } catch { alert('Failed to save meal'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this meal?')) return;
    try {
      await mealAPI.delete(id);
      setMeals(m => m.filter(x => x.id !== id));
    } catch { alert('Failed to delete meal'); }
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingMeal(null);
    setSelectedImage(null);
    setImagePreview(null);
  };

  const openEdit = (meal: Meal) => {
    setEditingMeal(meal);
    setImagePreview(meal.photoUrl ? (meal.photoUrl.startsWith('http') ? meal.photoUrl : `http://localhost:5000${meal.photoUrl}`) : null);
    setDialogOpen(true);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const totalCalories = meals.reduce((s, m) => s + m.calories, 0);

  if (loading) return <Spinner fullPage label="Loading meals..." />;

  return (
    <Container className="meals-page animate-in">
      <PageHeader
        title="Meals"
        subtitle="Track your nutrition and fuel your performance"
        actions={
          <Button onClick={() => setDialogOpen(true)} startIcon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          }>
            Add Meal
          </Button>
        }
      />

      {/* Date + Calorie bar */}
      <div className="meals-page__toolbar">
        <Input
          type="date"
          value={selectedDate}
          onChange={e => setSelectedDate(e.target.value)}
          style={{ maxWidth: 200 }}
        />
        {meals.length > 0 && (
          <div className="meals-page__calories">
            <span className="meals-page__calories-num">{totalCalories}</span>
            <span className="meals-page__calories-label">kcal today</span>
          </div>
        )}
      </div>

      {/* Meal cards */}
      {meals.length === 0 ? (
        <div className="meals-page__empty">
          <div className="meals-page__empty-icon">🥗</div>
          <h3>No meals logged for this day</h3>
          <p>Track your nutrition to support your fitness goals.</p>
          <Button onClick={() => setDialogOpen(true)}>Log Your First Meal</Button>
        </div>
      ) : (
        <Grid auto>
          {meals.map(meal => (
            <Card key={meal.id} className="meal-card">
              {meal.photoUrl && (
                <div className="meal-card__photo">
                  <img
                    src={meal.photoUrl.startsWith('http') ? meal.photoUrl : `http://localhost:5000${meal.photoUrl}`}
                    alt={meal.name}
                  />
                </div>
              )}
              <CardContent>
                <div className="meal-card__name">{meal.name}</div>
                <div className="meal-card__time">
                  {format(new Date(meal.eatenAt), 'HH:mm')}
                </div>
                <div className="meal-card__calories">{meal.calories} <span>kcal</span></div>

                {(meal.protein || meal.carbs || meal.fat) && (
                  <div className="meal-card__macros">
                    {meal.protein && <Badge variant="primary">P: {meal.protein}g</Badge>}
                    {meal.carbs && <Badge variant="secondary">C: {meal.carbs}g</Badge>}
                    {meal.fat && <Badge variant="muted">F: {meal.fat}g</Badge>}
                  </div>
                )}

                {meal.notes && <p className="meal-card__notes">{meal.notes}</p>}
              </CardContent>

              <div className="meal-card__actions">
                <Button variant="ghost" size="sm" onClick={() => openEdit(meal)} startIcon={
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                }>Edit</Button>
                <Button variant="danger" size="sm" onClick={() => handleDelete(meal.id)} startIcon={
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                  </svg>
                }>Delete</Button>
              </div>
            </Card>
          ))}
        </Grid>
      )}

      {/* Modal */}
      <Modal
        open={dialogOpen}
        onClose={closeDialog}
        title={editingMeal ? 'Edit Meal' : 'Log New Meal'}
        footer={
          <>
            <Button variant="secondary" onClick={closeDialog}>Cancel</Button>
            <Button type="submit" form="meal-form" disabled={submitting}>
              {submitting ? 'Saving...' : editingMeal ? 'Update Meal' : 'Add Meal'}
            </Button>
          </>
        }
      >
        <form id="meal-form" onSubmit={handleSubmit}>
          <Input label="Meal Name" name="name" required placeholder="e.g. Chicken & Rice" defaultValue={editingMeal?.name || ''} />
          <Input label="Calories" type="number" name="calories" required placeholder="500" defaultValue={editingMeal?.calories || ''} />
          <div className="meals-page__modal-row">
            <Input label="Protein (g)" type="number" name="protein" placeholder="40" defaultValue={editingMeal?.protein || ''} />
            <Input label="Carbs (g)" type="number" name="carbs" placeholder="60" defaultValue={editingMeal?.carbs || ''} />
            <Input label="Fat (g)" type="number" name="fat" placeholder="15" defaultValue={editingMeal?.fat || ''} />
          </div>
          <Textarea label="Notes" name="notes" rows={2} placeholder="Optional notes..." defaultValue={editingMeal?.notes || ''} />
          <Input
            label="Eaten At"
            type="datetime-local"
            name="eatenAt"
            defaultValue={
              editingMeal?.eatenAt
                ? format(new Date(editingMeal.eatenAt), "yyyy-MM-dd'T'HH:mm")
                : format(new Date(), "yyyy-MM-dd'T'HH:mm")
            }
          />

          {imagePreview && (
            <img src={imagePreview} alt="Preview" className="meals-page__img-preview" />
          )}

          <label className="meals-page__photo-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" /></svg>
            {selectedImage ? 'Change Photo' : 'Upload Photo'}
            <input type="file" name="photo" accept="image/*" hidden onChange={handleImageChange} />
          </label>
        </form>
      </Modal>
    </Container>
  );
};

export default Meals;