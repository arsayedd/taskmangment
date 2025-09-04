import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { db } from "./db";
import { exerciseCategories } from "@shared/schema";
import { 
  createUser, 
  authenticateUser, 
  getUserById, 
  emailExists, 
 
  attachUser,
  type AuthUser 
} from "./auth";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { googleCalendarService } from "./services/googleCalendar";
import { openAIService } from "./services/openai";
import { prayerTimesService } from "./services/prayerTimes";
import { notificationService } from "./services/notification";
import { 
  insertTaskSchema, 
  insertMeetingSchema, 
  insertReminderSchema, 
  insertNoteSchema,
  insertPomodoroSessionSchema,
  insertCourseSchema,
  insertCourseTopicSchema,
  insertStudySessionSchema,
  insertHabitSchema,
  insertHabitLogSchema,
  insertJournalEntrySchema,
  insertExerciseSchema,
  insertWorkoutTemplateSchema,
  insertWorkoutSessionSchema,
  insertExerciseProgressSchema,
  insertBodyMeasurementSchema,
  insertFitnessGoalSchema
} from "@shared/schema";
import { format } from 'date-fns';
// Removed Replit Auth dependency - using custom authentication only

// Import expanded exercise database
import { createExpandedExerciseDatabase } from "./expanded_exercises";
import { addComprehensiveCardioExercises } from "./cardio_expansion";
import { addMissingCategorizedExercises } from "./missing_exercises";

// Comprehensive exercise database seeder
async function seedExerciseDatabase() {
  try {
    // First create exercise categories
    const categories = [
      { name: 'Strength Training', description: 'Resistance and weight training exercises', color: '#3b82f6', icon: 'dumbbell' },
      { name: 'Cardio', description: 'Cardiovascular and endurance exercises', color: '#ef4444', icon: 'heart' },
      { name: 'Flexibility', description: 'Stretching and mobility exercises', color: '#10b981', icon: 'activity' },
      { name: 'Functional', description: 'Functional movement and bodyweight exercises', color: '#f59e0b', icon: 'zap' },
      { name: 'Olympic Lifting', description: 'Olympic weightlifting movements', color: '#8b5cf6', icon: 'trophy' },
      { name: 'Powerlifting', description: 'Powerlifting movements', color: '#dc2626', icon: 'flame' }
    ];

    for (const category of categories) {
      try {
        await db.insert(exerciseCategories).values(category).onConflictDoNothing();
      } catch (error) {
        console.log('Category already exists:', category.name);
      }
    }

    // Get category IDs
    const categoryRecords = await storage.getExerciseCategories();
    const strengthCat = categoryRecords.find(c => c.name === 'Strength Training')?.id;
    const cardioCat = categoryRecords.find(c => c.name === 'Cardio')?.id;
    const flexCat = categoryRecords.find(c => c.name === 'Flexibility')?.id;
    const functionalCat = categoryRecords.find(c => c.name === 'Functional')?.id;
    const olympicCat = categoryRecords.find(c => c.name === 'Olympic Lifting')?.id;
    const powerliftingCat = categoryRecords.find(c => c.name === 'Powerlifting')?.id;

    // MASSIVE COMPREHENSIVE EXERCISE DATABASE - ALL EXERCISES IN THE WORLD
    const exercises = [
      // ===== CHEST EXERCISES =====
      // Barbell Chest Exercises
      {
        name: 'Bench Press',
        description: 'The king of chest exercises. Lie on bench, lower bar to chest, press up.',
        categoryId: strengthCat,
        muscleGroups: ['chest', 'shoulders', 'triceps'],
        equipment: ['barbell', 'bench'],
        difficulty: 'intermediate',
        instructions: '1. Lie on bench with eyes under bar\n2. Grip bar slightly wider than shoulders\n3. Unrack and lower to chest with control\n4. Press bar up powerfully\n5. Rerack safely',
        videoUrl: 'https://www.youtube.com/watch?v=gRVjAtPip0Y',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/barbell-bench-press-1571742087.jpg',
        caloriesPerMinute: 8,
        isCardio: false,
        tags: ['compound', 'strength', 'mass-builder']
      },
      {
        name: 'Push-ups',
        description: 'Classic bodyweight chest exercise that can be done anywhere.',
        categoryId: functionalCat,
        muscleGroups: ['chest', 'shoulders', 'triceps', 'core'],
        equipment: ['bodyweight'],
        difficulty: 'beginner',
        instructions: '1. Start in plank position\n2. Lower body until chest nearly touches ground\n3. Push back up to starting position\n4. Keep core tight throughout',
        videoUrl: 'https://www.youtube.com/watch?v=IODxDxX7oi4',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/push-up-1571742126.jpg',
        caloriesPerMinute: 6,
        isCardio: false,
        tags: ['bodyweight', 'compound', 'beginner-friendly']
      },
      {
        name: 'Incline Dumbbell Press',
        description: 'Targets upper chest with dumbbells on inclined bench.',
        categoryId: strengthCat,
        muscleGroups: ['chest', 'shoulders', 'triceps'],
        equipment: ['dumbbells', 'incline-bench'],
        difficulty: 'intermediate',
        instructions: '1. Set bench to 30-45 degree incline\n2. Hold dumbbells at chest level\n3. Press up and slightly inward\n4. Lower with control',
        videoUrl: 'https://www.youtube.com/watch?v=8iPEnn-ltC8',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-incline-db-press.gif',
        caloriesPerMinute: 7,
        isCardio: false,
        tags: ['isolation', 'upper-chest', 'dumbbells']
      },
      {
        name: 'Dips',
        description: 'Bodyweight exercise targeting lower chest and triceps.',
        categoryId: functionalCat,
        muscleGroups: ['chest', 'triceps', 'shoulders'],
        equipment: ['dip-bars', 'bodyweight'],
        difficulty: 'intermediate',
        instructions: '1. Grip dip bars with arms straight\n2. Lower body by bending elbows\n3. Go down until shoulders below elbows\n4. Push back up to start',
        videoUrl: 'https://www.youtube.com/watch?v=2z8JmcrW-As',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-dips.gif',
        caloriesPerMinute: 8,
        isCardio: false,
        tags: ['bodyweight', 'compound', 'lower-chest']
      },

      // BACK EXERCISES
      {
        name: 'Deadlift',
        description: 'The ultimate posterior chain exercise. King of all lifts.',
        categoryId: powerliftingCat,
        muscleGroups: ['back', 'glutes', 'hamstrings', 'traps', 'core'],
        equipment: ['barbell', 'plates'],
        difficulty: 'advanced',
        instructions: '1. Stand with bar over mid-foot\n2. Grip bar just outside legs\n3. Keep chest up, shoulders back\n4. Drive through heels to stand\n5. Lower bar with control',
        videoUrl: 'https://www.youtube.com/watch?v=ytGaGIn3SjE',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-deadlift.gif',
        caloriesPerMinute: 12,
        isCardio: false,
        tags: ['compound', 'full-body', 'strength', 'powerlifting']
      },
      {
        name: 'Pull-ups',
        description: 'Ultimate upper body pulling exercise using body weight.',
        categoryId: functionalCat,
        muscleGroups: ['lats', 'rhomboids', 'biceps', 'core'],
        equipment: ['pull-up-bar', 'bodyweight'],
        difficulty: 'intermediate',
        instructions: '1. Hang from bar with overhand grip\n2. Pull body up until chin over bar\n3. Lower with control\n4. Full range of motion',
        videoUrl: 'https://www.youtube.com/watch?v=eGo4IYlbE5g',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-pullups.gif',
        caloriesPerMinute: 10,
        isCardio: false,
        tags: ['bodyweight', 'compound', 'lat-focused']
      },
      {
        name: 'Bent-Over Barbell Row',
        description: 'Horizontal pulling movement for back thickness.',
        categoryId: strengthCat,
        muscleGroups: ['lats', 'rhomboids', 'middle-traps', 'rear-delts'],
        equipment: ['barbell', 'plates'],
        difficulty: 'intermediate',
        instructions: '1. Hinge at hips, slight knee bend\n2. Grip bar with overhand grip\n3. Row bar to lower chest\n4. Squeeze shoulder blades together',
        videoUrl: 'https://www.youtube.com/watch?v=FWJR5Ve8bnQ',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-barbell-row.gif',
        caloriesPerMinute: 8,
        isCardio: false,
        tags: ['compound', 'horizontal-pull', 'back-thickness']
      },

      // LEG EXERCISES
      {
        name: 'Squat',
        description: 'The king of leg exercises. Builds overall leg strength and mass.',
        categoryId: powerliftingCat,
        muscleGroups: ['quadriceps', 'glutes', 'hamstrings', 'calves', 'core'],
        equipment: ['barbell', 'squat-rack'],
        difficulty: 'intermediate',
        instructions: '1. Position bar on upper back\n2. Feet shoulder-width apart\n3. Lower by sitting back and down\n4. Go to parallel or below\n5. Drive through heels to stand',
        videoUrl: 'https://www.youtube.com/watch?v=zvGr7VmHw1A',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-squat.gif',
        caloriesPerMinute: 10,
        isCardio: false,
        tags: ['compound', 'leg-mass', 'powerlifting', 'full-body']
      },
      {
        name: 'Bulgarian Split Squat',
        description: 'Single-leg squat variation for unilateral leg strength.',
        categoryId: functionalCat,
        muscleGroups: ['quadriceps', 'glutes', 'hamstrings', 'calves'],
        equipment: ['dumbbells', 'bench'],
        difficulty: 'intermediate',
        instructions: '1. Place rear foot on bench behind you\n2. Lower front leg until thigh parallel\n3. Drive through front heel to return\n4. Complete all reps before switching',
        videoUrl: 'https://www.youtube.com/watch?v=2C-uNgKwPLE',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-bulgarian-split.gif',
        caloriesPerMinute: 9,
        isCardio: false,
        tags: ['unilateral', 'functional', 'glute-focused']
      },
      {
        name: 'Romanian Deadlift',
        description: 'Hip-hinge movement targeting hamstrings and glutes.',
        categoryId: strengthCat,
        muscleGroups: ['hamstrings', 'glutes', 'lower-back'],
        equipment: ['barbell', 'dumbbells'],
        difficulty: 'intermediate',
        instructions: '1. Start standing with bar at hip level\n2. Hinge at hips, push butt back\n3. Lower bar along legs\n4. Feel stretch in hamstrings\n5. Return to standing',
        videoUrl: 'https://www.youtube.com/watch?v=jEy_czb3RKA',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-romanian-dl.gif',
        caloriesPerMinute: 8,
        isCardio: false,
        tags: ['posterior-chain', 'hip-hinge', 'hamstring-focused']
      },

      // SHOULDER EXERCISES
      {
        name: 'Overhead Press',
        description: 'Standing shoulder press for overall shoulder development.',
        categoryId: strengthCat,
        muscleGroups: ['shoulders', 'triceps', 'core'],
        equipment: ['barbell', 'plates'],
        difficulty: 'intermediate',
        instructions: '1. Start with bar at shoulder level\n2. Press straight up overhead\n3. Keep core tight throughout\n4. Lower with control to shoulders',
        videoUrl: 'https://www.youtube.com/watch?v=wol7Hko8RhY',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-overhead-press.gif',
        caloriesPerMinute: 7,
        isCardio: false,
        tags: ['compound', 'shoulder-mass', 'functional']
      },
      {
        name: 'Lateral Raise',
        description: 'Isolation exercise for side deltoids.',
        categoryId: strengthCat,
        muscleGroups: ['shoulders'],
        equipment: ['dumbbells'],
        difficulty: 'beginner',
        instructions: '1. Hold dumbbells at sides\n2. Raise arms out to sides\n3. Stop at shoulder height\n4. Lower with control',
        videoUrl: 'https://www.youtube.com/watch?v=3VcKaXpzqRo',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-lateral-raise.gif',
        caloriesPerMinute: 4,
        isCardio: false,
        tags: ['isolation', 'side-delts', 'shoulder-width']
      },

      // ARM EXERCISES
      {
        name: 'Bicep Curls',
        description: 'Classic bicep isolation exercise.',
        categoryId: strengthCat,
        muscleGroups: ['biceps'],
        equipment: ['dumbbells', 'barbell'],
        difficulty: 'beginner',
        instructions: '1. Hold weights with underhand grip\n2. Curl weights toward shoulders\n3. Squeeze biceps at top\n4. Lower with control',
        videoUrl: 'https://www.youtube.com/watch?v=ykJmrZ5v0Oo',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-bicep-curls.gif',
        caloriesPerMinute: 3,
        isCardio: false,
        tags: ['isolation', 'biceps', 'arm-mass']
      },
      {
        name: 'Tricep Dips',
        description: 'Bodyweight tricep exercise using bench or chair.',
        categoryId: functionalCat,
        muscleGroups: ['triceps', 'shoulders'],
        equipment: ['bench', 'bodyweight'],
        difficulty: 'beginner',
        instructions: '1. Sit on edge of bench, hands beside hips\n2. Slide forward off bench\n3. Lower body by bending elbows\n4. Push back up to start',
        videoUrl: 'https://www.youtube.com/watch?v=0326dy_-CzM',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-tricep-dips.gif',
        caloriesPerMinute: 6,
        isCardio: false,
        tags: ['bodyweight', 'triceps', 'beginner-friendly']
      },

      // CARDIO EXERCISES
      {
        name: 'Running',
        description: 'Classic cardiovascular exercise for endurance and fat burning.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'glutes', 'core'],
        equipment: ['none'],
        difficulty: 'beginner',
        instructions: '1. Start with light jog\n2. Maintain steady pace\n3. Land on midfoot\n4. Keep shoulders relaxed\n5. Breathe rhythmically',
        videoUrl: 'https://www.youtube.com/watch?v=kVnyY17VS9Y',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-running.gif',
        caloriesPerMinute: 12,
        isCardio: true,
        tags: ['cardio', 'endurance', 'fat-burning']
      },
      {
        name: 'Burpees',
        description: 'Full-body high-intensity exercise combining squat, plank, and jump.',
        categoryId: functionalCat,
        muscleGroups: ['full-body'],
        equipment: ['bodyweight'],
        difficulty: 'intermediate',
        instructions: '1. Start standing\n2. Drop to squat, hands on floor\n3. Jump feet back to plank\n4. Do push-up (optional)\n5. Jump feet forward\n6. Jump up with arms overhead',
        videoUrl: 'https://www.youtube.com/watch?v=auBLPXO8Fww',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-burpees.gif',
        caloriesPerMinute: 15,
        isCardio: true,
        tags: ['hiit', 'full-body', 'metabolic']
      },
      {
        name: 'Mountain Climbers',
        description: 'High-intensity cardio exercise in plank position.',
        categoryId: cardioCat,
        muscleGroups: ['core', 'shoulders', 'legs'],
        equipment: ['bodyweight'],
        difficulty: 'beginner',
        instructions: '1. Start in plank position\n2. Bring one knee to chest\n3. Quickly switch legs\n4. Keep hips level\n5. Maintain fast pace',
        videoUrl: 'https://www.youtube.com/watch?v=nmwgirgXLYM',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-mountain-climbers.gif',
        caloriesPerMinute: 10,
        isCardio: true,
        tags: ['cardio', 'core', 'hiit']
      },

      // CORE EXERCISES
      {
        name: 'Plank',
        description: 'Isometric core exercise for core stability and strength.',
        categoryId: functionalCat,
        muscleGroups: ['core', 'shoulders', 'glutes'],
        equipment: ['bodyweight'],
        difficulty: 'beginner',
        instructions: '1. Start in push-up position\n2. Lower to forearms\n3. Keep body in straight line\n4. Hold position\n5. Breathe normally',
        videoUrl: 'https://www.youtube.com/watch?v=yeKv5oX_6GY',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-plank.gif',
        caloriesPerMinute: 5,
        isCardio: false,
        tags: ['core', 'isometric', 'stability']
      },
      {
        name: 'Russian Twists',
        description: 'Rotational core exercise targeting obliques.',
        categoryId: functionalCat,
        muscleGroups: ['core', 'obliques'],
        equipment: ['bodyweight', 'medicine-ball'],
        difficulty: 'beginner',
        instructions: '1. Sit with knees bent, feet off ground\n2. Lean back slightly\n3. Rotate torso side to side\n4. Touch ground beside hips\n5. Keep core engaged',
        videoUrl: 'https://www.youtube.com/watch?v=wkD8rjkodUI',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-russian-twists.gif',
        caloriesPerMinute: 6,
        isCardio: false,
        tags: ['core', 'rotational', 'obliques']
      },

      // Additional Chest Exercises - Dumbbell
      {
        name: 'Decline Dumbbell Press',
        description: 'Targets lower chest with dumbbells on declined bench.',
        categoryId: strengthCat,
        muscleGroups: ['chest', 'triceps', 'shoulders'],
        equipment: ['dumbbells', 'decline-bench'],
        difficulty: 'intermediate',
        instructions: '1. Set bench to 15-30 degree decline\n2. Hold dumbbells at chest level\n3. Press up and slightly inward\n4. Lower with control',
        videoUrl: 'https://www.youtube.com/watch?v=Lygj8msKoJE',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-decline-db-press.gif',
        caloriesPerMinute: 7,
        isCardio: false,
        tags: ['isolation', 'lower-chest', 'dumbbells']
      },
      {
        name: 'Chest Flyes',
        description: 'Isolation exercise for chest using dumbbells.',
        categoryId: strengthCat,
        muscleGroups: ['chest'],
        equipment: ['dumbbells', 'bench'],
        difficulty: 'intermediate',
        instructions: '1. Lie on bench with dumbbells above chest\n2. Lower weights in wide arc\n3. Feel stretch in chest\n4. Bring weights back up',
        videoUrl: 'https://www.youtube.com/watch?v=eozdVDA78K0',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-chest-flyes.gif',
        caloriesPerMinute: 5,
        isCardio: false,
        tags: ['isolation', 'chest-stretch', 'dumbbells']
      },
      {
        name: 'Cable Crossover',
        description: 'Cable chest isolation exercise.',
        categoryId: strengthCat,
        muscleGroups: ['chest'],
        equipment: ['cable-machine'],
        difficulty: 'intermediate',
        instructions: '1. Set cables at shoulder height\n2. Step forward with slight lean\n3. Bring handles together in arc\n4. Squeeze chest at bottom',
        videoUrl: 'https://www.youtube.com/watch?v=taI4XduLpTk',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-cable-crossover.gif',
        caloriesPerMinute: 6,
        isCardio: false,
        tags: ['isolation', 'cable', 'chest-squeeze']
      },

      // Bodyweight Chest Variations
      {
        name: 'Diamond Push-ups',
        description: 'Push-up variation targeting triceps and inner chest.',
        categoryId: functionalCat,
        muscleGroups: ['triceps', 'chest', 'shoulders'],
        equipment: ['bodyweight'],
        difficulty: 'intermediate',
        instructions: '1. Form diamond with hands under chest\n2. Lower body to hands\n3. Push back up\n4. Keep elbows close to body',
        videoUrl: 'https://www.youtube.com/watch?v=J0DnG1_S92I',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-diamond-pushups.gif',
        caloriesPerMinute: 7,
        isCardio: false,
        tags: ['bodyweight', 'triceps-focused', 'advanced-pushup']
      },
      {
        name: 'Wide-Grip Push-ups',
        description: 'Push-up variation targeting outer chest.',
        categoryId: functionalCat,
        muscleGroups: ['chest', 'shoulders'],
        equipment: ['bodyweight'],
        difficulty: 'beginner',
        instructions: '1. Place hands wider than shoulders\n2. Lower chest to ground\n3. Push back up\n4. Focus on chest contraction',
        videoUrl: 'https://www.youtube.com/watch?v=5L4kdK-vhbA',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-wide-pushups.gif',
        caloriesPerMinute: 6,
        isCardio: false,
        tags: ['bodyweight', 'outer-chest', 'beginner-friendly']
      },
      {
        name: 'Archer Push-ups',
        description: 'Advanced unilateral push-up variation.',
        categoryId: functionalCat,
        muscleGroups: ['chest', 'shoulders', 'triceps', 'core'],
        equipment: ['bodyweight'],
        difficulty: 'advanced',
        instructions: '1. Start in wide push-up position\n2. Lower to one side\n3. Other arm stays straight\n4. Push back up and alternate',
        videoUrl: 'https://www.youtube.com/watch?v=eLB8-7-QaAw',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-archer-pushups.gif',
        caloriesPerMinute: 8,
        isCardio: false,
        tags: ['bodyweight', 'unilateral', 'advanced']
      },

      // ===== BACK EXERCISES =====
      // Additional Barbell Back Exercises
      {
        name: 'T-Bar Row',
        description: 'Thick bar rowing exercise for back development.',
        categoryId: strengthCat,
        muscleGroups: ['lats', 'rhomboids', 'middle-traps'],
        equipment: ['t-bar', 'plates'],
        difficulty: 'intermediate',
        instructions: '1. Straddle T-bar with chest up\n2. Grip bar with both hands\n3. Row bar to chest\n4. Squeeze shoulder blades',
        videoUrl: 'https://www.youtube.com/watch?v=j3Igk5nyZE4',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-t-bar-row.gif',
        caloriesPerMinute: 8,
        isCardio: false,
        tags: ['compound', 'back-thickness', 'row-variation']
      },
      {
        name: 'Pendlay Row',
        description: 'Explosive rowing variation starting from floor.',
        categoryId: strengthCat,
        muscleGroups: ['lats', 'rhomboids', 'rear-delts'],
        equipment: ['barbell', 'plates'],
        difficulty: 'intermediate',
        instructions: '1. Start with bar on floor\n2. Explosively row to chest\n3. Lower back to floor\n4. Reset between reps',
        videoUrl: 'https://www.youtube.com/watch?v=ZlRrIsoDpKg',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-pendlay-row.gif',
        caloriesPerMinute: 9,
        isCardio: false,
        tags: ['explosive', 'power', 'back-strength']
      },

      // Dumbbell Back Exercises
      {
        name: 'Single-Arm Dumbbell Row',
        description: 'Unilateral back exercise using bench support.',
        categoryId: strengthCat,
        muscleGroups: ['lats', 'rhomboids', 'rear-delts'],
        equipment: ['dumbbells', 'bench'],
        difficulty: 'beginner',
        instructions: '1. Place knee and hand on bench\n2. Row dumbbell to hip\n3. Squeeze lat at top\n4. Lower with control',
        videoUrl: 'https://www.youtube.com/watch?v=roCP6wCXPqo',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-single-arm-row.gif',
        caloriesPerMinute: 6,
        isCardio: false,
        tags: ['unilateral', 'lat-focused', 'beginner-friendly']
      },
      {
        name: 'Chest-Supported Dumbbell Row',
        description: 'Strict rowing exercise with chest support.',
        categoryId: strengthCat,
        muscleGroups: ['lats', 'rhomboids', 'rear-delts'],
        equipment: ['dumbbells', 'incline-bench'],
        difficulty: 'beginner',
        instructions: '1. Lie chest down on inclined bench\n2. Let arms hang straight\n3. Row dumbbells to ribs\n4. Squeeze shoulder blades',
        videoUrl: 'https://www.youtube.com/watch?v=ucXxvOPABJE',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-chest-supported-row.gif',
        caloriesPerMinute: 6,
        isCardio: false,
        tags: ['supported', 'strict-form', 'isolation']
      },

      // Bodyweight Back Exercises
      {
        name: 'Chin-ups',
        description: 'Underhand grip pulling exercise emphasizing biceps.',
        categoryId: functionalCat,
        muscleGroups: ['lats', 'biceps', 'rhomboids'],
        equipment: ['pull-up-bar', 'bodyweight'],
        difficulty: 'intermediate',
        instructions: '1. Hang with underhand grip\n2. Pull up until chin over bar\n3. Focus on bicep engagement\n4. Lower with control',
        videoUrl: 'https://www.youtube.com/watch?v=brhzHoegTf8',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-chinups.gif',
        caloriesPerMinute: 10,
        isCardio: false,
        tags: ['bodyweight', 'bicep-emphasis', 'pulling']
      },
      {
        name: 'Wide-Grip Pull-ups',
        description: 'Wide grip variation targeting outer lats.',
        categoryId: functionalCat,
        muscleGroups: ['lats', 'rhomboids', 'rear-delts'],
        equipment: ['pull-up-bar', 'bodyweight'],
        difficulty: 'intermediate',
        instructions: '1. Grip bar wider than shoulders\n2. Pull up focusing on lats\n3. Bring chest to bar\n4. Lower with control',
        videoUrl: 'https://www.youtube.com/watch?v=iywjAp6n1Qo',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-wide-pullups.gif',
        caloriesPerMinute: 10,
        isCardio: false,
        tags: ['bodyweight', 'lat-width', 'advanced']
      },
      {
        name: 'Inverted Rows',
        description: 'Horizontal bodyweight pulling exercise.',
        categoryId: functionalCat,
        muscleGroups: ['rhomboids', 'middle-traps', 'rear-delts'],
        equipment: ['bar', 'bodyweight'],
        difficulty: 'beginner',
        instructions: '1. Hang under bar with straight body\n2. Pull chest to bar\n3. Keep body straight\n4. Lower with control',
        videoUrl: 'https://www.youtube.com/watch?v=OYUxXMGVuuU',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-inverted-rows.gif',
        caloriesPerMinute: 6,
        isCardio: false,
        tags: ['bodyweight', 'beginner-friendly', 'horizontal-pull']
      },

      // ===== LEG EXERCISES =====
      // Additional Squat Variations
      {
        name: 'Front Squat',
        description: 'Squat with bar held in front position.',
        categoryId: strengthCat,
        muscleGroups: ['quadriceps', 'glutes', 'core'],
        equipment: ['barbell', 'squat-rack'],
        difficulty: 'intermediate',
        instructions: '1. Rest bar on front delts\n2. Elbows high, chest up\n3. Squat down keeping torso upright\n4. Drive through heels',
        videoUrl: 'https://www.youtube.com/watch?v=uYumuL_G_V0',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-front-squat.gif',
        caloriesPerMinute: 10,
        isCardio: false,
        tags: ['quad-focused', 'core-intensive', 'olympic-position']
      },
      {
        name: 'Overhead Squat',
        description: 'Squat while holding weight overhead.',
        categoryId: functionalCat,
        muscleGroups: ['quadriceps', 'glutes', 'shoulders', 'core'],
        equipment: ['barbell', 'dumbbells'],
        difficulty: 'advanced',
        instructions: '1. Hold weight overhead with wide grip\n2. Squat down keeping weight overhead\n3. Maintain upright torso\n4. Rise back up',
        videoUrl: 'https://www.youtube.com/watch?v=RD_vUnqwqqI',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-overhead-squat.gif',
        caloriesPerMinute: 12,
        isCardio: false,
        tags: ['full-body', 'stability', 'advanced']
      },
      {
        name: 'Goblet Squat',
        description: 'Squat holding dumbbell at chest level.',
        categoryId: functionalCat,
        muscleGroups: ['quadriceps', 'glutes', 'core'],
        equipment: ['dumbbell'],
        difficulty: 'beginner',
        instructions: '1. Hold dumbbell at chest\n2. Feet shoulder-width apart\n3. Squat down keeping chest up\n4. Drive through heels',
        videoUrl: 'https://www.youtube.com/watch?v=MeIiIdhvXT4',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-goblet-squat.gif',
        caloriesPerMinute: 8,
        isCardio: false,
        tags: ['beginner-friendly', 'core-engagement', 'functional']
      },

      // Single Leg Exercises
      {
        name: 'Lunges',
        description: 'Stepping lunge for unilateral leg strength.',
        categoryId: functionalCat,
        muscleGroups: ['quadriceps', 'glutes', 'hamstrings'],
        equipment: ['bodyweight', 'dumbbells'],
        difficulty: 'beginner',
        instructions: '1. Step forward into lunge position\n2. Lower back knee toward ground\n3. Push back to starting position\n4. Alternate legs',
        videoUrl: 'https://www.youtube.com/watch?v=QE4W_-eiGNg',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-lunges.gif',
        caloriesPerMinute: 8,
        isCardio: false,
        tags: ['unilateral', 'functional', 'glute-activation']
      },
      {
        name: 'Walking Lunges',
        description: 'Dynamic lunge variation moving forward.',
        categoryId: functionalCat,
        muscleGroups: ['quadriceps', 'glutes', 'hamstrings', 'calves'],
        equipment: ['bodyweight', 'dumbbells'],
        difficulty: 'intermediate',
        instructions: '1. Step forward into lunge\n2. Bring back leg forward into next lunge\n3. Continue walking forward\n4. Maintain upright torso',
        videoUrl: 'https://www.youtube.com/watch?v=L8fvypPrzzs',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-walking-lunges.gif',
        caloriesPerMinute: 9,
        isCardio: false,
        tags: ['dynamic', 'functional', 'balance']
      },
      {
        name: 'Reverse Lunges',
        description: 'Lunge stepping backward.',
        categoryId: functionalCat,
        muscleGroups: ['quadriceps', 'glutes', 'hamstrings'],
        equipment: ['bodyweight', 'dumbbells'],
        difficulty: 'beginner',
        instructions: '1. Step backward into lunge\n2. Lower back knee toward ground\n3. Push back to starting position\n4. Easier on knees than forward lunges',
        videoUrl: 'https://www.youtube.com/watch?v=lBoZY6deVUA',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-reverse-lunges.gif',
        caloriesPerMinute: 8,
        isCardio: false,
        tags: ['knee-friendly', 'glute-focused', 'beginner-safe']
      },

      // Hamstring Exercises
      {
        name: 'Stiff Leg Deadlift',
        description: 'Straight leg deadlift for hamstring isolation.',
        categoryId: strengthCat,
        muscleGroups: ['hamstrings', 'glutes'],
        equipment: ['barbell', 'dumbbells'],
        difficulty: 'intermediate',
        instructions: '1. Hold weight with straight arms\n2. Keep legs relatively straight\n3. Hinge at hips, lower weight\n4. Feel stretch in hamstrings',
        videoUrl: 'https://www.youtube.com/watch?v=1uDiW5--rDU',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-stiff-leg-dl.gif',
        caloriesPerMinute: 7,
        isCardio: false,
        tags: ['hamstring-isolation', 'hip-hinge', 'flexibility']
      },
      {
        name: 'Good Mornings',
        description: 'Hip hinge exercise with bar on shoulders.',
        categoryId: strengthCat,
        muscleGroups: ['hamstrings', 'glutes', 'lower-back'],
        equipment: ['barbell'],
        difficulty: 'intermediate',
        instructions: '1. Bar on shoulders like squat\n2. Hinge at hips, push butt back\n3. Lower torso forward\n4. Return to upright position',
        videoUrl: 'https://www.youtube.com/watch?v=YuUGrkHkF7E',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-good-mornings.gif',
        caloriesPerMinute: 6,
        isCardio: false,
        tags: ['posterior-chain', 'hip-mobility', 'strength']
      },

      // Bodyweight Leg Exercises
      {
        name: 'Jump Squats',
        description: 'Explosive squat with jump.',
        categoryId: cardioCat,
        muscleGroups: ['quadriceps', 'glutes', 'calves'],
        equipment: ['bodyweight'],
        difficulty: 'intermediate',
        instructions: '1. Squat down explosively\n2. Jump as high as possible\n3. Land softly in squat position\n4. Immediately repeat',
        videoUrl: 'https://www.youtube.com/watch?v=CVaEhXotL7M',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-jump-squats.gif',
        caloriesPerMinute: 12,
        isCardio: true,
        tags: ['plyometric', 'explosive', 'cardio']
      },
      {
        name: 'Single Leg Squats (Pistol Squats)',
        description: 'Advanced single leg squat to full depth.',
        categoryId: functionalCat,
        muscleGroups: ['quadriceps', 'glutes', 'core'],
        equipment: ['bodyweight'],
        difficulty: 'advanced',
        instructions: '1. Balance on one leg\n2. Extend other leg forward\n3. Squat down on standing leg\n4. Rise back up without touching',
        videoUrl: 'https://www.youtube.com/watch?v=qDcniqddTeE',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-pistol-squats.gif',
        caloriesPerMinute: 10,
        isCardio: false,
        tags: ['unilateral', 'balance', 'advanced', 'bodyweight-mastery']
      },

      // ===== SHOULDER EXERCISES =====
      // Additional Pressing Exercises
      {
        name: 'Dumbbell Shoulder Press',
        description: 'Seated or standing shoulder press with dumbbells.',
        categoryId: strengthCat,
        muscleGroups: ['shoulders', 'triceps'],
        equipment: ['dumbbells', 'bench'],
        difficulty: 'beginner',
        instructions: '1. Hold dumbbells at shoulder level\n2. Press straight up overhead\n3. Lower with control\n4. Keep core engaged',
        videoUrl: 'https://www.youtube.com/watch?v=qEwKCR5JCog',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-db-shoulder-press.gif',
        caloriesPerMinute: 6,
        isCardio: false,
        tags: ['unilateral', 'stabilization', 'shoulder-mass']
      },
      {
        name: 'Arnold Press',
        description: 'Rotating dumbbell press named after Arnold Schwarzenegger.',
        categoryId: strengthCat,
        muscleGroups: ['shoulders', 'triceps'],
        equipment: ['dumbbells'],
        difficulty: 'intermediate',
        instructions: '1. Start with palms facing body\n2. Press up while rotating palms away\n3. Finish with palms facing forward\n4. Reverse on the way down',
        videoUrl: 'https://www.youtube.com/watch?v=6Z15_WdXmVw',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-arnold-press.gif',
        caloriesPerMinute: 7,
        isCardio: false,
        tags: ['rotation', 'full-range', 'arnold-variation']
      },
      {
        name: 'Pike Push-ups',
        description: 'Bodyweight vertical pushing exercise.',
        categoryId: functionalCat,
        muscleGroups: ['shoulders', 'triceps'],
        equipment: ['bodyweight'],
        difficulty: 'intermediate',
        instructions: '1. Start in downward dog position\n2. Lower head toward ground\n3. Push back up\n4. Focus on shoulders',
        videoUrl: 'https://www.youtube.com/watch?v=spoSDy1zO4E',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-pike-pushups.gif',
        caloriesPerMinute: 7,
        isCardio: false,
        tags: ['bodyweight', 'vertical-push', 'handstand-progression']
      },

      // Isolation Shoulder Exercises
      {
        name: 'Front Raise',
        description: 'Isolation exercise for front deltoids.',
        categoryId: strengthCat,
        muscleGroups: ['shoulders'],
        equipment: ['dumbbells', 'barbell'],
        difficulty: 'beginner',
        instructions: '1. Hold weights in front of thighs\n2. Raise weights to shoulder height\n3. Keep slight bend in elbows\n4. Lower with control',
        videoUrl: 'https://www.youtube.com/watch?v=9gfirDFTTe8',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-front-raise.gif',
        caloriesPerMinute: 4,
        isCardio: false,
        tags: ['isolation', 'front-delts', 'shoulder-definition']
      },
      {
        name: 'Rear Delt Flyes',
        description: 'Isolation exercise for rear deltoids.',
        categoryId: strengthCat,
        muscleGroups: ['rear-delts', 'rhomboids'],
        equipment: ['dumbbells'],
        difficulty: 'beginner',
        instructions: '1. Bend forward with dumbbells\n2. Raise weights out to sides\n3. Squeeze shoulder blades\n4. Lower with control',
        videoUrl: 'https://www.youtube.com/watch?v=EA7u4Q_8HQ0',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-rear-delt-flyes.gif',
        caloriesPerMinute: 4,
        isCardio: false,
        tags: ['isolation', 'rear-delts', 'posture']
      },
      {
        name: 'Upright Row',
        description: 'Vertical pulling exercise for shoulders and traps.',
        categoryId: strengthCat,
        muscleGroups: ['shoulders', 'traps'],
        equipment: ['barbell', 'dumbbells'],
        difficulty: 'intermediate',
        instructions: '1. Hold weight with narrow grip\n2. Pull up to chest level\n3. Lead with elbows\n4. Lower with control',
        videoUrl: 'https://www.youtube.com/watch?v=YbBK1-9xdjM',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-upright-row.gif',
        caloriesPerMinute: 6,
        isCardio: false,
        tags: ['vertical-pull', 'traps', 'shoulder-width']
      },

      // ===== ARM EXERCISES =====
      // Bicep Exercises
      {
        name: 'Hammer Curls',
        description: 'Bicep exercise with neutral grip.',
        categoryId: strengthCat,
        muscleGroups: ['biceps', 'forearms'],
        equipment: ['dumbbells'],
        difficulty: 'beginner',
        instructions: '1. Hold dumbbells with neutral grip\n2. Curl weights to shoulders\n3. Keep elbows at sides\n4. Lower with control',
        videoUrl: 'https://www.youtube.com/watch?v=zC3nLlEvin4',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-hammer-curls.gif',
        caloriesPerMinute: 3,
        isCardio: false,
        tags: ['neutral-grip', 'forearm-emphasis', 'bicep-variation']
      },
      {
        name: 'Preacher Curls',
        description: 'Bicep isolation using preacher bench.',
        categoryId: strengthCat,
        muscleGroups: ['biceps'],
        equipment: ['barbell', 'preacher-bench'],
        difficulty: 'intermediate',
        instructions: '1. Position arms on preacher pad\n2. Curl weight up\n3. Squeeze biceps at top\n4. Lower slowly',
        videoUrl: 'https://www.youtube.com/watch?v=fIWP-FRFNU0',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-preacher-curls.gif',
        caloriesPerMinute: 4,
        isCardio: false,
        tags: ['isolation', 'strict-form', 'bicep-peak']
      },
      {
        name: 'Concentration Curls',
        description: 'Isolated bicep exercise seated.',
        categoryId: strengthCat,
        muscleGroups: ['biceps'],
        equipment: ['dumbbells'],
        difficulty: 'beginner',
        instructions: '1. Sit with elbow against inner thigh\n2. Curl dumbbell up\n3. Focus on bicep contraction\n4. Lower slowly',
        videoUrl: 'https://www.youtube.com/watch?v=Jvj2wV0ixNM',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-concentration-curls.gif',
        caloriesPerMinute: 3,
        isCardio: false,
        tags: ['isolation', 'peak-contraction', 'seated']
      },

      // Tricep Exercises
      {
        name: 'Close-Grip Bench Press',
        description: 'Bench press variation targeting triceps.',
        categoryId: strengthCat,
        muscleGroups: ['triceps', 'chest', 'shoulders'],
        equipment: ['barbell', 'bench'],
        difficulty: 'intermediate',
        instructions: '1. Grip bar with hands close together\n2. Lower to chest\n3. Press up focusing on triceps\n4. Keep elbows close to body',
        videoUrl: 'https://www.youtube.com/watch?v=nEF0bv2FW94',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-close-grip-bench.gif',
        caloriesPerMinute: 8,
        isCardio: false,
        tags: ['compound', 'tricep-mass', 'strength']
      },
      {
        name: 'Overhead Tricep Extension',
        description: 'Tricep isolation exercise overhead.',
        categoryId: strengthCat,
        muscleGroups: ['triceps'],
        equipment: ['dumbbells', 'ez-bar'],
        difficulty: 'beginner',
        instructions: '1. Hold weight overhead\n2. Lower behind head by bending elbows\n3. Extend back to start\n4. Keep upper arms stationary',
        videoUrl: 'https://www.youtube.com/watch?v=YbX7Wd8jQ-Q',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-overhead-tricep.gif',
        caloriesPerMinute: 4,
        isCardio: false,
        tags: ['isolation', 'stretch', 'overhead']
      },
      {
        name: 'Tricep Kickbacks',
        description: 'Isolation exercise for triceps.',
        categoryId: strengthCat,
        muscleGroups: ['triceps'],
        equipment: ['dumbbells'],
        difficulty: 'beginner',
        instructions: '1. Hinge forward with dumbbell\n2. Keep upper arm parallel to floor\n3. Extend forearm back\n4. Squeeze tricep at top',
        videoUrl: 'https://www.youtube.com/watch?v=6SS6K3lAwZ8',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-tricep-kickbacks.gif',
        caloriesPerMinute: 3,
        isCardio: false,
        tags: ['isolation', 'tricep-definition', 'light-weight']
      },

      // ===== CORE EXERCISES =====
      // Additional Core Exercises
      {
        name: 'Dead Bug',
        description: 'Core stability exercise lying on back.',
        categoryId: functionalCat,
        muscleGroups: ['core', 'hip-flexors'],
        equipment: ['bodyweight'],
        difficulty: 'beginner',
        instructions: '1. Lie on back, arms up, knees bent\n2. Lower opposite arm and leg\n3. Return to start position\n4. Alternate sides',
        videoUrl: 'https://www.youtube.com/watch?v=g_BYB0R-4Ws',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-dead-bug.gif',
        caloriesPerMinute: 4,
        isCardio: false,
        tags: ['stability', 'coordination', 'low-back-safe']
      },
      {
        name: 'Bird Dog',
        description: 'Core and stability exercise on hands and knees.',
        categoryId: functionalCat,
        muscleGroups: ['core', 'glutes', 'back'],
        equipment: ['bodyweight'],
        difficulty: 'beginner',
        instructions: '1. Start on hands and knees\n2. Extend opposite arm and leg\n3. Hold position\n4. Return and switch sides',
        videoUrl: 'https://www.youtube.com/watch?v=wiFNA3sqjCA',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-bird-dog.gif',
        caloriesPerMinute: 3,
        isCardio: false,
        tags: ['stability', 'balance', 'rehabilitation']
      },
      {
        name: 'Bicycle Crunches',
        description: 'Dynamic ab exercise with rotation.',
        categoryId: functionalCat,
        muscleGroups: ['core', 'obliques'],
        equipment: ['bodyweight'],
        difficulty: 'beginner',
        instructions: '1. Lie on back, hands behind head\n2. Bring knee to opposite elbow\n3. Switch sides in cycling motion\n4. Keep core engaged',
        videoUrl: 'https://www.youtube.com/watch?v=9FGilxCbdz8',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-bicycle-crunches.gif',
        caloriesPerMinute: 6,
        isCardio: false,
        tags: ['dynamic', 'obliques', 'rotation']
      },
      {
        name: 'Leg Raises',
        description: 'Lower ab exercise lifting legs.',
        categoryId: functionalCat,
        muscleGroups: ['core', 'hip-flexors'],
        equipment: ['bodyweight'],
        difficulty: 'intermediate',
        instructions: '1. Lie on back, legs straight\n2. Raise legs to 90 degrees\n3. Lower slowly without touching ground\n4. Keep lower back pressed down',
        videoUrl: 'https://www.youtube.com/watch?v=JB2oyawG9KI',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-leg-raises.gif',
        caloriesPerMinute: 5,
        isCardio: false,
        tags: ['lower-abs', 'hip-flexors', 'hanging-variation']
      },
      {
        name: 'Hanging Leg Raises',
        description: 'Advanced core exercise hanging from bar.',
        categoryId: functionalCat,
        muscleGroups: ['core', 'hip-flexors', 'lats'],
        equipment: ['pull-up-bar'],
        difficulty: 'advanced',
        instructions: '1. Hang from pull-up bar\n2. Raise legs to 90 degrees\n3. Lower with control\n4. Avoid swinging',
        videoUrl: 'https://www.youtube.com/watch?v=hdng3Nm1x_E',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-hanging-leg-raises.gif',
        caloriesPerMinute: 8,
        isCardio: false,
        tags: ['advanced', 'hanging', 'grip-strength']
      },

      // ===== ADDITIONAL CHEST VARIATIONS =====
      {
        name: 'Pec Deck Machine',
        description: 'Machine chest fly for isolation.',
        categoryId: strengthCat,
        muscleGroups: ['chest'],
        equipment: ['pec-deck-machine'],
        difficulty: 'beginner',
        instructions: '1. Sit with back against pad\n2. Grasp handles or place arms on pads\n3. Bring arms together in arc motion\n4. Squeeze chest at peak contraction',
        videoUrl: 'https://www.youtube.com/watch?v=Z1BSMwrTKEE',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-pec-deck.gif',
        caloriesPerMinute: 5,
        isCardio: false,
        tags: ['machine', 'isolation', 'chest-squeeze']
      },
      {
        name: 'Svend Press',
        description: 'Isometric chest exercise pressing plates together.',
        categoryId: strengthCat,
        muscleGroups: ['chest', 'shoulders'],
        equipment: ['weight-plates'],
        difficulty: 'intermediate',
        instructions: '1. Hold plates together at chest\n2. Press plates together while extending arms\n3. Maintain constant pressure\n4. Return to chest',
        videoUrl: 'https://www.youtube.com/watch?v=uCPDODWgwSI',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-svend-press.gif',
        caloriesPerMinute: 6,
        isCardio: false,
        tags: ['isometric', 'inner-chest', 'plates']
      },
      {
        name: 'Landmine Press',
        description: 'Single arm pressing with barbell in landmine.',
        categoryId: strengthCat,
        muscleGroups: ['chest', 'shoulders', 'core'],
        equipment: ['barbell', 'landmine'],
        difficulty: 'intermediate',
        instructions: '1. Position barbell in landmine\n2. Hold end with one hand at chest\n3. Press up and forward\n4. Control the return',
        videoUrl: 'https://www.youtube.com/watch?v=kzR9rznOOdE',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-landmine-press.gif',
        caloriesPerMinute: 7,
        isCardio: false,
        tags: ['unilateral', 'functional', 'landmine']
      },
      {
        name: 'Deficit Push-ups',
        description: 'Push-ups with increased range of motion.',
        categoryId: functionalCat,
        muscleGroups: ['chest', 'shoulders', 'triceps'],
        equipment: ['push-up-handles', 'blocks'],
        difficulty: 'intermediate',
        instructions: '1. Place hands on elevated surfaces\n2. Lower chest below hand level\n3. Push back up to start\n4. Increased range of motion',
        videoUrl: 'https://www.youtube.com/watch?v=2MN1vXO7hPY',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-deficit-pushups.gif',
        caloriesPerMinute: 7,
        isCardio: false,
        tags: ['bodyweight', 'range-of-motion', 'advanced-pushup']
      },

      // ===== COMPREHENSIVE BACK EXERCISES =====
      {
        name: 'Lat Pulldown',
        description: 'Cable lat pulldown for width.',
        categoryId: strengthCat,
        muscleGroups: ['lats', 'rhomboids', 'biceps'],
        equipment: ['lat-pulldown-machine'],
        difficulty: 'beginner',
        instructions: '1. Sit with thighs under pads\n2. Grip bar wider than shoulders\n3. Pull bar to upper chest\n4. Squeeze lats at bottom',
        videoUrl: 'https://www.youtube.com/watch?v=CAwf7n6Luuc',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-lat-pulldown.gif',
        caloriesPerMinute: 6,
        isCardio: false,
        tags: ['cable', 'lat-width', 'machine']
      },
      {
        name: 'Cable Row',
        description: 'Seated cable row for back thickness.',
        categoryId: strengthCat,
        muscleGroups: ['lats', 'rhomboids', 'middle-traps'],
        equipment: ['cable-machine'],
        difficulty: 'beginner',
        instructions: '1. Sit with feet on platform\n2. Grip handle with arms extended\n3. Pull handle to lower ribs\n4. Squeeze shoulder blades',
        videoUrl: 'https://www.youtube.com/watch?v=xQNrFHEMhI4',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-cable-row.gif',
        caloriesPerMinute: 6,
        isCardio: false,
        tags: ['cable', 'rowing', 'back-thickness']
      },
      {
        name: 'Reverse Fly',
        description: 'Rear delt isolation with dumbbells.',
        categoryId: strengthCat,
        muscleGroups: ['rear-delts', 'rhomboids'],
        equipment: ['dumbbells'],
        difficulty: 'beginner',
        instructions: '1. Bend forward holding dumbbells\n2. Raise weights out to sides\n3. Lead with pinkies\n4. Squeeze shoulder blades',
        videoUrl: 'https://www.youtube.com/watch?v=EA7u4Q_8HQ0',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-reverse-fly.gif',
        caloriesPerMinute: 4,
        isCardio: false,
        tags: ['isolation', 'rear-delts', 'posture']
      },
      {
        name: 'Face Pulls',
        description: 'Cable exercise for rear delts and rhomboids.',
        categoryId: strengthCat,
        muscleGroups: ['rear-delts', 'rhomboids', 'middle-traps'],
        equipment: ['cable-machine'],
        difficulty: 'beginner',
        instructions: '1. Set cable at face height\n2. Pull rope to face level\n3. Separate rope at face\n4. Focus on rear delts',
        videoUrl: 'https://www.youtube.com/watch?v=rep-qVOkqgk',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-face-pulls.gif',
        caloriesPerMinute: 4,
        isCardio: false,
        tags: ['cable', 'rear-delts', 'posture-fix']
      },
      {
        name: 'Rack Pulls',
        description: 'Partial deadlift from elevated position.',
        categoryId: strengthCat,
        muscleGroups: ['back', 'traps', 'glutes'],
        equipment: ['barbell', 'power-rack'],
        difficulty: 'intermediate',
        instructions: '1. Set bar at knee height in rack\n2. Deadlift from elevated position\n3. Focus on lockout portion\n4. Heavier weight than full deadlift',
        videoUrl: 'https://www.youtube.com/watch?v=ZWUcHKAj_tc',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-rack-pulls.gif',
        caloriesPerMinute: 10,
        isCardio: false,
        tags: ['partial-range', 'strength', 'traps']
      },

      // ===== COMPREHENSIVE LEG EXERCISES =====
      {
        name: 'Leg Press',
        description: 'Machine leg press for quad development.',
        categoryId: strengthCat,
        muscleGroups: ['quadriceps', 'glutes'],
        equipment: ['leg-press-machine'],
        difficulty: 'beginner',
        instructions: '1. Sit in leg press machine\n2. Place feet shoulder-width on platform\n3. Lower weight with control\n4. Press through heels',
        videoUrl: 'https://www.youtube.com/watch?v=IZxyjW7MPJQ',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-leg-press.gif',
        caloriesPerMinute: 8,
        isCardio: false,
        tags: ['machine', 'quad-mass', 'safe']
      },
      {
        name: 'Leg Curls',
        description: 'Hamstring isolation exercise.',
        categoryId: strengthCat,
        muscleGroups: ['hamstrings'],
        equipment: ['leg-curl-machine'],
        difficulty: 'beginner',
        instructions: '1. Lie face down on machine\n2. Position ankles under pads\n3. Curl heels to glutes\n4. Lower with control',
        videoUrl: 'https://www.youtube.com/watch?v=ELOCsoDSmrg',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-leg-curls.gif',
        caloriesPerMinute: 5,
        isCardio: false,
        tags: ['isolation', 'hamstrings', 'machine']
      },
      {
        name: 'Leg Extensions',
        description: 'Quadriceps isolation exercise.',
        categoryId: strengthCat,
        muscleGroups: ['quadriceps'],
        equipment: ['leg-extension-machine'],
        difficulty: 'beginner',
        instructions: '1. Sit in machine with back against pad\n2. Position ankles behind pads\n3. Extend legs fully\n4. Lower with control',
        videoUrl: 'https://www.youtube.com/watch?v=YyvSfVjQeL0',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-leg-extensions.gif',
        caloriesPerMinute: 5,
        isCardio: false,
        tags: ['isolation', 'quadriceps', 'machine']
      },
      {
        name: 'Calf Raises',
        description: 'Standing calf isolation exercise.',
        categoryId: strengthCat,
        muscleGroups: ['calves'],
        equipment: ['bodyweight', 'dumbbells'],
        difficulty: 'beginner',
        instructions: '1. Stand on balls of feet\n2. Rise up on toes as high as possible\n3. Hold peak contraction\n4. Lower slowly',
        videoUrl: 'https://www.youtube.com/watch?v=gwLzBJYoWlI',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-calf-raises.gif',
        caloriesPerMinute: 4,
        isCardio: false,
        tags: ['isolation', 'calves', 'bodyweight']
      },
      {
        name: 'Hip Thrusts',
        description: 'Glute-focused hip extension exercise.',
        categoryId: strengthCat,
        muscleGroups: ['glutes', 'hamstrings'],
        equipment: ['barbell', 'bench'],
        difficulty: 'intermediate',
        instructions: '1. Sit with back against bench\n2. Bar across hips\n3. Drive hips up through heels\n4. Squeeze glutes at top',
        videoUrl: 'https://www.youtube.com/watch?v=SEdqd1n0cvg',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-hip-thrusts.gif',
        caloriesPerMinute: 7,
        isCardio: false,
        tags: ['glute-focused', 'hip-extension', 'strength']
      },
      {
        name: 'Step-ups',
        description: 'Unilateral leg exercise using step or box.',
        categoryId: functionalCat,
        muscleGroups: ['quadriceps', 'glutes', 'calves'],
        equipment: ['box', 'step'],
        difficulty: 'beginner',
        instructions: '1. Step onto box with one foot\n2. Drive through heel to step up\n3. Control the descent\n4. Alternate legs or complete sets',
        videoUrl: 'https://www.youtube.com/watch?v=dWJFjC_3pZw',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-step-ups.gif',
        caloriesPerMinute: 8,
        isCardio: false,
        tags: ['unilateral', 'functional', 'glutes']
      },
      {
        name: 'Sissy Squats',
        description: 'Advanced quad isolation bodyweight exercise.',
        categoryId: functionalCat,
        muscleGroups: ['quadriceps'],
        equipment: ['bodyweight'],
        difficulty: 'advanced',
        instructions: '1. Hold support for balance\n2. Lean back keeping knees forward\n3. Lower by bending knees\n4. Rise back up',
        videoUrl: 'https://www.youtube.com/watch?v=yl7JUa5jRDg',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-sissy-squats.gif',
        caloriesPerMinute: 6,
        isCardio: false,
        tags: ['advanced', 'quad-isolation', 'bodyweight']
      },

      // ===== COMPREHENSIVE SHOULDER EXERCISES =====
      {
        name: 'Cable Lateral Raise',
        description: 'Cable variation of lateral raises.',
        categoryId: strengthCat,
        muscleGroups: ['shoulders'],
        equipment: ['cable-machine'],
        difficulty: 'beginner',
        instructions: '1. Stand beside cable machine\n2. Grab handle with far hand\n3. Raise arm out to side\n4. Control the return',
        videoUrl: 'https://www.youtube.com/watch?v=PPVewhs-SwY',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-cable-lateral.gif',
        caloriesPerMinute: 4,
        isCardio: false,
        tags: ['cable', 'side-delts', 'constant-tension']
      },
      {
        name: 'Handstand Push-ups',
        description: 'Advanced vertical pushing bodyweight exercise.',
        categoryId: functionalCat,
        muscleGroups: ['shoulders', 'triceps', 'core'],
        equipment: ['bodyweight', 'wall'],
        difficulty: 'advanced',
        instructions: '1. Kick up into handstand against wall\n2. Lower head toward ground\n3. Push back to handstand\n4. Advanced progression',
        videoUrl: 'https://www.youtube.com/watch?v=tQhrk6WMcKw',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-handstand-pushups.gif',
        caloriesPerMinute: 10,
        isCardio: false,
        tags: ['advanced', 'bodyweight', 'handstand']
      },
      {
        name: 'Shrugs',
        description: 'Trapezius muscle isolation exercise.',
        categoryId: strengthCat,
        muscleGroups: ['traps'],
        equipment: ['dumbbells', 'barbell'],
        difficulty: 'beginner',
        instructions: '1. Hold weights at sides\n2. Shrug shoulders straight up\n3. Hold peak contraction\n4. Lower slowly',
        videoUrl: 'https://www.youtube.com/watch?v=cJRVVxmytaM',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-shrugs.gif',
        caloriesPerMinute: 4,
        isCardio: false,
        tags: ['isolation', 'traps', 'simple']
      },

      // ===== ARM SPECIALIZATION EXERCISES =====
      {
        name: 'Cable Curls',
        description: 'Bicep curls using cable machine.',
        categoryId: strengthCat,
        muscleGroups: ['biceps'],
        equipment: ['cable-machine'],
        difficulty: 'beginner',
        instructions: '1. Stand facing cable machine\n2. Curl handle to shoulders\n3. Squeeze biceps at top\n4. Lower with control',
        videoUrl: 'https://www.youtube.com/watch?v=NFzTWp2qpiw',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-cable-curls.gif',
        caloriesPerMinute: 3,
        isCardio: false,
        tags: ['cable', 'biceps', 'constant-tension']
      },
      {
        name: '21s (Bicep Curls)',
        description: 'Bicep curl variation with partial reps.',
        categoryId: strengthCat,
        muscleGroups: ['biceps'],
        equipment: ['barbell', 'dumbbells'],
        difficulty: 'intermediate',
        instructions: '1. 7 reps bottom half\n2. 7 reps top half\n3. 7 reps full range\n4. Intense bicep finisher',
        videoUrl: 'https://www.youtube.com/watch?v=8kGp5J5ruAI',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-21s-curls.gif',
        caloriesPerMinute: 5,
        isCardio: false,
        tags: ['intensity-technique', 'biceps', 'partial-reps']
      },
      {
        name: 'Skull Crushers',
        description: 'Lying tricep extension exercise.',
        categoryId: strengthCat,
        muscleGroups: ['triceps'],
        equipment: ['ez-bar', 'dumbbells'],
        difficulty: 'intermediate',
        instructions: '1. Lie on bench with weight overhead\n2. Lower weight to forehead\n3. Extend back to start\n4. Keep elbows stationary',
        videoUrl: 'https://www.youtube.com/watch?v=d_KZxkY_0cM',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-skull-crushers.gif',
        caloriesPerMinute: 4,
        isCardio: false,
        tags: ['isolation', 'triceps', 'lying']
      },
      {
        name: 'Cable Pushdowns',
        description: 'Tricep isolation using cable machine.',
        categoryId: strengthCat,
        muscleGroups: ['triceps'],
        equipment: ['cable-machine'],
        difficulty: 'beginner',
        instructions: '1. Face cable machine\n2. Push rope/bar down\n3. Squeeze triceps at bottom\n4. Control the return',
        videoUrl: 'https://www.youtube.com/watch?v=2-LAMcpzODU',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-cable-pushdowns.gif',
        caloriesPerMinute: 4,
        isCardio: false,
        tags: ['cable', 'triceps', 'isolation']
      },

      // ===== CORE SPECIALIZATION =====
      {
        name: 'Ab Wheel Rollouts',
        description: 'Advanced core exercise using ab wheel.',
        categoryId: functionalCat,
        muscleGroups: ['core', 'shoulders'],
        equipment: ['ab-wheel'],
        difficulty: 'advanced',
        instructions: '1. Kneel holding ab wheel\n2. Roll forward extending body\n3. Pull back to start position\n4. Keep core tight throughout',
        videoUrl: 'https://www.youtube.com/watch?v=tZJNfHOJhKo',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-ab-wheel.gif',
        caloriesPerMinute: 8,
        isCardio: false,
        tags: ['advanced', 'core-strength', 'stability']
      },
      {
        name: 'Dragon Flags',
        description: 'Advanced core exercise popularized by Bruce Lee.',
        categoryId: functionalCat,
        muscleGroups: ['core', 'lats'],
        equipment: ['bench'],
        difficulty: 'advanced',
        instructions: '1. Lie on bench holding behind head\n2. Raise body to vertical\n3. Lower slowly keeping straight\n4. Only shoulders touch bench',
        videoUrl: 'https://www.youtube.com/watch?v=mjXHYJwKwSw',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-dragon-flags.gif',
        caloriesPerMinute: 10,
        isCardio: false,
        tags: ['advanced', 'bruce-lee', 'core-master']
      },
      {
        name: 'V-ups',
        description: 'Dynamic core exercise targeting full abs.',
        categoryId: functionalCat,
        muscleGroups: ['core'],
        equipment: ['bodyweight'],
        difficulty: 'intermediate',
        instructions: '1. Lie flat with arms overhead\n2. Simultaneously raise arms and legs\n3. Touch toes at top\n4. Lower with control',
        videoUrl: 'https://www.youtube.com/watch?v=7UVgs18Y1P4',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-v-ups.gif',
        caloriesPerMinute: 6,
        isCardio: false,
        tags: ['dynamic', 'full-abs', 'bodyweight']
      },
      {
        name: 'Hollow Body Hold',
        description: 'Isometric core exercise.',
        categoryId: functionalCat,
        muscleGroups: ['core'],
        equipment: ['bodyweight'],
        difficulty: 'intermediate',
        instructions: '1. Lie on back\n2. Press lower back to floor\n3. Raise shoulders and legs\n4. Hold hollow position',
        videoUrl: 'https://www.youtube.com/watch?v=LlDNef_Ztsc',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-hollow-hold.gif',
        caloriesPerMinute: 5,
        isCardio: false,
        tags: ['isometric', 'gymnastics', 'core-stability']
      },

      // ===== CARDIO EXERCISES =====
      // High-Intensity Cardio
      {
        name: 'High Knees',
        description: 'High-intensity running in place.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'core'],
        equipment: ['bodyweight'],
        difficulty: 'beginner',
        instructions: '1. Run in place\n2. Bring knees to chest level\n3. Pump arms actively\n4. Maintain fast pace',
        videoUrl: 'https://www.youtube.com/watch?v=8opcQdC-V-U',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-high-knees.gif',
        caloriesPerMinute: 12,
        isCardio: true,
        tags: ['hiit', 'knee-drive', 'cardio-burst']
      },
      {
        name: 'Jumping Jacks',
        description: 'Classic full-body cardio exercise.',
        categoryId: cardioCat,
        muscleGroups: ['full-body'],
        equipment: ['bodyweight'],
        difficulty: 'beginner',
        instructions: '1. Start with feet together, arms at sides\n2. Jump feet apart while raising arms\n3. Jump back to start position\n4. Maintain rhythm',
        videoUrl: 'https://www.youtube.com/watch?v=c4DAnQ6DtF8',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-jumping-jacks.gif',
        caloriesPerMinute: 8,
        isCardio: true,
        tags: ['warm-up', 'coordination', 'full-body']
      },
      {
        name: 'Box Jumps',
        description: 'Explosive jump onto elevated surface.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'glutes', 'calves'],
        equipment: ['box', 'platform'],
        difficulty: 'intermediate',
        instructions: '1. Stand in front of box\n2. Jump explosively onto box\n3. Land softly with both feet\n4. Step down safely',
        videoUrl: 'https://www.youtube.com/watch?v=NBY9-kTuHEk',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-box-jumps.gif',
        caloriesPerMinute: 14,
        isCardio: true,
        tags: ['plyometric', 'explosive', 'power']
      },
      {
        name: 'Battle Ropes',
        description: 'High-intensity full-body cardio with ropes.',
        categoryId: cardioCat,
        muscleGroups: ['full-body'],
        equipment: ['battle-ropes'],
        difficulty: 'intermediate',
        instructions: '1. Hold rope ends in each hand\n2. Create waves with alternating arms\n3. Maintain fast pace\n4. Keep core engaged',
        videoUrl: 'https://www.youtube.com/watch?v=w8ZnTokWBnQ',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-battle-ropes.gif',
        caloriesPerMinute: 16,
        isCardio: true,
        tags: ['hiit', 'full-body', 'metabolic']
      },
      {
        name: 'Bear Crawls',
        description: 'All-fours movement pattern.',
        categoryId: functionalCat,
        muscleGroups: ['full-body'],
        equipment: ['bodyweight'],
        difficulty: 'intermediate',
        instructions: '1. Start on hands and knees\n2. Lift knees 2 inches off ground\n3. Crawl forward alternating limbs\n4. Keep hips level',
        videoUrl: 'https://www.youtube.com/watch?v=KKaN6mVV4z0',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-bear-crawls.gif',
        caloriesPerMinute: 10,
        isCardio: true,
        tags: ['animal-movement', 'full-body', 'coordination']
      },
      {
        name: 'Rowing Machine',
        description: 'Full-body cardiovascular exercise.',
        categoryId: cardioCat,
        muscleGroups: ['full-body'],
        equipment: ['rowing-machine'],
        difficulty: 'beginner',
        instructions: '1. Sit with feet strapped in\n2. Start with arms extended\n3. Pull handle to chest\n4. Reverse the motion',
        videoUrl: 'https://www.youtube.com/watch?v=zQ82RYIFLN8',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-rowing.gif',
        caloriesPerMinute: 12,
        isCardio: true,
        tags: ['machine', 'full-body', 'low-impact']
      },
      {
        name: 'Elliptical Machine',
        description: 'Low-impact cardio machine.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'arms'],
        equipment: ['elliptical-machine'],
        difficulty: 'beginner',
        instructions: '1. Step onto foot pedals\n2. Grasp handles\n3. Move in elliptical motion\n4. Maintain steady pace',
        videoUrl: 'https://www.youtube.com/watch?v=Fag1knSQVK8',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-elliptical.gif',
        caloriesPerMinute: 10,
        isCardio: true,
        tags: ['machine', 'low-impact', 'steady-state']
      },
      {
        name: 'Stationary Bike',
        description: 'Cycling cardio exercise.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'glutes'],
        equipment: ['stationary-bike'],
        difficulty: 'beginner',
        instructions: '1. Adjust seat height\n2. Start pedaling\n3. Adjust resistance as needed\n4. Maintain steady rhythm',
        videoUrl: 'https://www.youtube.com/watch?v=5BsI_EaQyjY',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-stationary-bike.gif',
        caloriesPerMinute: 9,
        isCardio: true,
        tags: ['machine', 'cycling', 'low-impact']
      },
      {
        name: 'Treadmill Running',
        description: 'Machine-based running exercise.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'glutes', 'core'],
        equipment: ['treadmill'],
        difficulty: 'beginner',
        instructions: '1. Step onto treadmill\n2. Start at walking pace\n3. Gradually increase speed\n4. Maintain proper form',
        videoUrl: 'https://www.youtube.com/watch?v=_0Qk4ehHGUs',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-treadmill.gif',
        caloriesPerMinute: 11,
        isCardio: true,
        tags: ['machine', 'running', 'adjustable-intensity']
      },

      // ===== FUNCTIONAL MOVEMENT PATTERNS =====
      {
        name: 'Turkish Get-up',
        description: 'Complex full-body movement from lying to standing.',
        categoryId: functionalCat,
        muscleGroups: ['full-body'],
        equipment: ['kettlebell', 'dumbbell'],
        difficulty: 'advanced',
        instructions: '1. Lie with weight overhead\n2. Roll to side and prop on elbow\n3. Come to sitting position\n4. Stand up keeping weight overhead\n5. Reverse to return',
        videoUrl: 'https://www.youtube.com/watch?v=0bWRPC99r3k',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-turkish-getup.gif',
        caloriesPerMinute: 8,
        isCardio: false,
        tags: ['complex-movement', 'full-body', 'functional']
      },
      {
        name: 'Farmers Walk',
        description: 'Carrying heavy weights while walking.',
        categoryId: functionalCat,
        muscleGroups: ['full-body'],
        equipment: ['dumbbells', 'farmers-handles'],
        difficulty: 'intermediate',
        instructions: '1. Pick up heavy weights in each hand\n2. Walk forward with good posture\n3. Keep core tight\n4. Walk for distance or time',
        videoUrl: 'https://www.youtube.com/watch?v=p3C9GwGwiXU',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-farmers-walk.gif',
        caloriesPerMinute: 9,
        isCardio: false,
        tags: ['carry', 'grip-strength', 'functional']
      },
      {
        name: 'Suitcase Carry',
        description: 'Single-sided loaded carry.',
        categoryId: functionalCat,
        muscleGroups: ['core', 'obliques', 'traps'],
        equipment: ['dumbbell', 'kettlebell'],
        difficulty: 'intermediate',
        instructions: '1. Hold weight in one hand\n2. Walk maintaining upright posture\n3. Resist lateral bending\n4. Switch sides',
        videoUrl: 'https://www.youtube.com/watch?v=VdJ_6cm0P7c',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-suitcase-carry.gif',
        caloriesPerMinute: 7,
        isCardio: false,
        tags: ['unilateral', 'anti-lateral-flexion', 'core']
      },
      {
        name: 'Overhead Carry',
        description: 'Walking with weight held overhead.',
        categoryId: functionalCat,
        muscleGroups: ['shoulders', 'core', 'traps'],
        equipment: ['dumbbell', 'kettlebell'],
        difficulty: 'intermediate',
        instructions: '1. Press weight overhead\n2. Walk maintaining overhead position\n3. Keep core tight\n4. Stabilize weight throughout',
        videoUrl: 'https://www.youtube.com/watch?v=eH8fNw_vBJY',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-overhead-carry.gif',
        caloriesPerMinute: 8,
        isCardio: false,
        tags: ['overhead-stability', 'core', 'shoulders']
      },

      // ===== KETTLEBELL EXERCISES =====
      {
        name: 'Kettlebell Swings',
        description: 'Explosive hip hinge movement with kettlebell.',
        categoryId: functionalCat,
        muscleGroups: ['glutes', 'hamstrings', 'core'],
        equipment: ['kettlebell'],
        difficulty: 'intermediate',
        instructions: '1. Hinge at hips with kettlebell between legs\n2. Drive hips forward explosively\n3. Swing kettlebell to chest height\n4. Control the descent',
        videoUrl: 'https://www.youtube.com/watch?v=YSxHifyI6s8',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-kb-swings.gif',
        caloriesPerMinute: 12,
        isCardio: true,
        tags: ['hip-hinge', 'explosive', 'posterior-chain']
      },
      {
        name: 'Kettlebell Goblet Squat',
        description: 'Squat holding kettlebell at chest.',
        categoryId: functionalCat,
        muscleGroups: ['quadriceps', 'glutes', 'core'],
        equipment: ['kettlebell'],
        difficulty: 'beginner',
        instructions: '1. Hold kettlebell at chest\n2. Squat down between legs\n3. Keep chest up and core tight\n4. Drive through heels',
        videoUrl: 'https://www.youtube.com/watch?v=MeIiIdhvXT4',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-kb-goblet-squat.gif',
        caloriesPerMinute: 8,
        isCardio: false,
        tags: ['goblet-position', 'mobility', 'functional']
      },
      {
        name: 'Kettlebell Clean',
        description: 'Explosive movement bringing kettlebell to rack position.',
        categoryId: functionalCat,
        muscleGroups: ['full-body'],
        equipment: ['kettlebell'],
        difficulty: 'intermediate',
        instructions: '1. Start with kettlebell on ground\n2. Explosively pull to rack position\n3. Catch at shoulder level\n4. Control the descent',
        videoUrl: 'https://www.youtube.com/watch?v=QxwgnBhJ5Ao',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-kb-clean.gif',
        caloriesPerMinute: 10,
        isCardio: false,
        tags: ['explosive', 'power', 'coordination']
      },
      {
        name: 'Kettlebell Snatch',
        description: 'Explosive movement from ground to overhead.',
        categoryId: functionalCat,
        muscleGroups: ['full-body'],
        equipment: ['kettlebell'],
        difficulty: 'advanced',
        instructions: '1. Start with kettlebell on ground\n2. Explosively pull overhead in one motion\n3. Catch with straight arm\n4. Control the descent',
        videoUrl: 'https://www.youtube.com/watch?v=fhVkm7PXBCE',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-kb-snatch.gif',
        caloriesPerMinute: 12,
        isCardio: false,
        tags: ['explosive', 'overhead', 'power']
      },

      // ===== PLYOMETRIC EXERCISES =====
      {
        name: 'Depth Jumps',
        description: 'Jump down from box then immediately jump up.',
        categoryId: functionalCat,
        muscleGroups: ['legs', 'glutes'],
        equipment: ['box'],
        difficulty: 'advanced',
        instructions: '1. Step off box\n2. Land and immediately jump up\n3. Minimize ground contact time\n4. Focus on reactive strength',
        videoUrl: 'https://www.youtube.com/watch?v=gYY4I4VnV8s',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-depth-jumps.gif',
        caloriesPerMinute: 15,
        isCardio: true,
        tags: ['plyometric', 'reactive', 'advanced']
      },
      {
        name: 'Broad Jumps',
        description: 'Horizontal jumping for distance.',
        categoryId: functionalCat,
        muscleGroups: ['legs', 'glutes'],
        equipment: ['bodyweight'],
        difficulty: 'intermediate',
        instructions: '1. Start in athletic position\n2. Jump forward for maximum distance\n3. Land softly with both feet\n4. Step back to start',
        videoUrl: 'https://www.youtube.com/watch?v=bNnGzVJp0BQ',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-broad-jumps.gif',
        caloriesPerMinute: 12,
        isCardio: true,
        tags: ['horizontal-power', 'distance', 'explosive']
      },
      {
        name: 'Tuck Jumps',
        description: 'Vertical jump bringing knees to chest.',
        categoryId: functionalCat,
        muscleGroups: ['legs', 'core'],
        equipment: ['bodyweight'],
        difficulty: 'intermediate',
        instructions: '1. Jump vertically\n2. Bring knees to chest\n3. Land softly\n4. Immediately repeat',
        videoUrl: 'https://www.youtube.com/watch?v=8fNB4_flgVM',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-tuck-jumps.gif',
        caloriesPerMinute: 14,
        isCardio: true,
        tags: ['vertical-power', 'knee-drive', 'explosive']
      },
      {
        name: 'Lateral Bounds',
        description: 'Side-to-side jumping movement.',
        categoryId: functionalCat,
        muscleGroups: ['legs', 'glutes'],
        equipment: ['bodyweight'],
        difficulty: 'intermediate',
        instructions: '1. Jump laterally to one side\n2. Land on one foot\n3. Immediately bound to other side\n4. Focus on distance and control',
        videoUrl: 'https://www.youtube.com/watch?v=R8ZqvE3d0ZY',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-lateral-bounds.gif',
        caloriesPerMinute: 12,
        isCardio: true,
        tags: ['lateral-power', 'unilateral', 'agility']
      },

      // ===== FLEXIBILITY & MOBILITY =====
      {
        name: 'Cat-Cow Stretch',
        description: 'Spinal mobility movement.',
        categoryId: flexCat,
        muscleGroups: ['spine', 'core'],
        equipment: ['yoga-mat'],
        difficulty: 'beginner',
        instructions: '1. Start on hands and knees\n2. Arch back looking up (cow)\n3. Round back looking down (cat)\n4. Flow between positions',
        videoUrl: 'https://www.youtube.com/watch?v=K9bK0BwKFjs',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-cat-cow.gif',
        caloriesPerMinute: 2,
        isCardio: false,
        tags: ['mobility', 'spinal-health', 'yoga']
      },
      {
        name: 'Child\'s Pose',
        description: 'Restorative yoga pose.',
        categoryId: flexCat,
        muscleGroups: ['back', 'hips'],
        equipment: ['yoga-mat'],
        difficulty: 'beginner',
        instructions: '1. Kneel on mat\n2. Sit back on heels\n3. Fold forward with arms extended\n4. Rest forehead on ground',
        videoUrl: 'https://www.youtube.com/watch?v=SZdGTPE1bhU',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-childs-pose.gif',
        caloriesPerMinute: 1,
        isCardio: false,
        tags: ['restorative', 'relaxation', 'yoga']
      },
      {
        name: 'Hip Flexor Stretch',
        description: 'Stretch for hip flexors and psoas.',
        categoryId: flexCat,
        muscleGroups: ['hip-flexors'],
        equipment: ['bodyweight'],
        difficulty: 'beginner',
        instructions: '1. Lunge position with back knee down\n2. Push hips forward\n3. Feel stretch in front of back leg\n4. Hold and switch sides',
        videoUrl: 'https://www.youtube.com/watch?v=UGEpQ1BRx-4',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-hip-flexor-stretch.gif',
        caloriesPerMinute: 2,
        isCardio: false,
        tags: ['hip-mobility', 'psoas', 'posture']
      },
      {
        name: 'Thoracic Spine Rotation',
        description: 'Upper back mobility exercise.',
        categoryId: flexCat,
        muscleGroups: ['thoracic-spine'],
        equipment: ['bodyweight'],
        difficulty: 'beginner',
        instructions: '1. Start on hands and knees\n2. Place one hand behind head\n3. Rotate that elbow up and back\n4. Follow with eyes',
        videoUrl: 'https://www.youtube.com/watch?v=6FAX8OzKEOY',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-thoracic-rotation.gif',
        caloriesPerMinute: 2,
        isCardio: false,
        tags: ['thoracic-mobility', 'rotation', 'posture']
      },

      // ===== ADVANCED BODYWEIGHT SKILLS =====
      {
        name: 'Muscle-ups',
        description: 'Advanced pulling movement transitioning to dip.',
        categoryId: functionalCat,
        muscleGroups: ['lats', 'chest', 'triceps'],
        equipment: ['pull-up-bar'],
        difficulty: 'advanced',
        instructions: '1. Start hanging from bar\n2. Pull explosively to get chest over bar\n3. Transition to dip position\n4. Press to straight arms',
        videoUrl: 'https://www.youtube.com/watch?v=6jS1FHcckYg',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-muscle-ups.gif',
        caloriesPerMinute: 12,
        isCardio: false,
        tags: ['advanced', 'explosive', 'skill']
      },
      {
        name: 'Human Flag',
        description: 'Advanced core and lat strength exercise.',
        categoryId: functionalCat,
        muscleGroups: ['core', 'lats', 'shoulders'],
        equipment: ['vertical-pole'],
        difficulty: 'advanced',
        instructions: '1. Grip pole with both hands\n2. Lift body horizontal\n3. Hold flag position\n4. Extreme core strength required',
        videoUrl: 'https://www.youtube.com/watch?v=JEkKJhkKa2k',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-human-flag.gif',
        caloriesPerMinute: 8,
        isCardio: false,
        tags: ['advanced', 'isometric', 'skill']
      },
      {
        name: 'One-Arm Push-up',
        description: 'Advanced unilateral pushing exercise.',
        categoryId: functionalCat,
        muscleGroups: ['chest', 'triceps', 'core'],
        equipment: ['bodyweight'],
        difficulty: 'advanced',
        instructions: '1. Start in push-up position\n2. Place one arm behind back\n3. Lower with one arm\n4. Push back up',
        videoUrl: 'https://www.youtube.com/watch?v=5Ag-YrNEr4M',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-one-arm-pushup.gif',
        caloriesPerMinute: 8,
        isCardio: false,
        tags: ['advanced', 'unilateral', 'skill']
      },

      // ===== MARTIAL ARTS & COMBAT SPORTS =====
      {
        name: 'Heavy Bag Training',
        description: 'Striking training on heavy bag.',
        categoryId: cardioCat,
        muscleGroups: ['full-body'],
        equipment: ['heavy-bag', 'gloves'],
        difficulty: 'intermediate',
        instructions: '1. Wear proper gloves\n2. Practice punching combinations\n3. Use footwork and head movement\n4. Focus on technique',
        videoUrl: 'https://www.youtube.com/watch?v=w5LfK2DQGNE',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-heavy-bag.gif',
        caloriesPerMinute: 14,
        isCardio: true,
        tags: ['martial-arts', 'striking', 'cardio']
      },
      {
        name: 'Shadow Boxing',
        description: 'Boxing movements without opponent.',
        categoryId: cardioCat,
        muscleGroups: ['arms', 'shoulders', 'core'],
        equipment: ['bodyweight'],
        difficulty: 'beginner',
        instructions: '1. Assume boxing stance\n2. Throw punches at imaginary opponent\n3. Include footwork and head movement\n4. Focus on form and flow',
        videoUrl: 'https://www.youtube.com/watch?v=NdqTIHhiQVA',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-shadow-boxing.gif',
        caloriesPerMinute: 10,
        isCardio: true,
        tags: ['boxing', 'coordination', 'cardio']
      },

      // ===== SWIMMING MOVEMENTS =====
      {
        name: 'Swimming Freestyle',
        description: 'Front crawl swimming stroke.',
        categoryId: cardioCat,
        muscleGroups: ['full-body'],
        equipment: ['pool'],
        difficulty: 'intermediate',
        instructions: '1. Alternate arm strokes\n2. Flutter kick with legs\n3. Rotate body with strokes\n4. Breathe to the side',
        videoUrl: 'https://www.youtube.com/watch?v=EgvvtOPFZfU',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-freestyle.gif',
        caloriesPerMinute: 11,
        isCardio: true,
        tags: ['swimming', 'low-impact', 'full-body']
      },
      {
        name: 'Swimming Backstroke',
        description: 'Swimming on back stroke.',
        categoryId: cardioCat,
        muscleGroups: ['full-body'],
        equipment: ['pool'],
        difficulty: 'intermediate',
        instructions: '1. Float on back\n2. Alternate arm strokes backwards\n3. Flutter kick\n4. Keep hips up',
        videoUrl: 'https://www.youtube.com/watch?v=7fVPqy2LE50',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-backstroke.gif',
        caloriesPerMinute: 10,
        isCardio: true,
        tags: ['swimming', 'low-impact', 'back-focus']
      },

      // ===== BAND EXERCISES =====
      {
        name: 'Resistance Band Rows',
        description: 'Rowing exercise using resistance band.',
        categoryId: strengthCat,
        muscleGroups: ['back', 'rhomboids'],
        equipment: ['resistance-band'],
        difficulty: 'beginner',
        instructions: '1. Anchor band in front\n2. Pull handles to ribs\n3. Squeeze shoulder blades\n4. Control the return',
        videoUrl: 'https://www.youtube.com/watch?v=fq3jUg3kqlo',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-band-rows.gif',
        caloriesPerMinute: 5,
        isCardio: false,
        tags: ['resistance-band', 'portable', 'back']
      },
      {
        name: 'Band Pull-Aparts',
        description: 'Rear delt exercise with resistance band.',
        categoryId: strengthCat,
        muscleGroups: ['rear-delts', 'rhomboids'],
        equipment: ['resistance-band'],
        difficulty: 'beginner',
        instructions: '1. Hold band with arms extended\n2. Pull band apart to sides\n3. Squeeze shoulder blades\n4. Control the return',
        videoUrl: 'https://www.youtube.com/watch?v=8lDC4Ri9zAQ',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-band-pull-aparts.gif',
        caloriesPerMinute: 3,
        isCardio: false,
        tags: ['resistance-band', 'posture', 'rear-delts']
      },

      // ===== STABILITY BALL EXERCISES =====
      {
        name: 'Stability Ball Crunches',
        description: 'Abdominal crunches on stability ball.',
        categoryId: functionalCat,
        muscleGroups: ['core'],
        equipment: ['stability-ball'],
        difficulty: 'beginner',
        instructions: '1. Sit on ball with feet on floor\n2. Walk feet forward until lower back on ball\n3. Crunch up engaging abs\n4. Lower with control',
        videoUrl: 'https://www.youtube.com/watch?v=9fKJ5TebdJA',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-ball-crunches.gif',
        caloriesPerMinute: 4,
        isCardio: false,
        tags: ['stability-ball', 'core', 'range-of-motion']
      },
      {
        name: 'Wall Sit',
        description: 'Isometric leg exercise against wall.',
        categoryId: functionalCat,
        muscleGroups: ['quadriceps', 'glutes'],
        equipment: ['wall'],
        difficulty: 'beginner',
        instructions: '1. Lean back against wall\n2. Slide down to squat position\n3. Hold position with thighs parallel\n4. Keep core engaged',
        videoUrl: 'https://www.youtube.com/watch?v=y-wV4Venusw',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-wall-sit.gif',
        caloriesPerMinute: 5,
        isCardio: false,
        tags: ['isometric', 'endurance', 'bodyweight']
      },

      // ===== MASSIVE CARDIO SECTION =====
      {
        name: 'Running',
        description: 'Classic cardiovascular exercise.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'cardiovascular'],
        equipment: ['bodyweight'],
        difficulty: 'beginner',
        instructions: '1. Start with light jog\n2. Maintain steady pace\n3. Land midfoot\n4. Keep arms relaxed',
        videoUrl: 'https://www.youtube.com/watch?v=YlmkVOdqRz0',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-running.gif',
        caloriesPerMinute: 12,
        isCardio: true,
        tags: ['cardio', 'outdoor', 'endurance']
      },
      {
        name: 'Jump Rope',
        description: 'High-intensity cardio with rope.',
        categoryId: cardioCat,
        muscleGroups: ['calves', 'cardiovascular'],
        equipment: ['jump-rope'],
        difficulty: 'intermediate',
        instructions: '1. Hold rope handles\n2. Jump with both feet\n3. Turn rope with wrists\n4. Stay on balls of feet',
        videoUrl: 'https://www.youtube.com/watch?v=1BZM2Vre5oc',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-jump-rope.gif',
        caloriesPerMinute: 15,
        isCardio: true,
        tags: ['cardio', 'portable', 'coordination']
      },
      {
        name: 'Cycling',
        description: 'Low-impact cardio exercise.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'cardiovascular'],
        equipment: ['bike'],
        difficulty: 'beginner',
        instructions: '1. Maintain steady cadence\n2. Keep slight bend in knees\n3. Engage core\n4. Vary intensity',
        videoUrl: 'https://www.youtube.com/watch?v=TZWpCG23bF8',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-cycling.gif',
        caloriesPerMinute: 10,
        isCardio: true,
        tags: ['cardio', 'low-impact', 'outdoor']
      },
      {
        name: 'HIIT Sprints',
        description: 'High-intensity interval training.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'cardiovascular'],
        equipment: ['bodyweight'],
        difficulty: 'advanced',
        instructions: '1. Sprint for 30 seconds\n2. Rest for 30 seconds\n3. Repeat 8-10 rounds\n4. All-out effort during sprints',
        videoUrl: 'https://www.youtube.com/watch?v=8C4ayBHTES0',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-hiit-sprints.gif',
        caloriesPerMinute: 18,
        isCardio: true,
        tags: ['hiit', 'fat-burning', 'time-efficient']
      },
      {
        name: 'Stair Climbing',
        description: 'Climb stairs for cardio workout.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'glutes', 'cardiovascular'],
        equipment: ['stairs'],
        difficulty: 'intermediate',
        instructions: '1. Step up with full foot\n2. Push through heel\n3. Use handrail for balance only\n4. Maintain steady rhythm',
        videoUrl: 'https://www.youtube.com/watch?v=M2rwvNhTOu0',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-stair-climbing.gif',
        caloriesPerMinute: 14,
        isCardio: true,
        tags: ['cardio', 'functional', 'leg-strength']
      },
      {
        name: 'Rowing Machine',
        description: 'Full-body cardio on rowing machine.',
        categoryId: cardioCat,
        muscleGroups: ['back', 'legs', 'cardiovascular'],
        equipment: ['rowing-machine'],
        difficulty: 'intermediate',
        instructions: '1. Drive with legs first\n2. Lean back slightly\n3. Pull handle to ribs\n4. Reverse the sequence',
        videoUrl: 'https://www.youtube.com/watch?v=zQ82RYZEJ3k',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-rowing-machine.gif',
        caloriesPerMinute: 12,
        isCardio: true,
        tags: ['cardio', 'full-body', 'low-impact']
      },
      {
        name: 'Elliptical Training',
        description: 'Low-impact cardio machine workout.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'arms', 'cardiovascular'],
        equipment: ['elliptical'],
        difficulty: 'beginner',
        instructions: '1. Step onto pedals\n2. Hold moving handles\n3. Maintain upright posture\n4. Vary resistance and incline',
        videoUrl: 'https://www.youtube.com/watch?v=TxAObBbhRwA',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-elliptical.gif',
        caloriesPerMinute: 9,
        isCardio: true,
        tags: ['cardio', 'low-impact', 'machine']
      },
      {
        name: 'Battle Ropes',
        description: 'High-intensity rope training.',
        categoryId: cardioCat,
        muscleGroups: ['arms', 'core', 'cardiovascular'],
        equipment: ['battle-ropes'],
        difficulty: 'intermediate',
        instructions: '1. Hold rope ends\n2. Create waves with arms\n3. Maintain athletic stance\n4. Keep core engaged',
        videoUrl: 'https://www.youtube.com/watch?v=Rj0HFgAoUXY',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-battle-ropes.gif',
        caloriesPerMinute: 16,
        isCardio: true,
        tags: ['hiit', 'functional', 'upper-body']
      },
      {
        name: 'Dancing',
        description: 'Fun cardio through dance movements.',
        categoryId: cardioCat,
        muscleGroups: ['full-body', 'cardiovascular'],
        equipment: ['bodyweight'],
        difficulty: 'beginner',
        instructions: '1. Follow music rhythm\n2. Move entire body\n3. Have fun with movements\n4. Stay hydrated',
        videoUrl: 'https://www.youtube.com/watch?v=h2ZALyEqiJk',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-dancing.gif',
        caloriesPerMinute: 8,
        isCardio: true,
        tags: ['cardio', 'fun', 'coordination']
      },
      {
        name: 'Kickboxing',
        description: 'Martial arts cardio workout.',
        categoryId: cardioCat,
        muscleGroups: ['full-body', 'cardiovascular'],
        equipment: ['bodyweight'],
        difficulty: 'intermediate',
        instructions: '1. Throw punches and kicks\n2. Keep guard up\n3. Stay light on feet\n4. Combine movements',
        videoUrl: 'https://www.youtube.com/watch?v=_oyqTFBGx6E',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-kickboxing.gif',
        caloriesPerMinute: 14,
        isCardio: true,
        tags: ['martial-arts', 'full-body', 'coordination']
      },

      // ===== MORE CHEST EXERCISES =====
      {
        name: 'Cable Flyes',
        description: 'Chest isolation using cable machine.',
        categoryId: strengthCat,
        muscleGroups: ['chest'],
        equipment: ['cable-machine'],
        difficulty: 'intermediate',
        instructions: '1. Set cables at chest height\n2. Step forward with slight lean\n3. Bring handles together\n4. Squeeze chest muscles',
        videoUrl: 'https://www.youtube.com/watch?v=QENKPHhQVi4',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-cable-flyes.gif',
        caloriesPerMinute: 6,
        isCardio: false,
        tags: ['isolation', 'chest', 'cables']
      },
      {
        name: 'Chest Dips',
        description: 'Bodyweight exercise targeting lower chest.',
        categoryId: functionalCat,
        muscleGroups: ['chest', 'triceps'],
        equipment: ['dip-bars'],
        difficulty: 'intermediate',
        instructions: '1. Lean forward slightly\n2. Lower until stretch in chest\n3. Push up powerfully\n4. Keep elbows flared',
        videoUrl: 'https://www.youtube.com/watch?v=0326dy_-CzM',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-chest-dips.gif',
        caloriesPerMinute: 8,
        isCardio: false,
        tags: ['bodyweight', 'lower-chest', 'compound']
      },
      {
        name: 'Landmine Press',
        description: 'Single-arm chest press with barbell.',
        categoryId: functionalCat,
        muscleGroups: ['chest', 'shoulders', 'core'],
        equipment: ['barbell', 'landmine'],
        difficulty: 'intermediate',
        instructions: '1. Hold end of barbell\n2. Press up and away\n3. Keep core tight\n4. Alternate arms',
        videoUrl: 'https://www.youtube.com/watch?v=kHlJjkr9Xfw',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-landmine-press.gif',
        caloriesPerMinute: 7,
        isCardio: false,
        tags: ['unilateral', 'functional', 'anti-rotation']
      },

      // ===== MORE BACK EXERCISES =====
      {
        name: 'Lat Pulldowns',
        description: 'Machine exercise targeting lats.',
        categoryId: strengthCat,
        muscleGroups: ['back', 'biceps'],
        equipment: ['lat-pulldown-machine'],
        difficulty: 'beginner',
        instructions: '1. Grab bar wider than shoulders\n2. Lean back slightly\n3. Pull bar to upper chest\n4. Squeeze shoulder blades',
        videoUrl: 'https://www.youtube.com/watch?v=CAwf7n6Luuc',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-lat-pulldowns.gif',
        caloriesPerMinute: 6,
        isCardio: false,
        tags: ['machine', 'width', 'beginner-friendly']
      },
      {
        name: 'Face Pulls',
        description: 'Rear delt and upper back exercise.',
        categoryId: strengthCat,
        muscleGroups: ['rear-delts', 'rhomboids', 'middle-traps'],
        equipment: ['cable-machine'],
        difficulty: 'beginner',
        instructions: '1. Set cable at face height\n2. Pull rope to face\n3. Separate rope ends\n4. Focus on rear delts',
        videoUrl: 'https://www.youtube.com/watch?v=rep-qVOkqgk',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-face-pulls.gif',
        caloriesPerMinute: 4,
        isCardio: false,
        tags: ['posture', 'rear-delts', 'corrective']
      },
      {
        name: 'T-Bar Rows',
        description: 'Thick grip rowing exercise.',
        categoryId: strengthCat,
        muscleGroups: ['back', 'rhomboids', 'biceps'],
        equipment: ['t-bar', 'plates'],
        difficulty: 'intermediate',
        instructions: '1. Straddle T-bar\n2. Hinge at hips\n3. Pull weight to chest\n4. Squeeze shoulder blades',
        videoUrl: 'https://www.youtube.com/watch?v=j3Igk5nyZE4',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-t-bar-rows.gif',
        caloriesPerMinute: 7,
        isCardio: false,
        tags: ['thickness', 'compound', 'mass-builder']
      },

      // ===== MORE LEG EXERCISES =====
      {
        name: 'Bulgarian Split Squats',
        description: 'Single-leg squat with rear foot elevated.',
        categoryId: functionalCat,
        muscleGroups: ['quadriceps', 'glutes'],
        equipment: ['bench', 'bodyweight'],
        difficulty: 'intermediate',
        instructions: '1. Place rear foot on bench\n2. Lower front leg to 90 degrees\n3. Push through front heel\n4. Keep torso upright',
        videoUrl: 'https://www.youtube.com/watch?v=2C-uNgKwPLE',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-bulgarian-split-squats.gif',
        caloriesPerMinute: 8,
        isCardio: false,
        tags: ['unilateral', 'balance', 'glutes']
      },
      {
        name: 'Romanian Deadlifts',
        description: 'Hip hinge movement focusing on hamstrings.',
        categoryId: strengthCat,
        muscleGroups: ['hamstrings', 'glutes', 'erector-spinae'],
        equipment: ['barbell'],
        difficulty: 'intermediate',
        instructions: '1. Start with bar at hips\n2. Push hips back\n3. Lower bar to mid-shin\n4. Drive hips forward',
        videoUrl: 'https://www.youtube.com/watch?v=jEy_czb3RKA',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-romanian-deadlifts.gif',
        caloriesPerMinute: 8,
        isCardio: false,
        tags: ['hip-hinge', 'hamstrings', 'posterior-chain']
      },
      {
        name: 'Walking Lunges',
        description: 'Dynamic single-leg strengthening exercise.',
        categoryId: functionalCat,
        muscleGroups: ['quadriceps', 'glutes', 'calves'],
        equipment: ['bodyweight'],
        difficulty: 'beginner',
        instructions: '1. Step forward into lunge\n2. Lower back knee to ground\n3. Step forward with back leg\n4. Continue alternating',
        videoUrl: 'https://www.youtube.com/watch?v=L8fvypPrzzs',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-walking-lunges.gif',
        caloriesPerMinute: 7,
        isCardio: false,
        tags: ['dynamic', 'functional', 'balance']
      },
      {
        name: 'Leg Press',
        description: 'Machine-based leg strengthening exercise.',
        categoryId: strengthCat,
        muscleGroups: ['quadriceps', 'glutes'],
        equipment: ['leg-press-machine'],
        difficulty: 'beginner',
        instructions: '1. Sit in machine\n2. Place feet shoulder-width apart\n3. Lower weight to 90 degrees\n4. Press through heels',
        videoUrl: 'https://www.youtube.com/watch?v=IZxyjW7MPJQ',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-leg-press.gif',
        caloriesPerMinute: 7,
        isCardio: false,
        tags: ['machine', 'safe', 'mass-builder']
      },
      {
        name: 'Calf Raises',
        description: 'Isolation exercise for calf muscles.',
        categoryId: strengthCat,
        muscleGroups: ['calves'],
        equipment: ['bodyweight'],
        difficulty: 'beginner',
        instructions: '1. Stand on balls of feet\n2. Rise up on toes\n3. Squeeze calf muscles\n4. Lower with control',
        videoUrl: 'https://www.youtube.com/watch?v=gwLzBJYoWlI',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-calf-raises.gif',
        caloriesPerMinute: 4,
        isCardio: false,
        tags: ['isolation', 'calves', 'endurance']
      },

      // ===== MORE SHOULDER EXERCISES =====
      {
        name: 'Lateral Raises',
        description: 'Isolation exercise for side delts.',
        categoryId: strengthCat,
        muscleGroups: ['side-delts'],
        equipment: ['dumbbells'],
        difficulty: 'beginner',
        instructions: '1. Hold dumbbells at sides\n2. Raise arms to shoulder height\n3. Keep slight bend in elbows\n4. Lower with control',
        videoUrl: 'https://www.youtube.com/watch?v=3VcKaXpzqRo',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-lateral-raises.gif',
        caloriesPerMinute: 4,
        isCardio: false,
        tags: ['isolation', 'side-delts', 'shape']
      },
      {
        name: 'Front Raises',
        description: 'Isolation exercise for front delts.',
        categoryId: strengthCat,
        muscleGroups: ['front-delts'],
        equipment: ['dumbbells'],
        difficulty: 'beginner',
        instructions: '1. Hold dumbbells in front\n2. Raise one arm forward\n3. Lift to shoulder height\n4. Lower with control',
        videoUrl: 'https://www.youtube.com/watch?v=qEwKCR5JCog',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-front-raises.gif',
        caloriesPerMinute: 4,
        isCardio: false,
        tags: ['isolation', 'front-delts', 'definition']
      },
      {
        name: 'Arnold Press',
        description: 'Rotating shoulder press named after Arnold.',
        categoryId: strengthCat,
        muscleGroups: ['shoulders'],
        equipment: ['dumbbells'],
        difficulty: 'intermediate',
        instructions: '1. Start with palms facing you\n2. Press up while rotating\n3. End with palms forward\n4. Reverse the movement',
        videoUrl: 'https://www.youtube.com/watch?v=6Z15_WdXmVw',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-arnold-press.gif',
        caloriesPerMinute: 6,
        isCardio: false,
        tags: ['rotation', 'full-delt', 'classic']
      },

      // ===== MORE ARM EXERCISES =====
      {
        name: 'Bicep Curls',
        description: 'Classic bicep isolation exercise.',
        categoryId: strengthCat,
        muscleGroups: ['biceps'],
        equipment: ['dumbbells'],
        difficulty: 'beginner',
        instructions: '1. Hold dumbbells at sides\n2. Curl weights up\n3. Squeeze biceps at top\n4. Lower with control',
        videoUrl: 'https://www.youtube.com/watch?v=ykJmrZ5v0Oo',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-bicep-curls.gif',
        caloriesPerMinute: 4,
        isCardio: false,
        tags: ['isolation', 'biceps', 'classic']
      },
      {
        name: 'Tricep Extensions',
        description: 'Isolation exercise for triceps.',
        categoryId: strengthCat,
        muscleGroups: ['triceps'],
        equipment: ['dumbbells'],
        difficulty: 'beginner',
        instructions: '1. Hold weight overhead\n2. Lower behind head\n3. Keep elbows stable\n4. Extend back up',
        videoUrl: 'https://www.youtube.com/watch?v=_gsUck-7M74',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-tricep-extensions.gif',
        caloriesPerMinute: 4,
        isCardio: false,
        tags: ['isolation', 'triceps', 'overhead']
      },
      {
        name: 'Hammer Curls',
        description: 'Bicep exercise with neutral grip.',
        categoryId: strengthCat,
        muscleGroups: ['biceps', 'brachialis'],
        equipment: ['dumbbells'],
        difficulty: 'beginner',
        instructions: '1. Hold dumbbells with neutral grip\n2. Curl up keeping palms facing\n3. Squeeze at top\n4. Lower with control',
        videoUrl: 'https://www.youtube.com/watch?v=zC3nLlEvin4',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-hammer-curls.gif',
        caloriesPerMinute: 4,
        isCardio: false,
        tags: ['neutral-grip', 'brachialis', 'arm-thickness']
      },

      // ===== MORE CORE EXERCISES =====
      {
        name: 'Dead Bug',
        description: 'Core stability exercise on back.',
        categoryId: functionalCat,
        muscleGroups: ['core', 'hip-flexors'],
        equipment: ['bodyweight'],
        difficulty: 'beginner',
        instructions: '1. Lie on back with arms up\n2. Bend knees to 90 degrees\n3. Lower opposite arm and leg\n4. Return to start',
        videoUrl: 'https://www.youtube.com/watch?v=g_BYB0R-4Ws',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-dead-bug.gif',
        caloriesPerMinute: 3,
        isCardio: false,
        tags: ['stability', 'coordination', 'therapeutic']
      },
      {
        name: 'Bird Dog',
        description: 'Core stability exercise on hands and knees.',
        categoryId: functionalCat,
        muscleGroups: ['core', 'glutes', 'shoulders'],
        equipment: ['bodyweight'],
        difficulty: 'beginner',
        instructions: '1. Start on hands and knees\n2. Extend opposite arm and leg\n3. Hold position\n4. Return and switch sides',
        videoUrl: 'https://www.youtube.com/watch?v=wiFNA3sqjCA',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-bird-dog.gif',
        caloriesPerMinute: 3,
        isCardio: false,
        tags: ['stability', 'balance', 'rehabilitation']
      },
      {
        name: 'Ab Wheel Rollouts',
        description: 'Advanced core exercise using ab wheel.',
        categoryId: strengthCat,
        muscleGroups: ['core', 'shoulders'],
        equipment: ['ab-wheel'],
        difficulty: 'advanced',
        instructions: '1. Kneel with ab wheel\n2. Roll forward slowly\n3. Go as far as possible\n4. Roll back to start',
        videoUrl: 'https://www.youtube.com/watch?v=UAxVgtNWkMw',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-ab-wheel.gif',
        caloriesPerMinute: 8,
        isCardio: false,
        tags: ['advanced', 'core-strength', 'equipment']
      },

      // OLYMPIC LIFTS
      {
        name: 'Clean and Jerk',
        description: 'Olympic lift combining clean and overhead jerk.',
        categoryId: olympicCat,
        muscleGroups: ['full-body'],
        equipment: ['barbell', 'bumper-plates'],
        difficulty: 'advanced',
        instructions: '1. Clean bar to shoulders in one motion\n2. Front squat to stand\n3. Dip and drive bar overhead\n4. Split or squat under bar\n5. Stand to complete lift',
        videoUrl: 'https://www.youtube.com/watch?v=PjY1rH4_MOA',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-clean-jerk.gif',
        caloriesPerMinute: 15,
        isCardio: false,
        tags: ['olympic', 'power', 'explosive', 'full-body']
      },
      {
        name: 'Snatch',
        description: 'Olympic lift from floor to overhead in one motion.',
        categoryId: olympicCat,
        muscleGroups: ['full-body'],
        equipment: ['barbell', 'bumper-plates'],
        difficulty: 'advanced',
        instructions: '1. Wide grip on bar\n2. Pull bar explosively\n3. Drop under bar in squat\n4. Catch bar overhead\n5. Stand to complete',
        videoUrl: 'https://www.youtube.com/watch?v=9xQp2sldyts',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/exercise-snatch.gif',
        caloriesPerMinute: 16,
        isCardio: false,
        tags: ['olympic', 'power', 'explosive', 'technical']
      },

      // ===== MASSIVE FLEXIBILITY & MOBILITY EXERCISES =====
      {
        name: 'Downward Dog',
        description: 'Yoga pose stretching hamstrings, calves, and shoulders.',
        categoryId: flexCat,
        muscleGroups: ['hamstrings', 'calves', 'shoulders'],
        equipment: ['yoga-mat'],
        difficulty: 'beginner',
        instructions: '1. Start on hands and knees\n2. Tuck toes under\n3. Lift hips up and back\n4. Straighten legs\n5. Hold and breathe',
        videoUrl: 'https://www.youtube.com/watch?v=G7jVjhcYP7k',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/downward-dog.jpg',
        caloriesPerMinute: 3,
        isCardio: false,
        tags: ['yoga', 'flexibility', 'full-body-stretch']
      },
      {
        name: 'Pigeon Pose',
        description: 'Deep hip opener and glute stretch.',
        categoryId: flexCat,
        muscleGroups: ['hips', 'glutes', 'hip-flexors'],
        equipment: ['yoga-mat'],
        difficulty: 'intermediate',
        instructions: '1. Start in downward dog\n2. Bring right knee forward\n3. Extend left leg back\n4. Lower hips to ground\n5. Hold and switch sides',
        videoUrl: 'https://www.youtube.com/watch?v=0_zPqA65Nok',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/pigeon-pose.jpg',
        caloriesPerMinute: 2,
        isCardio: false,
        tags: ['yoga', 'hip-opener', 'deep-stretch']
      },
      {
        name: 'Forward Fold',
        description: 'Standing forward bend for hamstring flexibility.',
        categoryId: flexCat,
        muscleGroups: ['hamstrings', 'calves', 'spine'],
        equipment: ['bodyweight'],
        difficulty: 'beginner',
        instructions: '1. Stand with feet hip-width apart\n2. Hinge forward at hips\n3. Let arms hang down\n4. Keep knees slightly bent\n5. Hold and breathe',
        videoUrl: 'https://www.youtube.com/watch?v=4BOTvaRaDjI',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/forward-fold.jpg',
        caloriesPerMinute: 2,
        isCardio: false,
        tags: ['yoga', 'hamstrings', 'inversion']
      },
      {
        name: 'Warrior I',
        description: 'Standing yoga pose for hip flexors and legs.',
        categoryId: flexCat,
        muscleGroups: ['hip-flexors', 'quadriceps', 'calves'],
        equipment: ['yoga-mat'],
        difficulty: 'beginner',
        instructions: '1. Step left foot back 3-4 feet\n2. Turn left foot out 45 degrees\n3. Bend right knee over ankle\n4. Raise arms overhead\n5. Hold and switch sides',
        videoUrl: 'https://www.youtube.com/watch?v=F3m1MwKbqmU',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/warrior-one.jpg',
        caloriesPerMinute: 3,
        isCardio: false,
        tags: ['yoga', 'strength-flexibility', 'balance']
      },
      {
        name: 'Child\'s Pose',
        description: 'Restorative yoga pose for back and shoulders.',
        categoryId: flexCat,
        muscleGroups: ['back', 'shoulders', 'hips'],
        equipment: ['yoga-mat'],
        difficulty: 'beginner',
        instructions: '1. Kneel on mat\n2. Sit back on heels\n3. Fold forward extending arms\n4. Rest forehead on mat\n5. Breathe deeply',
        videoUrl: 'https://www.youtube.com/watch?v=Vkn4PzBBFYI',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/childs-pose.jpg',
        caloriesPerMinute: 1,
        isCardio: false,
        tags: ['yoga', 'restorative', 'relaxation']
      },
      {
        name: 'Cobra Pose',
        description: 'Backbend for spine and chest opening.',
        categoryId: flexCat,
        muscleGroups: ['spine', 'chest', 'hip-flexors'],
        equipment: ['yoga-mat'],
        difficulty: 'beginner',
        instructions: '1. Lie face down\n2. Place palms under shoulders\n3. Press into palms\n4. Lift chest off ground\n5. Keep hips down',
        videoUrl: 'https://www.youtube.com/watch?v=JDcdhTuycOI',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/cobra-pose.jpg',
        caloriesPerMinute: 2,
        isCardio: false,
        tags: ['yoga', 'backbend', 'chest-opener']
      },
      {
        name: 'Seated Spinal Twist',
        description: 'Seated twist for spinal mobility.',
        categoryId: flexCat,
        muscleGroups: ['spine', 'obliques', 'shoulders'],
        equipment: ['bodyweight'],
        difficulty: 'beginner',
        instructions: '1. Sit with legs extended\n2. Cross right foot over left leg\n3. Place right hand behind hip\n4. Twist right and look back\n5. Switch sides',
        videoUrl: 'https://www.youtube.com/watch?v=quBQuQywT5w',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/spinal-twist.jpg',
        caloriesPerMinute: 2,
        isCardio: false,
        tags: ['mobility', 'spinal-health', 'seated']
      },
      {
        name: 'Hip Circles',
        description: 'Dynamic hip mobility exercise.',
        categoryId: flexCat,
        muscleGroups: ['hips', 'hip-flexors', 'glutes'],
        equipment: ['bodyweight'],
        difficulty: 'beginner',
        instructions: '1. Stand with feet hip-width apart\n2. Place hands on hips\n3. Circle hips clockwise 10 times\n4. Circle counter-clockwise\n5. Keep core engaged',
        videoUrl: 'https://www.youtube.com/watch?v=YGZjuA2zxbE',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/hip-circles.jpg',
        caloriesPerMinute: 3,
        isCardio: false,
        tags: ['dynamic', 'warm-up', 'hip-mobility']
      },

      // ===== MASSIVE OLYMPIC LIFTING EXERCISES =====
      {
        name: 'Power Clean',
        description: 'Explosive clean to shoulders without catching in squat.',
        categoryId: olympicCat,
        muscleGroups: ['full-body', 'traps', 'shoulders'],
        equipment: ['barbell', 'bumper-plates'],
        difficulty: 'advanced',
        instructions: '1. Deadlift bar to knees\n2. Explosive hip extension\n3. Pull bar high and fast\n4. Catch at shoulders standing\n5. Lower with control',
        videoUrl: 'https://www.youtube.com/watch?v=KwYJTpQ_x5A',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/power-clean.jpg',
        caloriesPerMinute: 14,
        isCardio: false,
        tags: ['olympic', 'power', 'explosive', 'athletic']
      },
      {
        name: 'Hang Clean',
        description: 'Clean starting from hang position.',
        categoryId: olympicCat,
        muscleGroups: ['full-body', 'traps', 'shoulders'],
        equipment: ['barbell', 'bumper-plates'],
        difficulty: 'intermediate',
        instructions: '1. Start with bar at mid-thigh\n2. Slight knee bend\n3. Explosive hip extension\n4. Pull and catch at shoulders\n5. Stand to finish',
        videoUrl: 'https://www.youtube.com/watch?v=mPsxlNjv7Aw',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/hang-clean.jpg',
        caloriesPerMinute: 13,
        isCardio: false,
        tags: ['olympic', 'hang-position', 'power-development']
      },
      {
        name: 'Push Jerk',
        description: 'Overhead lift with foot split.',
        categoryId: olympicCat,
        muscleGroups: ['shoulders', 'triceps', 'legs'],
        equipment: ['barbell', 'bumper-plates'],
        difficulty: 'advanced',
        instructions: '1. Start with bar at shoulders\n2. Dip and drive explosively\n3. Split feet fore and aft\n4. Catch bar overhead\n5. Recover to standing',
        videoUrl: 'https://www.youtube.com/watch?v=zkU6Ok44_CI',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/push-jerk.jpg',
        caloriesPerMinute: 12,
        isCardio: false,
        tags: ['olympic', 'overhead', 'split', 'timing']
      },
      {
        name: 'Front Squat',
        description: 'Squat with bar in front rack position.',
        categoryId: olympicCat,
        muscleGroups: ['quadriceps', 'glutes', 'core'],
        equipment: ['barbell', 'plates'],
        difficulty: 'intermediate',
        instructions: '1. Rest bar on front of shoulders\n2. Keep elbows high\n3. Squat down keeping chest up\n4. Drive through heels to stand\n5. Maintain upright torso',
        videoUrl: 'https://www.youtube.com/watch?v=cWjTTNUv2H4',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/front-squat.jpg',
        caloriesPerMinute: 9,
        isCardio: false,
        tags: ['olympic', 'accessory', 'core-strength']
      },
      {
        name: 'Overhead Squat',
        description: 'Squat with weight held overhead.',
        categoryId: olympicCat,
        muscleGroups: ['full-body', 'shoulders', 'core'],
        equipment: ['barbell', 'plates'],
        difficulty: 'advanced',
        instructions: '1. Hold bar overhead with wide grip\n2. Keep arms locked out\n3. Squat down maintaining bar position\n4. Drive up keeping bar stable\n5. Requires mobility and stability',
        videoUrl: 'https://www.youtube.com/watch?v=pn8B-G_P8yk',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/overhead-squat.jpg',
        caloriesPerMinute: 10,
        isCardio: false,
        tags: ['olympic', 'mobility', 'stability', 'advanced']
      },

      // ===== MASSIVE POWERLIFTING EXERCISES =====
      {
        name: 'Back Squat',
        description: 'The king of lower body exercises.',
        categoryId: powerliftingCat,
        muscleGroups: ['quadriceps', 'glutes', 'hamstrings'],
        equipment: ['barbell', 'squat-rack'],
        difficulty: 'intermediate',
        instructions: '1. Bar on upper back\n2. Feet shoulder-width apart\n3. Descend until hips below knees\n4. Drive through heels\n5. Keep chest up throughout',
        videoUrl: 'https://www.youtube.com/watch?v=bEv6CCg2BC8',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/back-squat.jpg',
        caloriesPerMinute: 10,
        isCardio: false,
        tags: ['powerlifting', 'compound', 'mass-builder']
      },
      {
        name: 'Sumo Deadlift',
        description: 'Wide stance deadlift variation.',
        categoryId: powerliftingCat,
        muscleGroups: ['glutes', 'hamstrings', 'back'],
        equipment: ['barbell', 'plates'],
        difficulty: 'intermediate',
        instructions: '1. Wide stance, toes out\n2. Grip bar inside legs\n3. Keep chest up\n4. Drive through heels\n5. Emphasizes glutes and quads',
        videoUrl: 'https://www.youtube.com/watch?v=6uZJKDZ0jfs',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/sumo-deadlift.jpg',
        caloriesPerMinute: 11,
        isCardio: false,
        tags: ['powerlifting', 'sumo', 'glute-dominant']
      },
      {
        name: 'Pause Bench Press',
        description: 'Bench press with pause on chest.',
        categoryId: powerliftingCat,
        muscleGroups: ['chest', 'shoulders', 'triceps'],
        equipment: ['barbell', 'bench'],
        difficulty: 'intermediate',
        instructions: '1. Lower bar to chest\n2. Pause for 1-2 seconds\n3. Maintain tension\n4. Press explosively\n5. Builds competition strength',
        videoUrl: 'https://www.youtube.com/watch?v=d8oJWeL8lXE',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/pause-bench.jpg',
        caloriesPerMinute: 8,
        isCardio: false,
        tags: ['powerlifting', 'pause', 'competition-prep']
      },
      {
        name: 'Box Squat',
        description: 'Squat to a box for consistent depth.',
        categoryId: powerliftingCat,
        muscleGroups: ['quadriceps', 'glutes', 'hamstrings'],
        equipment: ['barbell', 'box', 'squat-rack'],
        difficulty: 'intermediate',
        instructions: '1. Squat back to box\n2. Sit briefly on box\n3. Stand explosively\n4. Develops posterior chain\n5. Teaches proper depth',
        videoUrl: 'https://www.youtube.com/watch?v=KFEM-s7JdS8',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/box-squat.jpg',
        caloriesPerMinute: 9,
        isCardio: false,
        tags: ['powerlifting', 'box', 'posterior-chain']
      },
      {
        name: 'Close Grip Bench Press',
        description: 'Narrow grip bench press for triceps.',
        categoryId: powerliftingCat,
        muscleGroups: ['triceps', 'chest', 'shoulders'],
        equipment: ['barbell', 'bench'],
        difficulty: 'intermediate',
        instructions: '1. Grip bar with hands 12-16 inches apart\n2. Keep elbows close to body\n3. Lower to chest\n4. Press focusing on triceps\n5. Builds lockout strength',
        videoUrl: 'https://www.youtube.com/watch?v=nEF0bv2FW94',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/close-grip-bench.jpg',
        caloriesPerMinute: 7,
        isCardio: false,
        tags: ['powerlifting', 'triceps', 'accessory']
      },
      {
        name: 'Rack Pull',
        description: 'Partial deadlift from elevated position.',
        categoryId: powerliftingCat,
        muscleGroups: ['back', 'traps', 'glutes'],
        equipment: ['barbell', 'plates', 'power-rack'],
        difficulty: 'intermediate',
        instructions: '1. Set bar at knee height\n2. Deadlift from elevated position\n3. Focus on lockout\n4. Allows heavier weight\n5. Builds top-end strength',
        videoUrl: 'https://www.youtube.com/watch?v=wjZ4t7M8kXs',
        // imageUrl removed - 'https://hips.hearstapps.com/hmg-prod/images/rack-pull.jpg',
        caloriesPerMinute: 10,
        isCardio: false,
        tags: ['powerlifting', 'partial-range', 'lockout']
      }
    ];

    // Insert exercises
    for (const exercise of exercises) {
      try {
        await storage.createExercise(exercise);
      } catch (error) {
        console.log('Exercise already exists:', exercise.name);
      }
    }

    console.log('Exercise database seeded successfully!');
  } catch (error) {
    console.error('Error seeding exercise database:', error);
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Seed massive expanded exercise database on startup
  await createExpandedExerciseDatabase();
  
  // Add comprehensive cardio expansion  
  await addComprehensiveCardioExercises();
  
  // Add missing categorized exercises
  await addMissingCategorizedExercises();
  
  // Session configuration
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: 7 * 24 * 60 * 60 * 1000, // 1 week
    tableName: "sessions",
  });

  app.use(session({
    secret: process.env.SESSION_SECRET || 'your-secret-key-change-this-in-production',
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false, // Set to true in production with HTTPS
      maxAge: 7 * 24 * 60 * 60 * 1000, // 1 week
    },
  }));

  // Using custom email/password authentication - no external dependencies

  // Custom Authentication Routes
  
  // Register new user
  app.post('/api/auth/register', async (req, res) => {
    try {
      const { email, password, firstName, lastName } = req.body;

      // Validation
      if (!email || !password || !firstName || !lastName) {
        return res.status(400).json({ 
          error: 'Missing required fields',
          message: 'Email, password, first name, and last name are required' 
        });
      }

      // Check if email already exists
      if (await emailExists(email)) {
        return res.status(409).json({ 
          error: 'Email already exists',
          message: 'An account with this email already exists' 
        });
      }

      // Create user
      const user = await createUser(email, password, firstName, lastName);
      
      res.status(201).json({ 
        message: 'Account created successfully',
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
        }
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ 
        error: 'Registration failed',
        message: 'An error occurred while creating your account' 
      });
    }
  });

  // Sign in user
  app.post('/api/auth/signin', async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ 
          error: 'Missing credentials',
          message: 'Email and password are required' 
        });
      }

      // Authenticate user
      const user = await authenticateUser(email, password);
      if (!user) {
        return res.status(401).json({ 
          error: 'Invalid credentials',
          message: 'Invalid email or password' 
        });
      }

      // Create session
      req.session.userId = user.id;

      res.json({ 
        message: 'Sign in successful',
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          profileImageUrl: user.profileImageUrl,
        }
      });
    } catch (error) {
      console.error('Sign in error:', error);
      res.status(500).json({ 
        error: 'Sign in failed',
        message: 'An error occurred while signing you in' 
      });
    }
  });

  // Sign out user
  app.post('/api/auth/signout', (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        console.error('Sign out error:', err);
        return res.status(500).json({ 
          error: 'Sign out failed',
          message: 'An error occurred while signing you out' 
        });
      }

      res.clearCookie('connect.sid');
      res.json({ message: 'Signed out successfully' });
    });
  });

  // Custom auth middleware for session-based authentication
  const attachUser = async (req: any, res: any, next: any) => {
    if (req.session?.userId) {
      try {
        const user = await getUserById(req.session.userId);
        if (user) {
          req.user = user;
          return next();
        }
      } catch (error) {
        console.error('Auth middleware error:', error);
      }
    }
    return res.status(401).json({ message: 'Unauthorized' });
  };

  // Get current user
  app.get('/api/auth/user', attachUser, async (req, res) => {
    try {
      const user = req.user;
      res.json({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        profileImageUrl: user.profileImageUrl,
      });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ 
        error: 'Failed to fetch user',
        message: "Unable to retrieve user information" 
      });
    }
  });

  // Dashboard data route
  app.get('/api/dashboard', attachUser, async (req, res) => {
    try {
      const userId = req.user.id;
      const today = format(new Date(), 'yyyy-MM-dd');
      
      // Fetch all dashboard data
      const [tasks, meetings, reminders, prayerTimes] = await Promise.all([
        storage.getTasksForDate(userId, today),
        storage.getMeetingsForDate(userId, today),
        storage.getRemindersForDate(userId, today),
        storage.getPrayerTimesForDate(userId, today),
      ]);

      // Get or calculate prayer times for today
      let todaysPrayerTimes = prayerTimes;
      if (!todaysPrayerTimes) {
        const calculatedTimes = await prayerTimesService.getPrayerTimes(today);
        todaysPrayerTimes = await storage.upsertPrayerTimes({
          userId,
          date: today,
          location: null,
          ...calculatedTimes,
        });
      }

      // Generate AI summary
      const user = await storage.getUser(userId);
      const aiSummary = await openAIService.generateDailySummary({
        meetings,
        tasks,
        reminders,
        userName: user?.firstName || req.user!.firstName || 'there',
      });

      res.json({
        tasks,
        meetings,
        reminders,
        prayerTimes: todaysPrayerTimes,
        aiSummary,
        date: today,
      });
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      res.status(500).json({ message: "Failed to fetch dashboard data" });
    }
  });

  // Task routes
  app.get('/api/tasks', attachUser, async (req, res) => {
    try {
      const userId = req.user.id;
      const tasks = await storage.getTasks(userId);
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });

  app.post('/api/tasks', attachUser, async (req, res) => {
    try {
      const userId = req.user.id;
      // Convert date strings to Date objects before validation
      const processedData = { ...req.body, userId };
      if (processedData.dueDate && typeof processedData.dueDate === 'string') {
        processedData.dueDate = new Date(processedData.dueDate);
      }
      const taskData = insertTaskSchema.parse(processedData);
      const task = await storage.createTask(taskData);
      
      // Create notification for new task
      await notificationService.createNotification({
        type: 'task',
        title: 'New Task Created',
        description: `Task "${taskData.title}" has been added to your list.`,
        userId,
        priority: taskData.priority === 'high' ? 'high' : 'medium',
        actionUrl: '/tasks',
        actionText: 'View Tasks',
        relatedEntityId: task.id,
        relatedEntityType: 'task',
        source: 'system'
      });
      
      res.json(task);
    } catch (error) {
      console.error("Error creating task:", error);
      res.status(400).json({ message: "Failed to create task" });
    }
  });

  // Smart task prioritization
  app.post('/api/tasks/smart-prioritize', attachUser, async (req, res) => {
    try {
      const userId = req.user.id;
      const tasks = await storage.getTasks(userId);
      
      // AI-powered prioritization logic
      const prioritizedTasks = tasks.map(task => {
        let priorityScore = 0;
        
        // Due date urgency
        if (task.dueDate) {
          const daysUntilDue = Math.ceil((new Date(task.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
          if (daysUntilDue <= 1) priorityScore += 50;
          else if (daysUntilDue <= 3) priorityScore += 30;
          else if (daysUntilDue <= 7) priorityScore += 15;
        }
        
        // Current priority weight
        if (task.priority === 'high') priorityScore += 30;
        else if (task.priority === 'medium') priorityScore += 15;
        
        // Task age (older tasks get higher priority)
        const daysSinceCreated = Math.ceil((Date.now() - new Date(task.createdAt).getTime()) / (1000 * 60 * 60 * 24));
        priorityScore += Math.min(daysSinceCreated, 10);
        
        // Estimated duration (shorter tasks get slight boost)
        if (task.estimatedDuration && task.estimatedDuration <= 30) priorityScore += 5;
        
        return { ...task, priorityScore };
      });
      
      // Update tasks with new priorities
      const updates = prioritizedTasks
        .sort((a, b) => b.priorityScore - a.priorityScore)
        .map((task, index) => ({
          id: task.id,
          priority: index < Math.ceil(tasks.length * 0.3) ? 'high' : 
                   index < Math.ceil(tasks.length * 0.7) ? 'medium' : 'low',
          sortOrder: index
        }));
      
      // Apply updates
      await Promise.all(updates.map(update => 
        storage.updateTask(update.id, { priority: update.priority, sortOrder: update.sortOrder })
      ));
      
      res.json({ 
        message: 'Tasks re-prioritized using AI',
        updatedCount: updates.length,
        recommendations: prioritizedTasks.slice(0, 5).map(t => ({
          title: t.title,
          reason: `Priority score: ${t.priorityScore}`,
          newPriority: updates.find(u => u.id === t.id)?.priority
        }))
      });
    } catch (error) {
      console.error("Error in smart prioritization:", error);
      res.status(500).json({ message: "Failed to prioritize tasks" });
    }
  });

  // Smart task scheduling
  app.post('/api/tasks/smart-schedule', attachUser, async (req, res) => {
    try {
      const userId = req.user.id;
      const tasks = await storage.getTasks(userId).then(tasks => 
        tasks.filter(t => t.status !== 'completed' && !t.dueDate)
      );
      
      if (tasks.length === 0) {
        return res.json({ message: 'No tasks to schedule', updatedCount: 0 });
      }
      
      // Smart scheduling logic
      const today = new Date();
      const updates = tasks.map((task, index) => {
        let daysToAdd = 1; // Default: tomorrow
        
        // Priority-based scheduling
        if (task.priority === 'high') daysToAdd = 1;
        else if (task.priority === 'medium') daysToAdd = 3;
        else daysToAdd = 7;
        
        // Workload distribution
        const baseDate = new Date(today);
        baseDate.setDate(today.getDate() + daysToAdd + Math.floor(index / 3));
        
        // Skip weekends for work tasks
        if (task.category === 'work' && (baseDate.getDay() === 0 || baseDate.getDay() === 6)) {
          baseDate.setDate(baseDate.getDate() + (baseDate.getDay() === 0 ? 1 : 2));
        }
        
        return {
          id: task.id,
          dueDate: baseDate
        };
      });
      
      // Apply updates
      await Promise.all(updates.map(update => 
        storage.updateTask(update.id, { dueDate: update.dueDate })
      ));
      
      res.json({ 
        message: 'Smart scheduling applied',
        updatedCount: updates.length,
        nextActions: tasks.slice(0, 3).map(t => t.title)
      });
    } catch (error) {
      console.error("Error in smart scheduling:", error);
      res.status(500).json({ message: "Failed to schedule tasks" });
    }
  });

  // Get smart task recommendations
  app.get('/api/tasks/recommendations', attachUser, async (req, res) => {
    try {
      const userId = req.user.id;
      const tasks = await storage.getTasks(userId);
      
      const recommendations = [];
      
      // Only provide recommendations if there are tasks
      if (tasks.length === 0) {
        return res.json({ recommendations: [] });
      }
      
      // Based on time of day
      const hour = new Date().getHours();
      if (hour >= 9 && hour <= 11) {
        const highPriorityTasks = tasks.filter(t => t.priority === 'high' && t.status === 'pending');
        if (highPriorityTasks.length > 0) {
          recommendations.push({
            type: 'optimal_time',
            title: 'Peak productivity time',
            description: 'Focus on high-priority tasks during your morning energy boost',
            tasks: highPriorityTasks.slice(0, 3).map(t => ({ id: t.id, title: t.title })),
            icon: 'sun'
          });
        }
      }
      
      // Quick wins
      const quickTasks = tasks.filter(t => 
        t.status === 'pending' && 
        t.estimatedDuration && 
        t.estimatedDuration <= 15
      );
      if (quickTasks.length > 0) {
        recommendations.push({
          type: 'quick_wins',
          title: 'Quick wins available',
          description: 'Knock out these short tasks to build momentum',
          tasks: quickTasks.slice(0, 3).map(t => ({ 
            id: t.id, 
            title: t.title, 
            duration: t.estimatedDuration 
          })),
          icon: 'zap'
        });
      }
      
      // Overdue tasks
      const overdueTasks = tasks.filter(t => 
        t.dueDate && 
        new Date(t.dueDate) < new Date() && 
        t.status !== 'completed'
      );
      if (overdueTasks.length > 0) {
        recommendations.push({
          type: 'urgent',
          title: 'Overdue items need attention',
          description: 'These tasks are past their deadlines',
          tasks: overdueTasks.slice(0, 3).map(t => ({ 
            id: t.id, 
            title: t.title, 
            dueDate: t.dueDate 
          })),
          icon: 'alert-circle'
        });
      }
      
      // Category focus (only if there are enough pending tasks)
      const pendingTasks = tasks.filter(t => t.status === 'pending');
      if (pendingTasks.length >= 3) {
        const categoryBreakdown = pendingTasks.reduce((acc, task) => {
          const cat = task.category || 'uncategorized';
          if (!acc[cat]) acc[cat] = [];
          acc[cat].push(task);
          return acc;
        }, {} as Record<string, any[]>);
        
        const largestCategory = Object.entries(categoryBreakdown)
          .sort(([,a], [,b]) => b.length - a.length)[0];
        
        if (largestCategory && largestCategory[1].length >= 3) {
          recommendations.push({
            type: 'focus_session',
            title: `Focus on ${largestCategory[0]} tasks`,
            description: `You have ${largestCategory[1].length} pending ${largestCategory[0]} tasks`,
            tasks: largestCategory[1].slice(0, 3).map(t => ({ id: t.id, title: t.title })),
            icon: 'target'
          });
        }
      }
      
      res.json({ recommendations });
    } catch (error) {
      console.error("Error fetching task recommendations:", error);
      res.status(500).json({ message: "Failed to fetch recommendations" });
    }
  });

  // Get smart task insights
  app.get('/api/tasks/insights', attachUser, async (req, res) => {
    try {
      const userId = req.user.id;
      const tasks = await storage.getTasks(userId);
      
      // Calculate insights
      const totalTasks = tasks.length;
      const completedTasks = tasks.filter(t => t.status === 'completed').length;
      const overdueTasks = tasks.filter(t => 
        t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'completed'
      ).length;
      
      const categoryBreakdown = totalTasks > 0 ? tasks.reduce((acc, task) => {
        const cat = task.category || 'uncategorized';
        if (!acc[cat]) acc[cat] = { total: 0, completed: 0 };
        acc[cat].total++;
        if (task.status === 'completed') acc[cat].completed++;
        return acc;
      }, {} as Record<string, { total: number; completed: number }>) : {};
      
      const tasksWithDuration = tasks.filter(t => t.actualDuration && t.actualDuration > 0);
      const averageCompletionTime = tasksWithDuration.length > 0 
        ? tasksWithDuration.reduce((sum, t) => sum + (t.actualDuration || 0), 0) / tasksWithDuration.length
        : 0;
      
      // Smart recommendations (only generate if there are tasks)
      const recommendations = [];
      
      if (totalTasks === 0) {
        // No recommendations if no tasks exist
      } else {
        if (overdueTasks > 0) {
          recommendations.push({
            type: 'urgent',
            title: `${overdueTasks} overdue tasks need attention`,
            action: 'Review and reschedule overdue tasks',
            priority: 'high'
          });
        }
        
        if (totalTasks >= 3 && completedTasks / totalTasks < 0.7) {
          recommendations.push({
            type: 'productivity',
            title: 'Consider breaking down large tasks',
            action: 'Split complex tasks into smaller, manageable subtasks',
            priority: 'medium'
          });
        }
        
        const upcomingDeadlines = tasks.filter(t => {
          if (!t.dueDate || t.status === 'completed') return false;
          const daysUntil = Math.ceil((new Date(t.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
          return daysUntil <= 3 && daysUntil >= 0;
        });
        
        if (upcomingDeadlines.length > 0) {
          recommendations.push({
            type: 'deadline',
            title: `${upcomingDeadlines.length} tasks due soon`,
            action: 'Focus on upcoming deadlines this week',
            priority: 'high'
          });
        }
      }
      
      const upcomingDeadlines = totalTasks > 0 ? tasks.filter(t => {
        if (!t.dueDate || t.status === 'completed') return false;
        const daysUntil = Math.ceil((new Date(t.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
        return daysUntil <= 3 && daysUntil >= 0;
      }) : [];

      res.json({
        totalTasks,
        completedTasks,
        completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
        overdueTasks,
        categoryBreakdown,
        averageCompletionTime: Math.round(averageCompletionTime),
        recommendations,
        upcomingDeadlines: upcomingDeadlines.map(t => ({
          id: t.id,
          title: t.title,
          dueDate: t.dueDate,
          priority: t.priority
        }))
      });
    } catch (error) {
      console.error("Error fetching task insights:", error);
      res.status(500).json({ message: "Failed to fetch insights" });
    }
  });

  app.patch('/api/tasks/:id', attachUser, async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const task = await storage.updateTask(id, updates);
      res.json(task);
    } catch (error) {
      console.error("Error updating task:", error);
      res.status(400).json({ message: "Failed to update task" });
    }
  });

  app.delete('/api/tasks/:id', attachUser, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteTask(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting task:", error);
      res.status(400).json({ message: "Failed to delete task" });
    }
  });

  // Meeting routes
  app.get('/api/meetings', attachUser, async (req, res) => {
    try {
      const userId = req.user.id;
      const meetings = await storage.getMeetings(userId);
      res.json(meetings);
    } catch (error) {
      console.error("Error fetching meetings:", error);
      res.status(500).json({ message: "Failed to fetch meetings" });
    }
  });

  app.post('/api/meetings', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      // Convert date strings to Date objects before validation
      const processedData = { ...req.body, userId };
      if (processedData.startTime && typeof processedData.startTime === 'string') {
        processedData.startTime = new Date(processedData.startTime);
      }
      if (processedData.endTime && typeof processedData.endTime === 'string') {
        processedData.endTime = new Date(processedData.endTime);
      }
      if (processedData.reminderTime && typeof processedData.reminderTime === 'string') {
        processedData.reminderTime = new Date(processedData.reminderTime);
      }
      
      const meetingData = insertMeetingSchema.parse(processedData);
      const meeting = await storage.createMeeting(meetingData);
      
      // Create notification for new meeting
      await notificationService.createNotification({
        type: 'meeting',
        title: 'New Meeting Scheduled',
        description: `Meeting "${meetingData.title}" has been scheduled.`,
        userId,
        priority: 'medium',
        actionUrl: '/meetings',
        actionText: 'View Meeting',
        relatedEntityId: meeting.id,
        relatedEntityType: 'meeting',
        source: 'system'
      });
      
      res.json(meeting);
    } catch (error) {
      console.error("Error creating meeting:", error);
      res.status(400).json({ message: "Failed to create meeting" });
    }
  });

  app.patch('/api/meetings/:id', attachUser, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const meeting = await storage.updateMeeting(id, updates);
      res.json(meeting);
    } catch (error) {
      console.error("Error updating meeting:", error);
      res.status(400).json({ message: "Failed to update meeting" });
    }
  });

  app.delete('/api/meetings/:id', attachUser, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteMeeting(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting meeting:", error);
      res.status(400).json({ message: "Failed to delete meeting" });
    }
  });

  // Reminder routes
  app.get('/api/reminders', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const reminders = await storage.getReminders(userId);
      res.json(reminders);
    } catch (error) {
      console.error("Error fetching reminders:", error);
      res.status(500).json({ message: "Failed to fetch reminders" });
    }
  });

  app.post('/api/reminders', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const reminderData = insertReminderSchema.parse({ ...req.body, userId });
      const reminder = await storage.createReminder(reminderData);
      res.json(reminder);
    } catch (error) {
      console.error("Error creating reminder:", error);
      res.status(400).json({ message: "Failed to create reminder" });
    }
  });

  app.patch('/api/reminders/:id', attachUser, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const reminder = await storage.updateReminder(id, updates);
      res.json(reminder);
    } catch (error) {
      console.error("Error updating reminder:", error);
      res.status(400).json({ message: "Failed to update reminder" });
    }
  });

  app.delete('/api/reminders/:id', attachUser, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteReminder(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting reminder:", error);
      res.status(400).json({ message: "Failed to delete reminder" });
    }
  });

  // Note routes
  app.get('/api/notes', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const notes = await storage.getNotes(userId);
      res.json(notes);
    } catch (error) {
      console.error("Error fetching notes:", error);
      res.status(500).json({ message: "Failed to fetch notes" });
    }
  });

  app.post('/api/notes', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const noteData = insertNoteSchema.parse({ ...req.body, userId });
      const note = await storage.createNote(noteData);
      res.json(note);
    } catch (error) {
      console.error("Error creating note:", error);
      res.status(400).json({ message: "Failed to create note" });
    }
  });

  app.patch('/api/notes/:id', attachUser, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const note = await storage.updateNote(id, updates);
      res.json(note);
    } catch (error) {
      console.error("Error updating note:", error);
      res.status(400).json({ message: "Failed to update note" });
    }
  });

  app.delete('/api/notes/:id', attachUser, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteNote(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting note:", error);
      res.status(400).json({ message: "Failed to delete note" });
    }
  });

  // Integration routes
  app.get('/api/integrations/status', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { integrationsManager } = await import('./integrations');
      const statuses = await integrationsManager.getIntegrationStatuses(userId);
      res.json(statuses);
    } catch (error) {
      console.error("Error fetching integration statuses:", error);
      res.status(500).json({ message: "Failed to fetch integration statuses" });
    }
  });

  app.post('/api/integrations/connect', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { integration, credentials } = req.body;
      
      // Store integration credentials securely (in production, encrypt these)
      await storage.saveIntegrationCredentials(userId, integration, credentials);
      
      res.json({ message: `Successfully connected to ${integration}` });
    } catch (error) {
      console.error("Error connecting integration:", error);
      res.status(400).json({ message: "Failed to connect integration" });
    }
  });

  app.delete('/api/integrations/:integration', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { integration } = req.params;
      
      await storage.removeIntegrationCredentials(userId, integration);
      
      res.json({ message: `Successfully disconnected from ${integration}` });
    } catch (error) {
      console.error("Error disconnecting integration:", error);
      res.status(400).json({ message: "Failed to disconnect integration" });
    }
  });

  app.post('/api/integrations/sync', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { integrationsManager } = await import('./integrations');
      
      const [tasks, notes, meetings] = await Promise.all([
        integrationsManager.syncTasks(userId),
        integrationsManager.syncNotes(userId),
        integrationsManager.syncCalendar(userId),
      ]);

      res.json({
        synced: {
          tasks: tasks.length,
          notes: notes.length,
          meetings: meetings.length,
        },
        message: "Sync completed successfully"
      });
    } catch (error) {
      console.error("Error syncing integrations:", error);
      res.status(500).json({ message: "Failed to sync integrations" });
    }
  });

  // AI natural language processing route
  app.post('/api/ai/parse-command', attachUser, async (req: any, res) => {
    try {
      const { input } = req.body;
      const parsedCommand = await openAIService.parseNaturalLanguageCommand(input);
      res.json(parsedCommand);
    } catch (error) {
      console.error("Error parsing natural language command:", error);
      res.status(500).json({ message: "Failed to parse command" });
    }
  });

  app.post('/api/ai/execute-command', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { command } = req.body;

      let result;
      switch (command.action) {
        case 'create_task':
          const taskData = insertTaskSchema.parse({
            userId,
            title: command.title,
            description: command.description,
            priority: command.priority || 'medium',
            dueDate: command.datetime ? new Date(command.datetime) : undefined,
          });
          result = await storage.createTask(taskData);
          break;

        case 'create_reminder':
          const reminderData = insertReminderSchema.parse({
            userId,
            title: command.title,
            description: command.description,
            reminderTime: command.datetime ? new Date(command.datetime) : new Date(),
          });
          result = await storage.createReminder(reminderData);
          break;

        case 'schedule_meeting':
          const meetingData = insertMeetingSchema.parse({
            userId,
            title: command.title,
            description: command.description,
            startTime: command.datetime ? new Date(command.datetime) : new Date(),
            endTime: command.datetime ? new Date(new Date(command.datetime).getTime() + 60 * 60 * 1000) : new Date(Date.now() + 60 * 60 * 1000),
            location: command.location,
          });
          result = await storage.createMeeting(meetingData);
          break;

        case 'create_note':
          const noteData = insertNoteSchema.parse({
            userId,
            title: command.title,
            content: command.description || '',
          });
          result = await storage.createNote(noteData);
          break;

        default:
          throw new Error('Unknown command action');
      }

      res.json({ success: true, result });
    } catch (error) {
      console.error("Error executing AI command:", error);
      res.status(400).json({ message: "Failed to execute command" });
    }
  });

  // Google Calendar integration routes
  app.get('/api/calendar/auth-url', attachUser, (req, res) => {
    try {
      const authUrl = googleCalendarService.getAuthUrl();
      res.json({ authUrl });
    } catch (error) {
      console.error("Error getting calendar auth URL:", error);
      res.status(500).json({ message: "Failed to get calendar auth URL" });
    }
  });

  app.post('/api/calendar/callback', attachUser, async (req, res) => {
    try {
      const { code } = req.body;
      const tokens = await googleCalendarService.getTokenFromCode(code);
      // In a real app, you'd store these tokens securely for the user
      res.json({ success: true, tokens });
    } catch (error) {
      console.error("Error handling calendar callback:", error);
      res.status(400).json({ message: "Failed to authenticate with Google Calendar" });
    }
  });

  // Productivity stats endpoint
  app.get('/api/productivity-stats', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const tasks = await storage.getTasks(userId);
      const meetings = await storage.getMeetings(userId);
      
      const today = new Date();
      const startOfDay = new Date(today.setHours(0, 0, 0, 0));
      const endOfDay = new Date(today.setHours(23, 59, 59, 999));
      
      // Calculate today's completed tasks
      const todayTasks = tasks.filter(task => 
        task.status === 'completed' && 
        new Date(task.updatedAt!) >= startOfDay && 
        new Date(task.updatedAt!) <= endOfDay
      ).length;
      
      // Calculate total completed tasks
      const totalTasksCompleted = tasks.filter(task => task.status === 'completed').length;
      
      // Calculate streak (simplified - based on consecutive days with completed tasks)
      let currentStreak = 0;
      const completedDates = tasks
        .filter(task => task.status === 'completed')
        .map(task => new Date(task.updatedAt!).toDateString())
        .filter((date, index, arr) => arr.indexOf(date) === index)
        .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
      
      if (completedDates.length > 0) {
        let streakDate = new Date();
        for (let i = 0; i < completedDates.length; i++) {
          const checkDate = new Date(streakDate);
          checkDate.setDate(checkDate.getDate() - i);
          if (completedDates.includes(checkDate.toDateString())) {
            currentStreak++;
          } else {
            break;
          }
        }
      }
      
      // Calculate weekly score based on tasks completion rate
      const weekStart = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
      const weekTasks = tasks.filter(task => new Date(task.createdAt!) >= weekStart);
      const weekCompleted = weekTasks.filter(task => task.status === 'completed').length;
      const weeklyScore = weekTasks.length > 0 ? Math.round((weekCompleted / weekTasks.length) * 100) : 0;
      
      const stats = {
        currentStreak,
        longestStreak: Math.max(currentStreak, 15), // Simplified - would track historical max
        todayTasks,
        todayGoal: 5, // User configurable goal
        weeklyScore,
        totalTasksCompleted,
        averagePomodoroSessions: Math.floor(totalTasksCompleted / 2), // Estimate based on tasks
      };
      
      res.json(stats);
    } catch (error) {
      console.error("Error fetching productivity stats:", error);
      res.status(500).json({ message: "Failed to fetch productivity stats" });
    }
  });

  // Smart recommendations endpoint
  app.get('/api/smart-recommendations', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const tasks = await storage.getTasks(userId);
      const meetings = await storage.getMeetings(userId);
      
      const recommendations = {
        priorityTasks: tasks
          .filter(task => task.status === 'pending' && task.priority === 'high')
          .slice(0, 3)
          .map(task => ({
            id: task.id,
            title: task.title,
            reason: 'High priority task due soon',
          })),
        
        bestMeetingTimes: [
          { time: '10:00 AM', reason: 'Low meeting density period' },
          { time: '2:00 PM', reason: 'Post-lunch productive hour' },
          { time: '4:00 PM', reason: 'End-of-day planning slot' },
        ],
        
        suggestedBreaks: [
          { time: '11:00 AM', duration: '15 min', reason: 'Mid-morning energy boost' },
          { time: '3:00 PM', duration: '10 min', reason: 'Afternoon focus reset' },
        ],
        
        productivityTips: [
          'Try the Pomodoro technique for better focus',
          'Schedule your most important tasks in the morning',
          'Take regular breaks to maintain productivity',
        ],
      };
      
      res.json(recommendations);
    } catch (error) {
      console.error("Error generating recommendations:", error);
      res.status(500).json({ message: "Failed to generate recommendations" });
    }
  });

  // Pomodoro Sessions API
  app.get('/api/pomodoro-sessions', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const sessions = await storage.getPomodoroSessions(userId);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching pomodoro sessions:", error);
      res.status(500).json({ message: "Failed to fetch pomodoro sessions" });
    }
  });

  app.post('/api/pomodoro-sessions', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const sessionData = {
        ...req.body,
        userId,
        startTime: new Date(),
        isCompleted: false,
        wasInterrupted: false
      };
      const validatedData = insertPomodoroSessionSchema.parse(sessionData);
      const session = await storage.createPomodoroSession(validatedData);
      res.status(201).json(session);
    } catch (error) {
      console.error("Error creating pomodoro session:", error);
      res.status(500).json({ message: "Failed to create pomodoro session" });
    }
  });

  app.patch('/api/pomodoro-sessions/:id', attachUser, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      // If completing the session, set endTime and calculate actualDuration
      if (updates.isCompleted && !updates.endTime) {
        updates.endTime = new Date();
      }
      
      const session = await storage.updatePomodoroSession(id, updates);
      res.json(session);
    } catch (error) {
      console.error("Error updating pomodoro session:", error);
      res.status(500).json({ message: "Failed to update pomodoro session" });
    }
  });

  app.get('/api/pomodoro-stats', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const stats = await storage.getPomodoroStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching pomodoro stats:", error);
      res.status(500).json({ message: "Failed to fetch pomodoro stats" });
    }
  });

  // Get today's sessions for quick access
  app.get('/api/pomodoro/today', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const sessions = await storage.getPomodoroSessions(userId);
      const today = new Date().toISOString().split('T')[0];
      const todaySessions = sessions.filter(session => 
        session.startTime.toISOString().startsWith(today)
      );
      res.json(todaySessions);
    } catch (error) {
      console.error("Error fetching today's pomodoro sessions:", error);
      res.status(500).json({ message: "Failed to fetch today's sessions" });
    }
  });

  // Smart recommendations for next pomodoro session
  app.get('/api/pomodoro/recommendations', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const tasks = await storage.getTasks(userId);
      const sessions = await storage.getPomodoroSessions(userId);
      
      // Filter pending/in-progress tasks
      const availableTasks = tasks.filter(task => 
        task.status === 'pending' || task.status === 'in_progress'
      );
      
      // Sort by priority and creation date
      const sortedTasks = availableTasks.sort((a, b) => {
        const priorityOrder = { 'high': 3, 'medium': 2, 'low': 1 };
        const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
        if (priorityDiff !== 0) return priorityDiff;
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      });

      // Get recent session stats for smart duration recommendations
      const recentSessions = sessions.slice(-10);
      const avgDuration = recentSessions.length > 0 
        ? Math.round(recentSessions.reduce((sum, s) => sum + s.duration, 0) / recentSessions.length)
        : 25;

      const recommendations = {
        suggestedTask: sortedTasks[0] || null,
        suggestedDuration: avgDuration,
        availableTasks: sortedTasks.slice(0, 5),
        nextBreakRecommended: sessions.filter(s => 
          s.startTime.toISOString().startsWith(new Date().toISOString().split('T')[0]) &&
          s.isCompleted
        ).length % 4 === 3, // Recommend break after every 4 sessions
      };
      
      res.json(recommendations);
    } catch (error) {
      console.error("Error generating pomodoro recommendations:", error);
      res.status(500).json({ message: "Failed to generate recommendations" });
    }
  });

  // Courses API
  app.get('/api/courses', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const courses = await storage.getCourses(userId);
      res.json(courses);
    } catch (error) {
      console.error("Error fetching courses:", error);
      res.status(500).json({ message: "Failed to fetch courses" });
    }
  });

  app.post('/api/courses', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const validatedData = insertCourseSchema.parse({ ...req.body, userId });
      const course = await storage.createCourse(validatedData);
      res.status(201).json(course);
    } catch (error) {
      console.error("Error creating course:", error);
      res.status(500).json({ message: "Failed to create course" });
    }
  });

  app.get('/api/study-stats', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const stats = await storage.getStudyStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching study stats:", error);
      res.status(500).json({ message: "Failed to fetch study stats" });
    }
  });

  // Course Topics API
  app.post('/api/course-topics', attachUser, async (req: any, res) => {
    try {
      const validatedData = insertCourseTopicSchema.parse(req.body);
      const topic = await storage.createCourseTopic(validatedData);
      res.status(201).json(topic);
    } catch (error) {
      console.error("Error creating course topic:", error);
      res.status(500).json({ message: "Failed to create course topic" });
    }
  });

  // Analytics endpoints for Insights Dashboard
  app.get('/api/analytics/productivity', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const timeRange = req.query.timeRange || 'week';
      
      // Calculate date range based on timeRange parameter
      const now = new Date();
      let startDate: Date, endDate: Date = now;
      
      switch (timeRange) {
        case 'today':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          break;
        case 'week':
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case 'month':
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
        case 'quarter':
          startDate = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
          break;
        default:
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      }

      // Get all tasks and related data for the time period
      const tasks = await storage.getTasks(userId);
      const meetings = await storage.getMeetings(userId);
      const notes = await storage.getNotes(userId);
      const pomodoroSessions = await storage.getPomodoroSessions(userId);

      // Filter data by date range
      const filteredTasks = tasks.filter(task => 
        (!task.dueDate || new Date(task.dueDate) >= startDate) && 
        (!task.dueDate || new Date(task.dueDate) <= endDate)
      );
      const filteredMeetings = meetings.filter(meeting => 
        meeting.startTime && new Date(meeting.startTime) >= startDate && 
        new Date(meeting.startTime) <= endDate
      );
      const filteredNotes = notes.filter(note => 
        note.createdAt && new Date(note.createdAt) >= startDate && 
        new Date(note.createdAt) <= endDate
      );
      const filteredPomodoro = pomodoroSessions.filter(session => 
        session.startTime && new Date(session.startTime) >= startDate && 
        new Date(session.startTime) <= endDate
      );

      // Calculate metrics
      const completedTasks = filteredTasks.filter(task => task.status === 'completed');
      const totalTasks = filteredTasks.length;
      const completionRate = totalTasks > 0 ? (completedTasks.length / totalTasks) * 100 : 0;
      
      // Calculate average completion time (mock calculation)
      const averageCompletionTime = completedTasks.length > 0 ? 2.5 : 0;
      
      // Calculate focus time from pomodoro sessions
      const focusTime = filteredPomodoro.reduce((total, session) => {
        return total + (session.duration || 25);
      }, 0) / 60; // Convert to hours
      
      // Calculate productivity score based on various factors
      const productivityScore = Math.min(10, Math.max(1, 
        (completionRate * 0.4) / 10 + 
        (Math.min(focusTime, 8) * 0.3) + 
        (Math.min(filteredMeetings.length, 5) * 0.2) + 
        (Math.min(filteredNotes.length, 10) * 0.1)
      ));

      const metrics = {
        tasksCompleted: completedTasks.length,
        tasksCreated: totalTasks,
        completionRate: Math.round(completionRate * 10) / 10,
        averageCompletionTime,
        productivityScore: Math.round(productivityScore * 10) / 10,
        focusTime: Math.round(focusTime * 10) / 10,
        meetings: filteredMeetings.length,
        notes: filteredNotes.length,
        pomodoroSessions: filteredPomodoro.length,
      };

      res.json(metrics);
    } catch (error) {
      console.error("Error fetching productivity analytics:", error);
      res.status(500).json({ message: "Failed to fetch productivity analytics" });
    }
  });

  app.get('/api/analytics/time', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const timeRange = req.query.timeRange || 'week';

      // Calculate date range
      const now = new Date();
      let startDate: Date, endDate: Date = now;
      
      switch (timeRange) {
        case 'today':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          break;
        case 'week':
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case 'month':
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
        case 'quarter':
          startDate = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
          break;
        default:
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      }

      // Get user data for real analytics
      const tasks = await storage.getTasks(userId);
      const meetings = await storage.getMeetings(userId);
      const notes = await storage.getNotes(userId);

      // Calculate hourly distribution from actual data
      const hourlyDistribution = Array.from({ length: 24 }, (_, hour) => {
        const tasksInHour = tasks.filter(task => {
          if (!task.dueDate) return false;
          const taskDate = new Date(task.dueDate);
          return taskDate.getHours() === hour && taskDate >= startDate && taskDate <= endDate;
        }).length;
        
        const meetingsInHour = meetings.filter(meeting => {
          if (!meeting.startTime) return false;
          const meetingDate = new Date(meeting.startTime);
          return meetingDate.getHours() === hour && meetingDate >= startDate && meetingDate <= endDate;
        }).length;
        
        const notesInHour = notes.filter(note => {
          if (!note.createdAt) return false;
          const noteDate = new Date(note.createdAt);
          return noteDate.getHours() === hour && noteDate >= startDate && noteDate <= endDate;
        }).length;
        
        return { hour, tasks: tasksInHour, meetings: meetingsInHour, notes: notesInHour };
      }).filter(item => item.tasks > 0 || item.meetings > 0 || item.notes > 0);

      // Calculate daily trends from actual data
      const dailyTrends = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
        
        const dayTasks = tasks.filter(task => 
          task.dueDate && new Date(task.dueDate) >= dayStart && new Date(task.dueDate) < dayEnd
        );
        const completedTasks = dayTasks.filter(task => task.status === 'completed');
        
        const productivity = dayTasks.length > 0 ? (completedTasks.length / dayTasks.length) * 100 : 0;
        const burnoutRisk = Math.max(0, Math.min(100, 100 - productivity + (dayTasks.length > 10 ? 20 : 0)));
        
        dailyTrends.push({
          date: date.toISOString().split('T')[0],
          productivity: Math.round(productivity),
          burnoutRisk: Math.round(burnoutRisk)
        });
      }

      // Calculate weekly comparison
      const thisWeekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const lastWeekStart = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
      const twoWeeksStart = new Date(now.getTime() - 21 * 24 * 60 * 60 * 1000);
      
      const thisWeekTasks = tasks.filter(task => 
        task.dueDate && new Date(task.dueDate) >= thisWeekStart
      );
      const lastWeekTasks = tasks.filter(task => 
        task.dueDate && new Date(task.dueDate) >= lastWeekStart && new Date(task.dueDate) < thisWeekStart
      );
      const twoWeeksAgoTasks = tasks.filter(task => 
        task.dueDate && new Date(task.dueDate) >= twoWeeksStart && new Date(task.dueDate) < lastWeekStart
      );
      
      const weeklyComparison = [
        { 
          week: 'This Week', 
          completed: thisWeekTasks.filter(t => t.status === 'completed').length, 
          created: thisWeekTasks.length 
        },
        { 
          week: 'Last Week', 
          completed: lastWeekTasks.filter(t => t.status === 'completed').length, 
          created: lastWeekTasks.length 
        },
        { 
          week: '2 Weeks Ago', 
          completed: twoWeeksAgoTasks.filter(t => t.status === 'completed').length, 
          created: twoWeeksAgoTasks.length 
        },
      ];

      // Calculate category breakdown from tasks
      const categoryTotals = tasks.reduce((acc, task) => {
        const category = task.category || 'Uncategorized';
        acc[category] = (acc[category] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      const totalTasks = tasks.length;
      const categoryBreakdown = Object.entries(categoryTotals)
        .map(([category, count]) => ({
          category,
          time: count * 30, // Estimated 30 minutes per task
          percentage: totalTasks > 0 ? Math.round((count / totalTasks) * 100) : 0
        }))
        .sort((a, b) => b.time - a.time)
        .slice(0, 6); // Top 6 categories

      const timeAnalytics = {
        hourlyDistribution,
        dailyTrends,
        weeklyComparison,
        categoryBreakdown,
      };

      res.json(timeAnalytics);
    } catch (error) {
      console.error("Error fetching time analytics:", error);
      res.status(500).json({ message: "Failed to fetch time analytics" });
    }
  });

  app.get('/api/analytics/ai-insights', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Mock AI insights - in a real app, this would be generated by AI analysis
      const aiInsights = {
        recommendations: [
          {
            id: '1',
            type: 'optimization',
            title: 'Peak Productivity Window Detected',
            description: 'Your highest productivity occurs between 10-11 AM. Schedule complex tasks during this time.',
            impact: 'high',
            action: 'Block 10-11 AM for deep work',
          },
          {
            id: '2',
            type: 'warning',
            title: 'Increasing Meeting Load',
            description: 'Your meeting time has increased 40% this week, potentially affecting deep work.',
            impact: 'medium',
            action: 'Review and consolidate meetings',
          },
          {
            id: '3',
            type: 'suggestion',
            title: 'Note-Taking Opportunity',
            description: 'Meetings without notes have 60% less follow-up completion. Consider taking notes.',
            impact: 'medium',
            action: 'Enable meeting note templates',
          },
        ],
        burnoutRisk: 25,
        peakHours: [
          { hour: 10, productivity: 95 },
          { hour: 15, productivity: 88 },
          { hour: 11, productivity: 85 },
        ],
        nextBestActions: [
          { action: 'Complete high-priority development tasks', priority: 1, reason: 'Peak productivity time approaching' },
          { action: 'Schedule team standup meeting', priority: 2, reason: 'Best collaboration window' },
          { action: 'Review and plan tomorrow\'s priorities', priority: 3, reason: 'End-of-day optimization' },
        ],
        optimizedSchedule: [
          { time: '09:00', activity: 'Email review and quick responses', reason: 'Low cognitive load start' },
          { time: '10:00', activity: 'Deep work on complex tasks', reason: 'Peak productivity window' },
          { time: '14:00', activity: 'Meetings and collaboration', reason: 'Post-lunch social energy' },
          { time: '16:00', activity: 'Administrative tasks and planning', reason: 'Declining focus period' },
        ],
      };

      res.json(aiInsights);
    } catch (error) {
      console.error("Error fetching AI insights:", error);
      res.status(500).json({ message: "Failed to fetch AI insights" });
    }
  });

  // Notification Routes
  app.get('/api/notifications', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { type, priority, isRead, limit } = req.query;
      
      const filters: any = {};
      if (type) filters.type = type;
      if (priority) filters.priority = priority;
      if (isRead !== undefined) filters.isRead = isRead === 'true';
      if (limit) filters.limit = parseInt(limit);

      const notifications = await notificationService.getNotifications(userId, filters);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.get('/api/notifications/counts', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const counts = await notificationService.getNotificationCounts(userId);
      res.json(counts);
    } catch (error) {
      console.error("Error fetching notification counts:", error);
      res.status(500).json({ message: "Failed to fetch notification counts" });
    }
  });

  app.patch('/api/notifications/:id/read', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;
      
      await notificationService.markAsRead(id, userId);
      res.json({ message: "Notification marked as read" });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  app.patch('/api/notifications/read-all', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      await notificationService.markAllAsRead(userId);
      res.json({ message: "All notifications marked as read" });
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
      res.status(500).json({ message: "Failed to mark all notifications as read" });
    }
  });

  app.delete('/api/notifications/:id', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;
      
      await notificationService.deleteNotification(id, userId);
      res.json({ message: "Notification deleted" });
    } catch (error) {
      console.error("Error deleting notification:", error);
      res.status(500).json({ message: "Failed to delete notification" });
    }
  });

  app.get('/api/notifications/preferences', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const preferences = await notificationService.getUserPreferences(userId);
      res.json(preferences);
    } catch (error) {
      console.error("Error fetching notification preferences:", error);
      res.status(500).json({ message: "Failed to fetch notification preferences" });
    }
  });

  app.patch('/api/notifications/preferences', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const updates = req.body;
      
      const preferences = await notificationService.updatePreferences(userId, updates);
      res.json(preferences);
    } catch (error) {
      console.error("Error updating notification preferences:", error);
      res.status(500).json({ message: "Failed to update notification preferences" });
    }
  });

  // Create sample notifications for testing
  app.post('/api/notifications/seed', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      const sampleNotifications = [
        {
          type: 'system' as const,
          title: 'Welcome to OneFlow!',
          description: 'Your productivity platform is ready. Explore all the features to maximize your workflow.',
          userId,
          priority: 'medium' as const,
          actionText: 'Get Started',
          actionUrl: '/dashboard',
          source: 'system'
        },
        {
          type: 'task' as const,
          title: 'Task Reminder',
          description: 'You have 3 pending tasks that need attention.',
          userId,
          priority: 'high' as const,
          actionText: 'View Tasks',
          actionUrl: '/tasks',
          source: 'system'
        },
        {
          type: 'meeting' as const,
          title: 'Upcoming Meeting',
          description: 'Your meeting with the development team starts in 30 minutes.',
          userId,
          priority: 'high' as const,
          actionText: 'Join Meeting',
          actionUrl: '/meetings',
          source: 'calendar'
        },
        {
          type: 'habit' as const,
          title: 'Daily Habit Check',
          description: 'Don\'t forget to complete your daily reading habit!',
          userId,
          priority: 'medium' as const,
          actionText: 'Mark Complete',
          actionUrl: '/habits',
          source: 'habit_tracker'
        },
        {
          type: 'reminder' as const,
          title: 'Weekly Review',
          description: 'Time for your weekly productivity review and planning session.',
          userId,
          priority: 'low' as const,
          actionText: 'Start Review',
          actionUrl: '/insights',
          source: 'system'
        }
      ];

      const createdNotifications = [];
      for (const notification of sampleNotifications) {
        const created = await notificationService.createNotification(notification);
        createdNotifications.push(created);
      }

      res.json({ message: "Sample notifications created", count: createdNotifications.length });
    } catch (error) {
      console.error("Error creating sample notifications:", error);
      res.status(500).json({ message: "Failed to create sample notifications" });
    }
  });

  app.get('/api/analytics/streaks', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Mock streak data - in a real app, this would be calculated from user activity
      const streaks = [
        { current: 12, longest: 18, type: 'Daily Tasks', lastActive: '2024-01-05' },
        { current: 5, longest: 8, type: 'Meeting Notes', lastActive: '2024-01-05' },
        { current: 23, longest: 23, type: 'Pomodoro Sessions', lastActive: '2024-01-05' },
      ];

      res.json(streaks);
    } catch (error) {
      console.error("Error fetching streak data:", error);
      res.status(500).json({ message: "Failed to fetch streak data" });
    }
  });

  // Nutrition API Routes
  app.get('/api/nutrition/goals', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      // Return mock data for now
      res.json({
        id: '1',
        userId,
        goalType: 'maintenance',
        targetCalories: 2000,
        targetProtein: 150,
        targetCarbs: 200,
        targetFat: 65,
        currentWeight: 70.0,
        targetWeight: 68.0,
        height: 175.0,
        age: 30,
        gender: 'male',
        activityLevel: 'moderate'
      });
    } catch (error) {
      console.error('Error fetching nutrition goals:', error);
      res.status(500).json({ error: 'Failed to fetch nutrition goals' });
    }
  });

  app.get('/api/nutrition/daily-summary', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const date = req.query.date as string || new Date().toISOString().split('T')[0];
      
      // Return mock daily summary data
      res.json({
        date,
        totalCalories: 1650,
        totalProtein: 120,
        totalCarbs: 180,
        totalFat: 55,
        targetCalories: 2000,
        targetProtein: 150,
        targetCarbs: 200,
        targetFat: 65
      });
    } catch (error) {
      console.error('Error fetching daily summary:', error);
      res.status(500).json({ error: 'Failed to fetch daily summary' });
    }
  });

  app.get('/api/nutrition/meals', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Return mock meals data
      res.json([
        {
          id: '1',
          userId,
          name: 'Greek Yogurt with Berries',
          description: 'Protein-rich breakfast with antioxidants',
          calories: 250,
          protein: 20,
          carbs: 25,
          fat: 8,
          fiber: 4,
          portionSize: 200,
          mealType: 'breakfast',
          isFavorite: true,
          tags: ['high-protein', 'quick']
        },
        {
          id: '2',
          userId,
          name: 'Grilled Chicken Salad',
          description: 'Lean protein with mixed vegetables',
          calories: 350,
          protein: 35,
          carbs: 15,
          fat: 12,
          fiber: 8,
          portionSize: 300,
          mealType: 'lunch',
          isFavorite: false,
          tags: ['low-carb', 'healthy']
        }
      ]);
    } catch (error) {
      console.error('Error fetching meals:', error);
      res.status(500).json({ error: 'Failed to fetch meals' });
    }
  });

  app.get('/api/nutrition/logs/:date', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { date } = req.params;
      
      // Return mock nutrition logs
      res.json([
        {
          id: '1',
          userId,
          mealId: '1',
          logDate: date,
          quantity: 1.0,
          actualCalories: 250,
          actualProtein: 20,
          actualCarbs: 25,
          actualFat: 8,
          mealTime: '08:30'
        }
      ]);
    } catch (error) {
      console.error('Error fetching nutrition logs:', error);
      res.status(500).json({ error: 'Failed to fetch nutrition logs' });
    }
  });

  // Fitness API Routes
  app.get('/api/fitness/workout-templates', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const templates = await storage.getWorkoutTemplates(userId);
      res.json(templates);
    } catch (error) {
      console.error('Error fetching workout templates:', error);
      res.status(500).json({ error: 'Failed to fetch workout templates' });
    }
  });

  app.get('/api/fitness/exercises', attachUser, async (req: any, res) => {
    try {
      let exercises = await storage.getExercises();
      
      // If database is empty, seed with comprehensive exercise data
      if (exercises.length === 0) {
        await seedExerciseDatabase();
        exercises = await storage.getExercises();
      }
      
      // Add search functionality
      const { search, category, muscleGroup, equipment } = req.query;
      
      if (search) {
        exercises = exercises.filter(exercise => 
          exercise.name.toLowerCase().includes(search.toLowerCase()) ||
          exercise.description?.toLowerCase().includes(search.toLowerCase()) ||
          exercise.muscleGroups.some(mg => mg.toLowerCase().includes(search.toLowerCase())) ||
          exercise.tags.some(tag => tag.toLowerCase().includes(search.toLowerCase()))
        );
      }
      
      if (category) {
        exercises = exercises.filter(exercise => exercise.categoryId === category);
      }
      
      if (muscleGroup) {
        exercises = exercises.filter(exercise => 
          exercise.muscleGroups.includes(muscleGroup)
        );
      }
      
      if (equipment) {
        exercises = exercises.filter(exercise => 
          exercise.equipment.includes(equipment)
        );
      }
      
      res.json(exercises);
    } catch (error) {
      console.error('Error fetching exercises:', error);
      res.status(500).json({ error: 'Failed to fetch exercises' });
    }
  });

  app.post('/api/fitness/exercises', attachUser, async (req: any, res) => {
    try {
      const exercise = await storage.createExercise(req.body);
      res.status(201).json(exercise);
    } catch (error) {
      console.error('Error creating exercise:', error);
      res.status(500).json({ error: 'Failed to create exercise' });
    }
  });

  app.patch('/api/fitness/exercises/:id', attachUser, async (req: any, res) => {
    try {
      const { id } = req.params;
      const exercise = await storage.updateExercise(id, req.body);
      res.json(exercise);
    } catch (error) {
      console.error('Error updating exercise:', error);
      res.status(500).json({ error: 'Failed to update exercise' });
    }
  });

  app.delete('/api/fitness/exercises/:id', attachUser, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteExercise(id);
      res.json({ message: 'Exercise deleted successfully' });
    } catch (error) {
      console.error('Error deleting exercise:', error);
      res.status(500).json({ error: 'Failed to delete exercise' });
    }
  });

  app.get('/api/fitness/workout-sessions/:date', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { date } = req.params;
      const sessions = await storage.getWorkoutSessions(userId, date);
      res.json(sessions);
    } catch (error) {
      console.error('Error fetching workout sessions:', error);
      res.status(500).json({ error: 'Failed to fetch workout sessions' });
    }
  });

  app.post('/api/fitness/workout-sessions', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const sessionData = { ...req.body, userId };
      
      // Calculate total volume (weight × reps × sets) for the session
      let totalVolume = 0;
      if (sessionData.exercises && Array.isArray(sessionData.exercises)) {
        totalVolume = sessionData.exercises.reduce((sum: number, exercise: any) => {
          const exerciseVolume = (exercise.weight || 0) * (exercise.reps || 0) * (exercise.sets || 0);
          return sum + exerciseVolume;
        }, 0);
      }
      
      sessionData.totalVolume = totalVolume;
      
      const session = await storage.createWorkoutSession(sessionData);
      res.status(201).json(session);
    } catch (error) {
      console.error('Error creating workout session:', error);
      res.status(500).json({ error: 'Failed to create workout session' });
    }
  });

  app.patch('/api/fitness/workout-sessions/:id', attachUser, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      // Recalculate volume if exercises are updated
      if (updateData.exercises && Array.isArray(updateData.exercises)) {
        const totalVolume = updateData.exercises.reduce((sum: number, exercise: any) => {
          const exerciseVolume = (exercise.weight || 0) * (exercise.reps || 0) * (exercise.sets || 0);
          return sum + exerciseVolume;
        }, 0);
        updateData.totalVolume = totalVolume;
      }
      
      const session = await storage.updateWorkoutSession(id, updateData);
      res.json(session);
    } catch (error) {
      console.error('Error updating workout session:', error);
      res.status(500).json({ error: 'Failed to update workout session' });
    }
  });

  app.get('/api/fitness/goals', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const goals = await storage.getFitnessGoals(userId);
      res.json(goals);
    } catch (error) {
      console.error('Error fetching fitness goals:', error);
      res.status(500).json({ error: 'Failed to fetch fitness goals' });
    }
  });

  app.post('/api/fitness/goals', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const goalData = { ...req.body, userId };
      const goal = await storage.createFitnessGoal(goalData);
      res.status(201).json(goal);
    } catch (error) {
      console.error('Error creating fitness goal:', error);
      res.status(500).json({ error: 'Failed to create fitness goal' });
    }
  });

  app.patch('/api/fitness/goals/:id', attachUser, async (req: any, res) => {
    try {
      const { id } = req.params;
      const goal = await storage.updateFitnessGoal(id, req.body);
      res.json(goal);
    } catch (error) {
      console.error('Error updating fitness goal:', error);
      res.status(500).json({ error: 'Failed to update fitness goal' });
    }
  });

  app.delete('/api/fitness/goals/:id', attachUser, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteFitnessGoal(id);
      res.json({ message: 'Fitness goal deleted successfully' });
    } catch (error) {
      console.error('Error deleting fitness goal:', error);
      res.status(500).json({ error: 'Failed to delete fitness goal' });
    }
  });

  app.get('/api/fitness/weekly-stats', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const stats = await storage.getFitnessStats(userId);
      res.json(stats);
    } catch (error) {
      console.error('Error fetching weekly stats:', error);
      res.status(500).json({ error: 'Failed to fetch weekly stats' });
    }
  });

  // Additional fitness routes for weight tracking
  app.post('/api/fitness/exercise-progress', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const progressData = { ...req.body, userId };
      const progress = await storage.createExerciseProgress(progressData);
      res.status(201).json(progress);
    } catch (error) {
      console.error('Error creating exercise progress:', error);
      res.status(500).json({ error: 'Failed to create exercise progress' });
    }
  });

  app.get('/api/fitness/exercise-progress/:exerciseId', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { exerciseId } = req.params;
      const progress = await storage.getExerciseProgress(userId, exerciseId);
      res.json(progress);
    } catch (error) {
      console.error('Error fetching exercise progress:', error);
      res.status(500).json({ error: 'Failed to fetch exercise progress' });
    }
  });

  app.post('/api/fitness/body-measurements', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const measurementData = { ...req.body, userId };
      const measurement = await storage.createBodyMeasurement(measurementData);
      res.status(201).json(measurement);
    } catch (error) {
      console.error('Error creating body measurement:', error);
      res.status(500).json({ error: 'Failed to create body measurement' });
    }
  });

  app.get('/api/fitness/body-measurements', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const measurements = await storage.getBodyMeasurements(userId);
      res.json(measurements);
    } catch (error) {
      console.error('Error fetching body measurements:', error);
      res.status(500).json({ error: 'Failed to fetch body measurements' });
    }
  });

  // Financial Management Routes
  
  // Financial Accounts
  app.get('/api/financial/accounts', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const accounts = await storage.getFinancialAccounts(userId);
      res.json(accounts);
    } catch (error) {
      console.error('Error fetching financial accounts:', error);
      res.status(500).json({ error: 'Failed to fetch financial accounts' });
    }
  });

  app.post('/api/financial/accounts', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const accountData = { ...req.body, userId };
      const account = await storage.createFinancialAccount(accountData);
      res.json(account);
    } catch (error) {
      console.error('Error creating financial account:', error);
      res.status(400).json({ error: 'Failed to create financial account' });
    }
  });

  app.put('/api/financial/accounts/:id', attachUser, async (req: any, res) => {
    try {
      const { id } = req.params;
      const account = await storage.updateFinancialAccount(id, req.body);
      res.json(account);
    } catch (error) {
      console.error('Error updating financial account:', error);
      res.status(400).json({ error: 'Failed to update financial account' });
    }
  });

  app.delete('/api/financial/accounts/:id', attachUser, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteFinancialAccount(id);
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting financial account:', error);
      res.status(400).json({ error: 'Failed to delete financial account' });
    }
  });

  // Expense Categories
  app.get('/api/financial/categories', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const categories = await storage.getExpenseCategories(userId);
      res.json(categories);
    } catch (error) {
      console.error('Error fetching expense categories:', error);
      res.status(500).json({ error: 'Failed to fetch expense categories' });
    }
  });

  app.post('/api/financial/categories', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const categoryData = { ...req.body, userId };
      const category = await storage.createExpenseCategory(categoryData);
      res.json(category);
    } catch (error) {
      console.error('Error creating expense category:', error);
      res.status(400).json({ error: 'Failed to create expense category' });
    }
  });

  // Budgets
  app.get('/api/financial/budgets/:month', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { month } = req.params;
      const budgets = await storage.getBudgets(userId, month);
      res.json(budgets);
    } catch (error) {
      console.error('Error fetching budgets:', error);
      res.status(500).json({ error: 'Failed to fetch budgets' });
    }
  });

  app.post('/api/financial/budgets', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const budgetData = { ...req.body, userId };
      const budget = await storage.createBudget(budgetData);
      res.json(budget);
    } catch (error) {
      console.error('Error creating budget:', error);
      res.status(400).json({ error: 'Failed to create budget' });
    }
  });

  app.put('/api/financial/budgets/:id', attachUser, async (req: any, res) => {
    try {
      const { id } = req.params;
      const budget = await storage.updateBudget(id, req.body);
      res.json(budget);
    } catch (error) {
      console.error('Error updating budget:', error);
      res.status(400).json({ error: 'Failed to update budget' });
    }
  });

  app.delete('/api/financial/budgets/:id', attachUser, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteBudget(id);
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting budget:', error);
      res.status(400).json({ error: 'Failed to delete budget' });
    }
  });

  // Transactions
  app.get('/api/financial/transactions/:month', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { month } = req.params;
      const transactions = await storage.getTransactions(userId, month);
      res.json(transactions);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      res.status(500).json({ error: 'Failed to fetch transactions' });
    }
  });

  app.post('/api/financial/transactions', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const transactionData = { ...req.body, userId };
      const transaction = await storage.createTransaction(transactionData);
      res.json(transaction);
    } catch (error) {
      console.error('Error creating transaction:', error);
      res.status(400).json({ error: 'Failed to create transaction' });
    }
  });

  app.put('/api/financial/transactions/:id', attachUser, async (req: any, res) => {
    try {
      const { id } = req.params;
      const transaction = await storage.updateTransaction(id, req.body);
      res.json(transaction);
    } catch (error) {
      console.error('Error updating transaction:', error);
      res.status(400).json({ error: 'Failed to update transaction' });
    }
  });

  app.delete('/api/financial/transactions/:id', attachUser, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteTransaction(id);
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting transaction:', error);
      res.status(400).json({ error: 'Failed to delete transaction' });
    }
  });

  // Financial Goals
  app.get('/api/financial/goals', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const goals = await storage.getFinancialGoals(userId);
      res.json(goals);
    } catch (error) {
      console.error('Error fetching financial goals:', error);
      res.status(500).json({ error: 'Failed to fetch financial goals' });
    }
  });

  app.post('/api/financial/goals', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const goalData = { ...req.body, userId };
      const goal = await storage.createFinancialGoal(goalData);
      res.json(goal);
    } catch (error) {
      console.error('Error creating financial goal:', error);
      res.status(400).json({ error: 'Failed to create financial goal' });
    }
  });

  app.put('/api/financial/goals/:id', attachUser, async (req: any, res) => {
    try {
      const { id } = req.params;
      const goal = await storage.updateFinancialGoal(id, req.body);
      res.json(goal);
    } catch (error) {
      console.error('Error updating financial goal:', error);
      res.status(400).json({ error: 'Failed to update financial goal' });
    }
  });

  app.delete('/api/financial/goals/:id', attachUser, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteFinancialGoal(id);
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting financial goal:', error);
      res.status(400).json({ error: 'Failed to delete financial goal' });
    }
  });

  // Investment Portfolios
  app.get('/api/financial/portfolios', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const portfolios = await storage.getInvestmentPortfolios(userId);
      res.json(portfolios);
    } catch (error) {
      console.error('Error fetching investment portfolios:', error);
      res.status(500).json({ error: 'Failed to fetch investment portfolios' });
    }
  });

  app.post('/api/financial/portfolios', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const portfolioData = { ...req.body, userId };
      const portfolio = await storage.createInvestmentPortfolio(portfolioData);
      res.json(portfolio);
    } catch (error) {
      console.error('Error creating investment portfolio:', error);
      res.status(400).json({ error: 'Failed to create investment portfolio' });
    }
  });

  app.put('/api/financial/portfolios/:id', attachUser, async (req: any, res) => {
    try {
      const { id } = req.params;
      const portfolio = await storage.updateInvestmentPortfolio(id, req.body);
      res.json(portfolio);
    } catch (error) {
      console.error('Error updating investment portfolio:', error);
      res.status(400).json({ error: 'Failed to update investment portfolio' });
    }
  });

  app.delete('/api/financial/portfolios/:id', attachUser, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteInvestmentPortfolio(id);
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting investment portfolio:', error);
      res.status(400).json({ error: 'Failed to delete investment portfolio' });
    }
  });

  // Investments
  app.get('/api/financial/investments/:portfolioId', attachUser, async (req: any, res) => {
    try {
      const { portfolioId } = req.params;
      const investments = await storage.getInvestments(portfolioId);
      res.json(investments);
    } catch (error) {
      console.error('Error fetching investments:', error);
      res.status(500).json({ error: 'Failed to fetch investments' });
    }
  });

  app.post('/api/financial/investments', attachUser, async (req: any, res) => {
    try {
      const investment = await storage.createInvestment(req.body);
      res.json(investment);
    } catch (error) {
      console.error('Error creating investment:', error);
      res.status(400).json({ error: 'Failed to create investment' });
    }
  });

  app.put('/api/financial/investments/:id', attachUser, async (req: any, res) => {
    try {
      const { id } = req.params;
      const investment = await storage.updateInvestment(id, req.body);
      res.json(investment);
    } catch (error) {
      console.error('Error updating investment:', error);
      res.status(400).json({ error: 'Failed to update investment' });
    }
  });

  app.delete('/api/financial/investments/:id', attachUser, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteInvestment(id);
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting investment:', error);
      res.status(400).json({ error: 'Failed to delete investment' });
    }
  });

  // Financial Statistics
  app.get('/api/financial/stats/:month', attachUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { month } = req.params;
      const stats = await storage.getFinancialStats(userId, month);
      res.json(stats);
    } catch (error) {
      console.error('Error fetching financial stats:', error);
      res.status(500).json({ error: 'Failed to fetch financial stats' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
