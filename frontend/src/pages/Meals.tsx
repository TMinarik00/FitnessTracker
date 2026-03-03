// frontend/src/pages/Meals.tsx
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
  CardMedia,
  CardActions,
  IconButton,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Add,
  Delete,
  Restaurant,
  Edit,
  CameraAlt,
} from '@mui/icons-material';
import { mealAPI } from '../services/api';
import { Meal } from '../types';
import { format } from 'date-fns';

const Meals: React.FC = () => {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [openCreateDialog, setOpenCreateDialog] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>(
    format(new Date(), 'yyyy-MM-dd')
  );
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [editingMeal, setEditingMeal] = useState<Meal | null>(null);

  useEffect(() => {
    loadMeals();
  }, [selectedDate]);

  const loadMeals = async () => {
    try {
      const response = await mealAPI.getAll({
        startDate: selectedDate,
        endDate: selectedDate,
      });
      setMeals(response.data.meals || []);
    } catch (error) {
      console.error('Failed to load meals:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateOrUpdateMeal = async (formData: FormData) => {
    try {
      if (editingMeal) {
        await mealAPI.update(editingMeal.id, formData);
      } else {
        await mealAPI.create(formData);
      }
      handleCloseDialog();
      loadMeals();
    } catch (error) {
      console.error('Failed to save meal:', error);
      alert('Failed to save meal');
    }
  };

  const handleEditMeal = (meal: Meal) => {
    setEditingMeal(meal);
    setImagePreview(meal.photoUrl ? (meal.photoUrl.startsWith('http') ? meal.photoUrl : `http://localhost:5000${meal.photoUrl}`) : null);
    setOpenCreateDialog(true);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCloseDialog = () => {
    setOpenCreateDialog(false);
    setEditingMeal(null);
    setSelectedImage(null);
    setImagePreview(null);
  };

  const handleDeleteMeal = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this meal?')) {
      try {
        await mealAPI.delete(id);
        setMeals(meals.filter(m => m.id !== id));
      } catch (error) {
        console.error('Failed to delete meal:', error);
        alert('Failed to delete meal');
      }
    }
  };

  const totalCalories = meals.reduce((sum, meal) => sum + meal.calories, 0);

  if (loading) {
    return (
      <Container>
        <Typography>Loading meals...</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 2, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Meals</Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setOpenCreateDialog(true)}
        >
          Add Meal
        </Button>
      </Box>

      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <TextField
            label="Date"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <Typography variant="h6" sx={{ ml: 'auto' }}>
            Total Calories: {totalCalories}
          </Typography>
        </Box>
      </Paper>

      {meals.length === 0 ? (
        <Paper sx={{ p: 3, textAlign: 'center' }}>
          <Restaurant sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            No meals logged today
          </Typography>
          <Typography color="text.secondary" paragraph>
            Track your meals to monitor your nutrition and reach your fitness goals.
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setOpenCreateDialog(true)}
          >
            Log Your First Meal
          </Button>
        </Paper>
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 3 }}>
          {meals.map((meal) => (
            <Card key={meal.id} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              {meal.photoUrl && (
                <CardMedia
                  component="img"
                  height="140"
                  image={meal.photoUrl.startsWith('http') ? meal.photoUrl : `http://localhost:5000${meal.photoUrl}`}
                  alt={meal.name}
                />
              )}
              <CardContent sx={{ flexGrow: 1 }}>
                <Typography variant="h6" gutterBottom>
                  {meal.name}
                </Typography>
                <Typography color="text.secondary" gutterBottom>
                  {format(new Date(meal.eatenAt), 'HH:mm')} • {meal.calories} calories
                </Typography>
                {(meal.protein || meal.carbs || meal.fat) && (
                  <Box sx={{ mt: 1 }}>
                    {meal.protein && (
                      <Typography variant="body2">
                        Protein: {meal.protein}g
                      </Typography>
                    )}
                    {meal.carbs && (
                      <Typography variant="body2">
                        Carbs: {meal.carbs}g
                      </Typography>
                    )}
                    {meal.fat && (
                      <Typography variant="body2">
                        Fat: {meal.fat}g
                      </Typography>
                    )}
                  </Box>
                )}
                {meal.notes && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    {meal.notes}
                  </Typography>
                )}
              </CardContent>
              <CardActions>
                <Button
                  size="small"
                  startIcon={<Edit />}
                  onClick={() => handleEditMeal(meal)}
                >
                  Edit
                </Button>
                <IconButton
                  size="small"
                  onClick={() => handleDeleteMeal(meal.id)}
                  sx={{ ml: 'auto' }}
                >
                  <Delete />
                </IconButton>
              </CardActions>
            </Card>
          ))}
        </Box>
      )}

      {/* Create Meal Dialog - Simplified version */}
      <Dialog open={openCreateDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{editingMeal ? 'Edit Meal' : 'Add New Meal'}</DialogTitle>
        <DialogContent>
          <form id="meal-form" onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            handleCreateOrUpdateMeal(formData);
          }}>
            <TextField
              fullWidth
              label="Meal Name"
              name="name"
              required
              margin="normal"
              defaultValue={editingMeal?.name || ''}
            />
            <TextField
              fullWidth
              label="Calories"
              type="number"
              name="calories"
              required
              margin="normal"
              defaultValue={editingMeal?.calories || ''}
            />
            <TextField
              fullWidth
              label="Protein (g)"
              type="number"
              name="protein"
              margin="normal"
              defaultValue={editingMeal?.protein || ''}
            />
            <TextField
              fullWidth
              label="Carbs (g)"
              type="number"
              name="carbs"
              margin="normal"
              defaultValue={editingMeal?.carbs || ''}
            />
            <TextField
              fullWidth
              label="Fat (g)"
              type="number"
              name="fat"
              margin="normal"
              defaultValue={editingMeal?.fat || ''}
            />
            <TextField
              fullWidth
              label="Notes"
              name="notes"
              multiline
              rows={2}
              margin="normal"
              defaultValue={editingMeal?.notes || ''}
            />
            <TextField
              fullWidth
              label="Eaten At"
              type="datetime-local"
              name="eatenAt"
              InputLabelProps={{ shrink: true }}
              margin="normal"
              defaultValue={editingMeal?.eatenAt ? format(new Date(editingMeal.eatenAt), "yyyy-MM-dd'T'HH:mm") : format(new Date(), "yyyy-MM-dd'T'HH:mm")}
            />

            {imagePreview && (
              <Box sx={{ mt: 2, mb: 2, textAlign: 'center' }}>
                <img
                  src={imagePreview}
                  alt="Preview"
                  style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '8px' }}
                />
              </Box>
            )}

            <Button
              component="label"
              variant="outlined"
              startIcon={<CameraAlt />}
              fullWidth
              sx={{ mt: 2 }}
            >
              {selectedImage ? 'Change Photo' : 'Upload Photo'}
              <input
                type="file"
                name="photo"
                accept="image/*"
                hidden
                onChange={handleImageChange}
              />
            </Button>
          </form>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button
            type="submit"
            form="meal-form"
            variant="contained"
          >
            {editingMeal ? 'Update Meal' : 'Add Meal'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Meals;