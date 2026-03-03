// backend/prisma/seed.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const exercises = [
  // CHEST
  { name: 'Barbell Bench Press', muscleGroup: 'chest', equipment: 'barbell', description: 'Classic compound chest exercise' },
  { name: 'Incline Barbell Bench Press', muscleGroup: 'chest', equipment: 'barbell', description: 'Targets upper chest' },
  { name: 'Decline Barbell Bench Press', muscleGroup: 'chest', equipment: 'barbell', description: 'Targets lower chest' },
  { name: 'Dumbbell Bench Press', muscleGroup: 'chest', equipment: 'dumbbell', description: 'Greater range of motion than barbell' },
  { name: 'Incline Dumbbell Press', muscleGroup: 'chest', equipment: 'dumbbell', description: 'Upper chest focus with dumbbells' },
  { name: 'Dumbbell Flyes', muscleGroup: 'chest', equipment: 'dumbbell', description: 'Isolation exercise for chest' },
  { name: 'Cable Flyes', muscleGroup: 'chest', equipment: 'cable', description: 'Constant tension chest isolation' },
  { name: 'Push-ups', muscleGroup: 'chest', equipment: 'bodyweight', description: 'Classic bodyweight chest exercise' },
  { name: 'Dips', muscleGroup: 'chest', equipment: 'bodyweight', description: 'Chest and triceps compound movement' },
  { name: 'Chest Press Machine', muscleGroup: 'chest', equipment: 'machine', description: 'Machine-based chest press' },
  { name: 'Pec Deck', muscleGroup: 'chest', equipment: 'machine', description: 'Machine chest fly' },

  // BACK
  { name: 'Deadlift', muscleGroup: 'back', equipment: 'barbell', description: 'King of back exercises' },
  { name: 'Barbell Row', muscleGroup: 'back', equipment: 'barbell', description: 'Compound back thickness builder' },
  { name: 'T-Bar Row', muscleGroup: 'back', equipment: 'barbell', description: 'Thick back developer' },
  { name: 'Pull-ups', muscleGroup: 'back', equipment: 'bodyweight', description: 'Classic back width exercise' },
  { name: 'Chin-ups', muscleGroup: 'back', equipment: 'bodyweight', description: 'Underhand pull-up variation' },
  { name: 'Lat Pulldown', muscleGroup: 'back', equipment: 'cable', description: 'Machine-assisted pull-up alternative' },
  { name: 'Seated Cable Row', muscleGroup: 'back', equipment: 'cable', description: 'Mid-back developer' },
  { name: 'One-Arm Dumbbell Row', muscleGroup: 'back', equipment: 'dumbbell', description: 'Unilateral back exercise' },
  { name: 'Dumbbell Row', muscleGroup: 'back', equipment: 'dumbbell', description: 'Bilateral dumbbell rowing' },
  { name: 'Face Pulls', muscleGroup: 'back', equipment: 'cable', description: 'Rear delt and upper back' },
  { name: 'Hyperextensions', muscleGroup: 'back', equipment: 'bodyweight', description: 'Lower back strengthening' },
  { name: 'Rack Pulls', muscleGroup: 'back', equipment: 'barbell', description: 'Partial deadlift for upper back' },

  // LEGS
  { name: 'Barbell Squat', muscleGroup: 'legs', equipment: 'barbell', description: 'King of leg exercises' },
  { name: 'Front Squat', muscleGroup: 'legs', equipment: 'barbell', description: 'Quad-focused squat variation' },
  { name: 'Romanian Deadlift', muscleGroup: 'legs', equipment: 'barbell', description: 'Hamstring and glute builder' },
  { name: 'Leg Press', muscleGroup: 'legs', equipment: 'machine', description: 'Machine-based leg compound' },
  { name: 'Hack Squat', muscleGroup: 'legs', equipment: 'machine', description: 'Machine squat variation' },
  { name: 'Leg Extension', muscleGroup: 'legs', equipment: 'machine', description: 'Quad isolation' },
  { name: 'Leg Curl', muscleGroup: 'legs', equipment: 'machine', description: 'Hamstring isolation' },
  { name: 'Walking Lunges', muscleGroup: 'legs', equipment: 'dumbbell', description: 'Functional leg exercise' },
  { name: 'Bulgarian Split Squat', muscleGroup: 'legs', equipment: 'dumbbell', description: 'Unilateral leg builder' },
  { name: 'Goblet Squat', muscleGroup: 'legs', equipment: 'dumbbell', description: 'Beginner-friendly squat' },
  { name: 'Calf Raises', muscleGroup: 'legs', equipment: 'machine', description: 'Calf muscle isolation' },
  { name: 'Seated Calf Raise', muscleGroup: 'legs', equipment: 'machine', description: 'Seated calf variation' },
  { name: 'Hip Thrust', muscleGroup: 'legs', equipment: 'barbell', description: 'Glute builder' },
  { name: 'Glute Bridge', muscleGroup: 'legs', equipment: 'bodyweight', description: 'Bodyweight glute exercise' },

  // SHOULDERS
  { name: 'Overhead Press', muscleGroup: 'shoulders', equipment: 'barbell', description: 'Compound shoulder builder' },
  { name: 'Military Press', muscleGroup: 'shoulders', equipment: 'barbell', description: 'Strict overhead press' },
  { name: 'Dumbbell Shoulder Press', muscleGroup: 'shoulders', equipment: 'dumbbell', description: 'Dumbbell overhead press' },
  { name: 'Arnold Press', muscleGroup: 'shoulders', equipment: 'dumbbell', description: 'Rotating shoulder press' },
  { name: 'Lateral Raises', muscleGroup: 'shoulders', equipment: 'dumbbell', description: 'Side delt isolation' },
  { name: 'Front Raises', muscleGroup: 'shoulders', equipment: 'dumbbell', description: 'Front delt isolation' },
  { name: 'Rear Delt Flyes', muscleGroup: 'shoulders', equipment: 'dumbbell', description: 'Rear delt isolation' },
  { name: 'Cable Lateral Raises', muscleGroup: 'shoulders', equipment: 'cable', description: 'Cable side delt work' },
  { name: 'Upright Row', muscleGroup: 'shoulders', equipment: 'barbell', description: 'Shoulder and trap builder' },
  { name: 'Shrugs', muscleGroup: 'shoulders', equipment: 'dumbbell', description: 'Trap isolation' },

  // ARMS - BICEPS
  { name: 'Barbell Curl', muscleGroup: 'arms', equipment: 'barbell', description: 'Classic bicep builder' },
  { name: 'EZ-Bar Curl', muscleGroup: 'arms', equipment: 'barbell', description: 'Wrist-friendly curl variation' },
  { name: 'Dumbbell Curl', muscleGroup: 'arms', equipment: 'dumbbell', description: 'Standard dumbbell bicep curl' },
  { name: 'Hammer Curl', muscleGroup: 'arms', equipment: 'dumbbell', description: 'Neutral grip bicep curl' },
  { name: 'Concentration Curl', muscleGroup: 'arms', equipment: 'dumbbell', description: 'Isolated bicep curl' },
  { name: 'Preacher Curl', muscleGroup: 'arms', equipment: 'barbell', description: 'Strict bicep curl' },
  { name: 'Cable Curl', muscleGroup: 'arms', equipment: 'cable', description: 'Constant tension bicep work' },
  { name: 'Incline Dumbbell Curl', muscleGroup: 'arms', equipment: 'dumbbell', description: 'Stretched bicep curl' },

  // ARMS - TRICEPS
  { name: 'Close-Grip Bench Press', muscleGroup: 'arms', equipment: 'barbell', description: 'Compound tricep builder' },
  { name: 'Tricep Dips', muscleGroup: 'arms', equipment: 'bodyweight', description: 'Bodyweight tricep exercise' },
  { name: 'Overhead Tricep Extension', muscleGroup: 'arms', equipment: 'dumbbell', description: 'Long head tricep focus' },
  { name: 'Tricep Pushdown', muscleGroup: 'arms', equipment: 'cable', description: 'Cable tricep isolation' },
  { name: 'Skull Crushers', muscleGroup: 'arms', equipment: 'barbell', description: 'Lying tricep extension' },
  { name: 'Diamond Push-ups', muscleGroup: 'arms', equipment: 'bodyweight', description: 'Tricep-focused push-up' },
  { name: 'Rope Tricep Extension', muscleGroup: 'arms', equipment: 'cable', description: 'Cable rope tricep work' },

  // CORE
  { name: 'Plank', muscleGroup: 'core', equipment: 'bodyweight', description: 'Isometric core exercise' },
  { name: 'Side Plank', muscleGroup: 'core', equipment: 'bodyweight', description: 'Oblique plank variation' },
  { name: 'Crunches', muscleGroup: 'core', equipment: 'bodyweight', description: 'Basic ab exercise' },
  { name: 'Bicycle Crunches', muscleGroup: 'core', equipment: 'bodyweight', description: 'Dynamic ab exercise' },
  { name: 'Leg Raises', muscleGroup: 'core', equipment: 'bodyweight', description: 'Lower ab focus' },
  { name: 'Hanging Leg Raises', muscleGroup: 'core', equipment: 'bodyweight', description: 'Advanced lower ab exercise' },
  { name: 'Russian Twists', muscleGroup: 'core', equipment: 'bodyweight', description: 'Oblique rotation exercise' },
  { name: 'Ab Wheel Rollout', muscleGroup: 'core', equipment: 'bodyweight', description: 'Advanced core exercise' },
  { name: 'Cable Crunches', muscleGroup: 'core', equipment: 'cable', description: 'Weighted ab exercise' },
  { name: 'Mountain Climbers', muscleGroup: 'core', equipment: 'bodyweight', description: 'Dynamic core cardio' },
];

async function main() {
  console.log('🌱 Starting exercise database seeding...');

  // Clear existing exercises (optional - comment out if you want to keep existing)
  await prisma.exercise.deleteMany({
    where: { isCustom: false }
  });

  // Insert all exercises
  for (const exercise of exercises) {
    await prisma.exercise.create({
      data: {
        ...exercise,
        isCustom: false,
      },
    });
  }

  console.log(`✅ Successfully seeded ${exercises.length} exercises!`);
  
  // Display summary
  const counts = await prisma.exercise.groupBy({
    by: ['muscleGroup'],
    _count: true,
  });
  
  console.log('\n📊 Exercise breakdown by muscle group:');
  counts.forEach(({ muscleGroup, _count }) => {
    console.log(`  ${muscleGroup}: ${_count} exercises`);
  });
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
