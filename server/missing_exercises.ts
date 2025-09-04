// ADDING MISSING UNIQUE EXERCISES FROM CATEGORIZED LIST
import { storage } from "./storage";

export async function addMissingCategorizedExercises() {
  try {
    console.log('🎯 Adding missing unique exercises from categorized list!');
    
    // Get categories
    const allCategories = await storage.getExerciseCategories();
    const strengthCat = allCategories.find(c => c.name === 'Strength Training')?.id;
    const cardioCat = allCategories.find(c => c.name === 'Cardio')?.id;
    const functionalCat = allCategories.find(c => c.name === 'Functional')?.id;
    const flexibilityCat = allCategories.find(c => c.name === 'Flexibility')?.id;
    const olympicCat = allCategories.find(c => c.name === 'Olympic Lifting')?.id;
    const powerliftingCat = allCategories.find(c => c.name === 'Powerlifting')?.id;

    // MISSING UNIQUE EXERCISES FROM CATEGORIZED LIST
    const missingExercises = [
      
      // ===== STRENGTH TRAINING ADDITIONS =====
      {
        name: 'Trap Bar Deadlift',
        description: 'Deadlift using hexagonal trap bar for better positioning.',
        categoryId: strengthCat,
        muscleGroups: ['legs', 'back', 'traps'],
        equipment: ['trap-bar', 'plates'],
        difficulty: 'intermediate',
        instructions: '1. Step inside trap bar\n2. Grip handles at sides\n3. Stand up with straight back\n4. Lower with control\n5. More natural grip position',
        videoUrl: 'https://www.youtube.com/watch?v=2gd2UrzakVs',
        caloriesPerMinute: 11,
        isCardio: false,
        tags: ['trap-bar', 'deadlift', 'grip-friendly']
      },
      {
        name: 'Safety Bar Squat',
        description: 'Squat using safety squat bar with padded yoke.',
        categoryId: strengthCat,
        muscleGroups: ['quads', 'glutes', 'core'],
        equipment: ['safety-bar', 'squat-rack'],
        difficulty: 'intermediate',
        instructions: '1. Rest bar on padded yoke\n2. Hold handles for stability\n3. Squat down maintaining posture\n4. Drive up through heels\n5. Easier on shoulders',
        videoUrl: 'https://www.youtube.com/watch?v=WJX_A8sGz78',
        caloriesPerMinute: 10,
        isCardio: false,
        tags: ['safety-bar', 'squat', 'shoulder-friendly']
      },
      {
        name: 'Weighted Pull-Ups',
        description: 'Pull-ups with additional weight for strength.',
        categoryId: strengthCat,
        muscleGroups: ['back', 'biceps', 'core'],
        equipment: ['pull-up-bar', 'weight-belt'],
        difficulty: 'advanced',
        instructions: '1. Attach weight to belt\n2. Hang from bar with wide grip\n3. Pull chest to bar\n4. Lower with control\n5. Build serious back strength',
        videoUrl: 'https://www.youtube.com/watch?v=tAZaHzd6qAY',
        caloriesPerMinute: 8,
        isCardio: false,
        tags: ['weighted', 'pull-ups', 'advanced']
      },

      // ===== FUNCTIONAL TRAINING ADDITIONS =====
      {
        name: 'TRX Rows',
        description: 'Suspension trainer rowing exercise.',
        categoryId: functionalCat,
        muscleGroups: ['back', 'biceps', 'core'],
        equipment: ['trx'],
        difficulty: 'beginner',
        instructions: '1. Lean back holding TRX handles\n2. Keep body straight\n3. Pull chest to handles\n4. Control the return\n5. Adjust angle for difficulty',
        videoUrl: 'https://www.youtube.com/watch?v=8dBouMCOQ9c',
        caloriesPerMinute: 6,
        isCardio: false,
        tags: ['trx', 'suspension', 'bodyweight']
      },
      {
        name: 'TRX Push-Ups',
        description: 'Unstable push-ups using suspension trainer.',
        categoryId: functionalCat,
        muscleGroups: ['chest', 'triceps', 'core'],
        equipment: ['trx'],
        difficulty: 'intermediate',
        instructions: '1. Feet in TRX straps\n2. Hands on ground in push-up position\n3. Push up with unstable feet\n4. Extra core engagement\n5. Control the movement',
        videoUrl: 'https://www.youtube.com/watch?v=tH5P5vMpYT8',
        caloriesPerMinute: 7,
        isCardio: false,
        tags: ['trx', 'push-up', 'unstable']
      },
      {
        name: 'Weighted Step-Ups',
        description: 'Step-up exercise with added weight.',
        categoryId: functionalCat,
        muscleGroups: ['quads', 'glutes', 'core'],
        equipment: ['step', 'dumbbells'],
        difficulty: 'intermediate',
        instructions: '1. Hold weights at sides\n2. Step fully onto platform\n3. Drive through heel\n4. Step down with control\n5. Alternate legs',
        videoUrl: 'https://www.youtube.com/watch?v=dQqApCGd5Ss',
        caloriesPerMinute: 8,
        isCardio: false,
        tags: ['weighted', 'step-up', 'unilateral']
      },

      // ===== FLEXIBILITY ADDITIONS =====
      {
        name: 'Dynamic Leg Swings',
        description: 'Moving leg swings for hip mobility.',
        categoryId: flexibilityCat,
        muscleGroups: ['hips', 'hamstrings', 'hip-flexors'],
        equipment: ['wall'],
        difficulty: 'beginner',
        instructions: '1. Hold wall for support\n2. Swing leg forward and back\n3. Control the movement\n4. 10-15 swings each direction\n5. Switch legs',
        videoUrl: 'https://www.youtube.com/watch?v=zPLPMzHeEUw',
        caloriesPerMinute: 3,
        isCardio: false,
        tags: ['dynamic', 'leg-swings', 'hip-mobility']
      },
      {
        name: 'Arm Circles',
        description: 'Dynamic shoulder mobility exercise.',
        categoryId: flexibilityCat,
        muscleGroups: ['shoulders'],
        equipment: ['none'],
        difficulty: 'beginner',
        instructions: '1. Extend arms out to sides\n2. Make small circles forward\n3. Gradually increase size\n4. Reverse direction\n5. Great warm-up movement',
        videoUrl: 'https://www.youtube.com/watch?v=SpYI-6A8mso',
        caloriesPerMinute: 2,
        isCardio: false,
        tags: ['dynamic', 'shoulders', 'warm-up']
      },
      {
        name: 'Hip Openers',
        description: 'Dynamic hip opening movements.',
        categoryId: flexibilityCat,
        muscleGroups: ['hips', 'groin'],
        equipment: ['none'],
        difficulty: 'beginner',
        instructions: '1. Stand with feet wide\n2. Lift knee up and out\n3. Make circles with knee\n4. Open and close hips\n5. Both directions',
        videoUrl: 'https://www.youtube.com/watch?v=mRs3W3g7ykk',
        caloriesPerMinute: 3,
        isCardio: false,
        tags: ['dynamic', 'hip-opener', 'mobility']
      },
      {
        name: 'Pilates Hundred',
        description: 'Classic Pilates core exercise.',
        categoryId: flexibilityCat,
        muscleGroups: ['core', 'hip-flexors'],
        equipment: ['mat'],
        difficulty: 'intermediate',
        instructions: '1. Lie on back, legs at 90 degrees\n2. Lift head and shoulders up\n3. Pump arms up and down\n4. Breathe in for 5, out for 5\n5. Continue for 100 pumps',
        videoUrl: 'https://www.youtube.com/watch?v=50kH47ZztHs',
        caloriesPerMinute: 4,
        isCardio: false,
        tags: ['pilates', 'core', 'breathing']
      },
      {
        name: 'Child\'s Pose',
        description: 'Restorative yoga pose for relaxation.',
        categoryId: flexibilityCat,
        muscleGroups: ['back', 'hips', 'shoulders'],
        equipment: ['mat'],
        difficulty: 'beginner',
        instructions: '1. Kneel on mat\n2. Sit back on heels\n3. Fold forward extending arms\n4. Rest forehead on ground\n5. Breathe deeply and relax',
        videoUrl: 'https://www.youtube.com/watch?v=mDBYI8RZ1qs',
        caloriesPerMinute: 1,
        isCardio: false,
        tags: ['yoga', 'restorative', 'relaxation']
      },
      {
        name: 'Seated Forward Fold',
        description: 'Seated hamstring and back stretch.',
        categoryId: flexibilityCat,
        muscleGroups: ['hamstrings', 'back', 'calves'],
        equipment: ['mat'],
        difficulty: 'beginner',
        instructions: '1. Sit with legs straight\n2. Reach forward toward toes\n3. Keep spine long\n4. Breathe into the stretch\n5. Hold for 30-60 seconds',
        videoUrl: 'https://www.youtube.com/watch?v=Xe_6pkEYv-Q',
        caloriesPerMinute: 2,
        isCardio: false,
        tags: ['seated', 'forward-fold', 'hamstrings']
      },
      {
        name: 'Side Bends',
        description: 'Standing lateral spine stretch.',
        categoryId: flexibilityCat,
        muscleGroups: ['obliques', 'spine'],
        equipment: ['none'],
        difficulty: 'beginner',
        instructions: '1. Stand with feet hip-width\n2. Raise one arm overhead\n3. Bend to opposite side\n4. Feel stretch along side\n5. Return and switch sides',
        videoUrl: 'https://www.youtube.com/watch?v=4l1L9O1xmKQ',
        caloriesPerMinute: 2,
        isCardio: false,
        tags: ['side-bend', 'lateral', 'spine']
      },
      {
        name: 'Bridge Pose',
        description: 'Back extension and hip flexor stretch.',
        categoryId: flexibilityCat,
        muscleGroups: ['glutes', 'back', 'hip-flexors'],
        equipment: ['mat'],
        difficulty: 'beginner',
        instructions: '1. Lie on back, knees bent\n2. Lift hips to ceiling\n3. Squeeze glutes at top\n4. Hold for 15-30 seconds\n5. Lower slowly',
        videoUrl: 'https://www.youtube.com/watch?v=R3n26YWBYzs',
        caloriesPerMinute: 3,
        isCardio: false,
        tags: ['bridge', 'glutes', 'back-extension']
      },

      // ===== OLYMPIC LIFTING ADDITIONS =====
      {
        name: 'Overhead Squat',
        description: 'Squat with weight held overhead for stability.',
        categoryId: olympicCat,
        muscleGroups: ['legs', 'shoulders', 'core'],
        equipment: ['barbell', 'plates'],
        difficulty: 'advanced',
        instructions: '1. Hold bar overhead with wide grip\n2. Squat down keeping bar overhead\n3. Requires great mobility\n4. Drive up maintaining position\n5. Ultimate stability challenge',
        videoUrl: 'https://www.youtube.com/watch?v=pn8wEpx8bpI',
        caloriesPerMinute: 9,
        isCardio: false,
        tags: ['overhead', 'squat', 'stability']
      },
      {
        name: 'Snatch Pull',
        description: 'Pull portion of snatch movement.',
        categoryId: olympicCat,
        muscleGroups: ['back', 'traps', 'legs'],
        equipment: ['barbell', 'plates'],
        difficulty: 'advanced',
        instructions: '1. Wide snatch grip\n2. Pull bar explosively to chest\n3. Triple extension of hips\n4. Focus on bar speed\n5. Don\'t catch overhead',
        videoUrl: 'https://www.youtube.com/watch?v=D8b-h4K9nq8',
        caloriesPerMinute: 10,
        isCardio: false,
        tags: ['snatch', 'pull', 'explosive']
      },
      {
        name: 'Clean Pull',
        description: 'Pull portion of clean movement.',
        categoryId: olympicCat,
        muscleGroups: ['back', 'traps', 'legs'],
        equipment: ['barbell', 'plates'],
        difficulty: 'intermediate',
        instructions: '1. Clean width grip\n2. Pull bar explosively up\n3. Shrug at top\n4. Fast elbows under\n5. Don\'t catch on shoulders',
        videoUrl: 'https://www.youtube.com/watch?v=4Bz3emdHuRU',
        caloriesPerMinute: 10,
        isCardio: false,
        tags: ['clean', 'pull', 'explosive']
      },

      // ===== POWERLIFTING ADDITIONS =====
      {
        name: 'Block Pulls',
        description: 'Partial deadlift from elevated blocks.',
        categoryId: powerliftingCat,
        muscleGroups: ['back', 'traps', 'glutes'],
        equipment: ['barbell', 'blocks', 'plates'],
        difficulty: 'intermediate',
        instructions: '1. Set blocks at knee height\n2. Deadlift from elevated position\n3. Focus on lockout strength\n4. Overload top portion\n5. Great for sticking points',
        videoUrl: 'https://www.youtube.com/watch?v=ZWUcHKAj_tc',
        caloriesPerMinute: 9,
        isCardio: false,
        tags: ['block', 'partial', 'lockout']
      }
    ];

    // Insert all missing exercises
    for (const exercise of missingExercises) {
      try {
        await storage.createExercise(exercise);
      } catch (error) {
        console.log('Exercise already exists:', exercise.name);
      }
    }

    console.log('✅ Missing exercises from categorized list added!');
    console.log(`Added ${missingExercises.length} new unique exercises!`);
    
    // Get final count
    const allExercises = await storage.getExercises();
    console.log(`🎯 Total exercises now: ${allExercises.length}`);
    
  } catch (error) {
    console.error('Error adding missing exercises:', error);
  }
}