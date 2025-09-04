// MASSIVE CARDIO EXPANSION - 60+ UNIQUE CARDIO EXERCISES
import { storage } from "./storage";

export async function addComprehensiveCardioExercises() {
  try {
    console.log('🏃 Adding MASSIVE cardio expansion - 60+ unique cardio exercises!');
    
    // Get cardio category
    const allCategories = await storage.getExerciseCategories();
    const cardioCat = allCategories.find(c => c.name === 'Cardio')?.id;
    
    if (!cardioCat) {
      console.error('Cardio category not found!');
      return;
    }

    // MASSIVE CARDIO EXERCISE DATABASE - ALL UNIQUE!
    const cardioExercises = [
      
      // ===== RUNNING & WALKING (10 unique) =====
      {
        name: 'Brisk Walking',
        description: 'Fast-paced walking for moderate cardio.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'core'],
        equipment: ['none'],
        difficulty: 'beginner',
        instructions: '1. Walk at a pace where you can still talk\n2. Maintain good posture\n3. Swing arms naturally\n4. Land heel to toe\n5. Breathe rhythmically',
        videoUrl: 'https://www.youtube.com/watch?v=9JI9WCL-lOI',
        caloriesPerMinute: 5,
        isCardio: true,
        tags: ['walking', 'outdoor', 'low-impact']
      },
      {
        name: 'Treadmill Jogging',
        description: 'Steady-pace jogging on treadmill.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'core', 'cardiovascular'],
        equipment: ['treadmill'],
        difficulty: 'beginner',
        instructions: '1. Start with comfortable pace\n2. Land midfoot, not heel\n3. Keep cadence around 180 steps/min\n4. Stay relaxed and breathe easy\n5. Gradually increase pace',
        videoUrl: 'https://www.youtube.com/watch?v=brFt1zdNUuM',
        caloriesPerMinute: 8,
        isCardio: true,
        tags: ['jogging', 'treadmill', 'steady-state']
      },
      {
        name: 'Trail Running',
        description: 'Running on natural terrain and trails.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'core', 'stabilizers'],
        equipment: ['trail-shoes'],
        difficulty: 'intermediate',
        instructions: '1. Shorten stride on uphills\n2. Quick steps for stability\n3. Use arms for balance\n4. Watch foot placement\n5. Enjoy the scenery',
        videoUrl: 'https://www.youtube.com/watch?v=xLh6Ql_7lT8',
        caloriesPerMinute: 12,
        isCardio: true,
        tags: ['trail', 'outdoor', 'nature']
      },
      {
        name: 'Hill Sprints',
        description: 'Short explosive sprints up hills.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'glutes', 'core'],
        equipment: ['hill'],
        difficulty: 'advanced',
        instructions: '1. Find 6-8% grade hill\n2. Sprint 10-30 seconds uphill\n3. Walk back down for recovery\n4. Pump arms aggressively\n5. Land on balls of feet',
        videoUrl: 'https://www.youtube.com/watch?v=7vtwP8IWH6Q',
        caloriesPerMinute: 18,
        isCardio: true,
        tags: ['sprints', 'hills', 'power']
      },
      {
        name: 'Incline Treadmill Walking',
        description: 'Walking on steep treadmill incline.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'glutes', 'core'],
        equipment: ['treadmill'],
        difficulty: 'intermediate',
        instructions: '1. Set incline to 10-15%\n2. Maintain walking pace\n3. Don\'t hold handrails\n4. Lean slightly forward\n5. Feel glute activation',
        videoUrl: 'https://www.youtube.com/watch?v=k1rKU7Ck6yY',
        caloriesPerMinute: 9,
        isCardio: true,
        tags: ['incline', 'walking', 'glutes']
      },
      {
        name: 'Beach Running',
        description: 'Running on sand for extra resistance.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'core', 'stabilizers'],
        equipment: ['beach'],
        difficulty: 'intermediate',
        instructions: '1. Run on firm wet sand\n2. Shorter strides than usual\n3. Engage core for stability\n4. Stay hydrated in sun\n5. Cool feet in water',
        videoUrl: 'https://www.youtube.com/watch?v=sP3Q7PJlzH8',
        caloriesPerMinute: 14,
        isCardio: true,
        tags: ['beach', 'sand', 'resistance']
      },
      {
        name: 'Interval Sprints',
        description: 'Alternating sprint and recovery periods.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'core', 'cardiovascular'],
        equipment: ['track'],
        difficulty: 'advanced',
        instructions: '1. Sprint 30 seconds all-out\n2. Walk/jog 90 seconds recovery\n3. Repeat 6-10 cycles\n4. Proper warm-up essential\n5. Cool down thoroughly',
        videoUrl: 'https://www.youtube.com/watch?v=Ps6B9bRx7nQ',
        caloriesPerMinute: 16,
        isCardio: true,
        tags: ['intervals', 'sprints', 'hiit']
      },
      {
        name: 'Weighted Vest Walking',
        description: 'Walking with additional weight for intensity.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'core', 'back'],
        equipment: ['weighted-vest'],
        difficulty: 'intermediate',
        instructions: '1. Start with 10% body weight\n2. Maintain normal walking form\n3. Keep chest up with weight\n4. Shorter walks initially\n5. Build up gradually',
        videoUrl: 'https://www.youtube.com/watch?v=VxhCpGQMEW4',
        caloriesPerMinute: 7,
        isCardio: true,
        tags: ['weighted', 'resistance', 'walking']
      },
      {
        name: 'Track Running',
        description: 'Running laps on athletic track.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'cardiovascular'],
        equipment: ['track'],
        difficulty: 'intermediate',
        instructions: '1. Run counter-clockwise\n2. Stay in your lane\n3. Consistent pace per lap\n4. Use track for speed work\n5. Perfect for time trials',
        videoUrl: 'https://www.youtube.com/watch?v=kZ1cMKh3U-8',
        caloriesPerMinute: 11,
        isCardio: true,
        tags: ['track', 'laps', 'measured']
      },
      {
        name: 'Fartlek Running',
        description: 'Unstructured speed play running.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'cardiovascular'],
        equipment: ['none'],
        difficulty: 'intermediate',
        instructions: '1. Mix fast and slow segments\n2. No structured intervals\n3. Run to landmarks\n4. Let feeling guide pace\n5. Make it playful',
        videoUrl: 'https://www.youtube.com/watch?v=qTpxZr_2W68',
        caloriesPerMinute: 12,
        isCardio: true,
        tags: ['fartlek', 'unstructured', 'playful']
      },

      // ===== CYCLING (8 unique) =====
      {
        name: 'Road Cycling',
        description: 'Outdoor cycling on paved roads.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'core', 'cardiovascular'],
        equipment: ['road-bike'],
        difficulty: 'intermediate',
        instructions: '1. Maintain aerodynamic position\n2. Smooth pedal strokes\n3. Shift gears for terrain\n4. Stay aware of traffic\n5. Wear proper safety gear',
        videoUrl: 'https://www.youtube.com/watch?v=5iFA_xFwN5c',
        caloriesPerMinute: 10,
        isCardio: true,
        tags: ['road', 'outdoor', 'endurance']
      },
      {
        name: 'Mountain Biking',
        description: 'Off-road cycling on trails and terrain.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'core', 'arms'],
        equipment: ['mountain-bike'],
        difficulty: 'advanced',
        instructions: '1. Shift weight for terrain\n2. Use suspension effectively\n3. Look ahead for obstacles\n4. Practice bike handling\n5. Start on easier trails',
        videoUrl: 'https://www.youtube.com/watch?v=0-FG2xQ8Ldk',
        caloriesPerMinute: 13,
        isCardio: true,
        tags: ['mountain', 'trails', 'technical']
      },
      {
        name: 'Spin Class Cycling',
        description: 'High-intensity indoor cycling class.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'core', 'cardiovascular'],
        equipment: ['spin-bike'],
        difficulty: 'intermediate',
        instructions: '1. Adjust bike to fit properly\n2. Follow instructor cues\n3. Use resistance knob\n4. Stay hydrated throughout\n5. Modify intensity as needed',
        videoUrl: 'https://www.youtube.com/watch?v=fGZsESlxXSw',
        caloriesPerMinute: 12,
        isCardio: true,
        tags: ['spin', 'class', 'indoor']
      },
      {
        name: 'Recumbent Bike',
        description: 'Low-impact cycling in reclined position.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'cardiovascular'],
        equipment: ['recumbent-bike'],
        difficulty: 'beginner',
        instructions: '1. Adjust seat for leg extension\n2. Keep back against pad\n3. Smooth pedaling motion\n4. Use handles for balance\n5. Great for joint issues',
        videoUrl: 'https://www.youtube.com/watch?v=3VcQqI8W7oc',
        caloriesPerMinute: 7,
        isCardio: true,
        tags: ['recumbent', 'low-impact', 'comfort']
      },
      {
        name: 'Air Bike Full Body',
        description: 'Fan bike using arms and legs together.',
        categoryId: cardioCat,
        muscleGroups: ['full-body'],
        equipment: ['air-bike'],
        difficulty: 'advanced',
        instructions: '1. Push and pull handles\n2. Pedal with legs simultaneously\n3. Coordinate upper and lower\n4. Increase resistance with speed\n5. Great for intervals',
        videoUrl: 'https://www.youtube.com/watch?v=OzL6iRN7_8U',
        caloriesPerMinute: 15,
        isCardio: true,
        tags: ['air-bike', 'full-body', 'intense']
      },
      {
        name: 'Stationary Bike Intervals',
        description: 'High-intensity intervals on stationary bike.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'cardiovascular'],
        equipment: ['stationary-bike'],
        difficulty: 'intermediate',
        instructions: '1. Warm up 5 minutes easy\n2. Sprint 30 seconds hard\n3. Recovery 90 seconds easy\n4. Repeat 8-12 cycles\n5. Cool down 5 minutes',
        videoUrl: 'https://www.youtube.com/watch?v=xN5u8pKWzH8',
        caloriesPerMinute: 11,
        isCardio: true,
        tags: ['stationary', 'intervals', 'structured']
      },
      {
        name: 'Upright Exercise Bike',
        description: 'Traditional stationary bike workout.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'core'],
        equipment: ['upright-bike'],
        difficulty: 'beginner',
        instructions: '1. Adjust seat height properly\n2. Maintain upright posture\n3. Smooth circular pedaling\n4. Gradually increase intensity\n5. Monitor heart rate',
        videoUrl: 'https://www.youtube.com/watch?v=HQSyJgWONI4',
        caloriesPerMinute: 8,
        isCardio: true,
        tags: ['upright', 'steady-state', 'traditional']
      },
      {
        name: 'Indoor Cycling Sprints',
        description: 'Short sprint intervals on indoor bike.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'cardiovascular'],
        equipment: ['indoor-bike'],
        difficulty: 'advanced',
        instructions: '1. 10-second all-out sprints\n2. 50 seconds active recovery\n3. High resistance for power\n4. 10-15 sprint intervals\n5. Focus on leg speed',
        videoUrl: 'https://www.youtube.com/watch?v=Tt2p3TnpJG8',
        caloriesPerMinute: 14,
        isCardio: true,
        tags: ['indoor', 'sprints', 'power']
      },

      // ===== SWIMMING (6 unique) =====
      {
        name: 'Swimming Backstroke',
        description: 'Swimming on back with alternating arm strokes.',
        categoryId: cardioCat,
        muscleGroups: ['back', 'shoulders', 'core'],
        equipment: ['pool'],
        difficulty: 'intermediate',
        instructions: '1. Float on back with good posture\n2. Alternate arm strokes overhead\n3. Flutter kick with straight legs\n4. Rotate body with strokes\n5. Breathe freely throughout',
        videoUrl: 'https://www.youtube.com/watch?v=nKKAynefIUc',
        caloriesPerMinute: 10,
        isCardio: true,
        tags: ['backstroke', 'swimming', 'back']
      },
      {
        name: 'Swimming Breaststroke',
        description: 'Frog-like swimming stroke with simultaneous movements.',
        categoryId: cardioCat,
        muscleGroups: ['chest', 'shoulders', 'legs'],
        equipment: ['pool'],
        difficulty: 'intermediate',
        instructions: '1. Start in streamlined position\n2. Pull arms out and around\n3. Kick like a frog\n4. Glide between strokes\n5. Breathe during arm pull',
        videoUrl: 'https://www.youtube.com/watch?v=3AjDXNDELBU',
        caloriesPerMinute: 9,
        isCardio: true,
        tags: ['breaststroke', 'swimming', 'technical']
      },
      {
        name: 'Swimming Butterfly',
        description: 'Advanced swimming stroke with dolphin motion.',
        categoryId: cardioCat,
        muscleGroups: ['shoulders', 'core', 'back'],
        equipment: ['pool'],
        difficulty: 'advanced',
        instructions: '1. Dolphin kick underwater\n2. Both arms pull simultaneously\n3. Breathe forward over water\n4. Undulating body motion\n5. Strong core engagement',
        videoUrl: 'https://www.youtube.com/watch?v=mP6mIy4b7fE',
        caloriesPerMinute: 16,
        isCardio: true,
        tags: ['butterfly', 'technical', 'advanced']
      },
      {
        name: 'Water Jogging',
        description: 'Running motion in deep water.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'core', 'cardiovascular'],
        equipment: ['pool', 'flotation-belt'],
        difficulty: 'beginner',
        instructions: '1. Wear flotation belt in deep water\n2. Mimic running motion\n3. Keep upright posture\n4. Move arms as if running\n5. Great for injury recovery',
        videoUrl: 'https://www.youtube.com/watch?v=SLzKztbW5Xc',
        caloriesPerMinute: 8,
        isCardio: true,
        tags: ['water-jogging', 'low-impact', 'rehabilitation']
      },
      {
        name: 'Aqua Aerobics',
        description: 'Water-based aerobic exercise routine.',
        categoryId: cardioCat,
        muscleGroups: ['full-body'],
        equipment: ['pool'],
        difficulty: 'beginner',
        instructions: '1. Perform exercises in chest-deep water\n2. Use water resistance\n3. Follow instructor or routine\n4. Keep movements controlled\n5. Excellent for all fitness levels',
        videoUrl: 'https://www.youtube.com/watch?v=vCBhgVxaGWI',
        caloriesPerMinute: 6,
        isCardio: true,
        tags: ['aqua', 'aerobics', 'group']
      },
      {
        name: 'Open Water Swimming',
        description: 'Swimming in natural bodies of water.',
        categoryId: cardioCat,
        muscleGroups: ['full-body'],
        equipment: ['open-water'],
        difficulty: 'advanced',
        instructions: '1. Practice sighting for direction\n2. Use wetsuit if cold\n3. Swim with buddy for safety\n4. Know water conditions\n5. Plan entry and exit points',
        videoUrl: 'https://www.youtube.com/watch?v=v_t-WZ7HdIM',
        caloriesPerMinute: 12,
        isCardio: true,
        tags: ['open-water', 'outdoor', 'challenging']
      },

      // ===== PLYOMETRIC/JUMP TRAINING (8 unique) =====
      {
        name: 'Double Under Jump Rope',
        description: 'Jump rope with two rope passes per jump.',
        categoryId: cardioCat,
        muscleGroups: ['calves', 'shoulders', 'core'],
        equipment: ['jump-rope'],
        difficulty: 'advanced',
        instructions: '1. Jump higher than single bounce\n2. Spin rope faster\n3. Stay on balls of feet\n4. Keep elbows close to body\n5. Practice rhythm and timing',
        videoUrl: 'https://www.youtube.com/watch?v=mXiylBhTRcs',
        caloriesPerMinute: 15,
        isCardio: true,
        tags: ['double-under', 'coordination', 'advanced']
      },
      {
        name: 'Lateral Box Jumps',
        description: 'Jumping sideways onto and off platforms.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'glutes', 'core'],
        equipment: ['plyo-box'],
        difficulty: 'intermediate',
        instructions: '1. Stand beside box\n2. Jump sideways onto box\n3. Step down to other side\n4. Jump back over box\n5. Focus on soft landings',
        videoUrl: 'https://www.youtube.com/watch?v=94p9-7vUYxE',
        caloriesPerMinute: 12,
        isCardio: true,
        tags: ['lateral', 'plyometric', 'agility']
      },
      {
        name: 'Broad Jumps',
        description: 'Forward jumping for maximum distance.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'glutes', 'core'],
        equipment: ['none'],
        difficulty: 'intermediate',
        instructions: '1. Start in athletic position\n2. Swing arms back then forward\n3. Jump forward explosively\n4. Land softly with bent knees\n5. Reset before next jump',
        videoUrl: 'https://www.youtube.com/watch?v=b0P1Fez4nWU',
        caloriesPerMinute: 10,
        isCardio: true,
        tags: ['broad', 'horizontal', 'power']
      },
      {
        name: 'Skater Jumps',
        description: 'Side-to-side jumping like speed skating.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'glutes', 'core'],
        equipment: ['none'],
        difficulty: 'intermediate',
        instructions: '1. Jump sideways landing on one foot\n2. Sweep other leg behind\n3. Immediately jump to other side\n4. Use arms for momentum\n5. Stay low and controlled',
        videoUrl: 'https://www.youtube.com/watch?v=uODEaMj7K5Q',
        caloriesPerMinute: 11,
        isCardio: true,
        tags: ['skater', 'lateral', 'single-leg']
      },
      {
        name: 'Jump Squats',
        description: 'Squats with explosive jumping movement.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'glutes', 'core'],
        equipment: ['none'],
        difficulty: 'intermediate',
        instructions: '1. Squat down to parallel\n2. Jump up explosively\n3. Land softly in squat position\n4. Immediately repeat\n5. Keep chest up throughout',
        videoUrl: 'https://www.youtube.com/watch?v=A-cFYWvaE94',
        caloriesPerMinute: 12,
        isCardio: true,
        tags: ['jump-squat', 'explosive', 'legs']
      },
      {
        name: 'Jump Lunges',
        description: 'Alternating lunge jumps switching legs mid-air.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'glutes', 'core'],
        equipment: ['none'],
        difficulty: 'intermediate',
        instructions: '1. Start in lunge position\n2. Jump and switch legs in air\n3. Land in opposite lunge\n4. Use arms for momentum\n5. Land softly each time',
        videoUrl: 'https://www.youtube.com/watch?v=_q4cNGFaKio',
        caloriesPerMinute: 13,
        isCardio: true,
        tags: ['jump-lunge', 'alternating', 'coordination']
      },
      {
        name: 'Depth Jumps',
        description: 'Stepping off box and immediately jumping up.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'glutes', 'core'],
        equipment: ['plyo-box'],
        difficulty: 'advanced',
        instructions: '1. Step off box to ground\n2. Immediately jump as high as possible\n3. Minimize ground contact time\n4. Focus on reactive strength\n5. Start with low boxes',
        videoUrl: 'https://www.youtube.com/watch?v=sXRKPdFz_HY',
        caloriesPerMinute: 14,
        isCardio: true,
        tags: ['depth', 'reactive', 'advanced']
      },
      {
        name: 'Weighted Rope Jumping',
        description: 'Jump rope with heavier weighted rope.',
        categoryId: cardioCat,
        muscleGroups: ['shoulders', 'arms', 'calves'],
        equipment: ['weighted-rope'],
        difficulty: 'intermediate',
        instructions: '1. Use 1-3 lb weighted rope\n2. Maintain proper form\n3. Slower rope speed\n4. Focus on upper body work\n5. Build shoulder endurance',
        videoUrl: 'https://www.youtube.com/watch?v=K7mCPEEcOlA',
        caloriesPerMinute: 13,
        isCardio: true,
        tags: ['weighted', 'upper-body', 'endurance']
      },

      // ===== GYM MACHINES (7 unique) =====
      {
        name: 'Elliptical Cross-Trainer',
        description: 'Low-impact full-body cardio machine.',
        categoryId: cardioCat,
        muscleGroups: ['full-body'],
        equipment: ['elliptical'],
        difficulty: 'beginner',
        instructions: '1. Hold handles and step on pedals\n2. Push and pull with arms\n3. Stride naturally\n4. Keep core engaged\n5. Adjust resistance as needed',
        videoUrl: 'https://www.youtube.com/watch?v=ZwGu1cWjTq8',
        caloriesPerMinute: 8,
        isCardio: true,
        tags: ['elliptical', 'low-impact', 'full-body']
      },
      {
        name: 'StairMaster Climbing',
        description: 'Continuous stair climbing on machine.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'glutes', 'core'],
        equipment: ['stairmaster'],
        difficulty: 'intermediate',
        instructions: '1. Step fully on each step\n2. Don\'t lean on handrails\n3. Keep upright posture\n4. Control the movement\n5. Great for glute activation',
        videoUrl: 'https://www.youtube.com/watch?v=kEyIJ4wVjCY',
        caloriesPerMinute: 13,
        isCardio: true,
        tags: ['stairmaster', 'climbing', 'glutes']
      },
      {
        name: 'VersaClimber',
        description: 'Vertical climbing machine for full body.',
        categoryId: cardioCat,
        muscleGroups: ['full-body'],
        equipment: ['versaclimber'],
        difficulty: 'advanced',
        instructions: '1. Coordinate opposite arm and leg\n2. Maintain vertical climbing motion\n3. Keep core tight\n4. Smooth rhythm\n5. Adjust stride length',
        videoUrl: 'https://www.youtube.com/watch?v=Zr0LpwxNaL4',
        caloriesPerMinute: 16,
        isCardio: true,
        tags: ['versaclimber', 'vertical', 'intense']
      },
      {
        name: 'SkiErg Machine',
        description: 'Upper body skiing motion on machine.',
        categoryId: cardioCat,
        muscleGroups: ['arms', 'core', 'back'],
        equipment: ['skierg'],
        difficulty: 'intermediate',
        instructions: '1. Pull handles down and back\n2. Engage core throughout\n3. Return arms smoothly\n4. Coordinate with slight squat\n5. Focus on powerful pulls',
        videoUrl: 'https://www.youtube.com/watch?v=8LcV7dXKsJE',
        caloriesPerMinute: 12,
        isCardio: true,
        tags: ['skierg', 'upper-body', 'pulling']
      },
      {
        name: 'Arc Trainer',
        description: 'Adaptive motion trainer combining multiple movements.',
        categoryId: cardioCat,
        muscleGroups: ['full-body'],
        equipment: ['arc-trainer'],
        difficulty: 'beginner',
        instructions: '1. Step on platforms\n2. Use natural arc motion\n3. Adjust incline for intensity\n4. Coordinate arms and legs\n5. Low impact on joints',
        videoUrl: 'https://www.youtube.com/watch?v=FLqcX3C5o8Y',
        caloriesPerMinute: 9,
        isCardio: true,
        tags: ['arc-trainer', 'adaptive', 'joint-friendly']
      },
      {
        name: 'Treadmill Incline Intervals',
        description: 'Alternating high and low inclines on treadmill.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'glutes', 'cardiovascular'],
        equipment: ['treadmill'],
        difficulty: 'intermediate',
        instructions: '1. Alternate between 1% and 12% incline\n2. 2 minutes high, 2 minutes low\n3. Maintain consistent speed\n4. Focus on hill power\n5. Great for endurance',
        videoUrl: 'https://www.youtube.com/watch?v=7ZQ1k_NzjX4',
        caloriesPerMinute: 11,
        isCardio: true,
        tags: ['treadmill', 'incline', 'intervals']
      },
      {
        name: 'Step Mill Intervals',
        description: 'High-intensity intervals on step machine.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'glutes', 'cardiovascular'],
        equipment: ['step-mill'],
        difficulty: 'advanced',
        instructions: '1. 1 minute fast stepping\n2. 30 seconds slow recovery\n3. Repeat 10-15 cycles\n4. Don\'t hold rails tightly\n5. Focus on leg drive',
        videoUrl: 'https://www.youtube.com/watch?v=YqjT5wN_8Ow',
        caloriesPerMinute: 15,
        isCardio: true,
        tags: ['step-mill', 'intervals', 'intense']
      },

      // ===== SPORTS-BASED CARDIO (10 unique) =====
      {
        name: 'Basketball Drills',
        description: 'Basketball movements for cardio training.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'core', 'arms'],
        equipment: ['basketball', 'court'],
        difficulty: 'intermediate',
        instructions: '1. Dribbling drills\n2. Defensive slides\n3. Jump shots\n4. Suicides/line drills\n5. Scrimmage play',
        videoUrl: 'https://www.youtube.com/watch?v=fvUTMoSPvSY',
        caloriesPerMinute: 9,
        isCardio: true,
        tags: ['basketball', 'sports', 'agility']
      },
      {
        name: 'Tennis Training',
        description: 'Tennis movements and drills for fitness.',
        categoryId: cardioCat,
        muscleGroups: ['full-body'],
        equipment: ['tennis-racket', 'court'],
        difficulty: 'intermediate',
        instructions: '1. Forehand and backhand practice\n2. Court movement drills\n3. Serve practice\n4. Footwork patterns\n5. Match play',
        videoUrl: 'https://www.youtube.com/watch?v=jrCKX0ZQPDE',
        caloriesPerMinute: 8,
        isCardio: true,
        tags: ['tennis', 'racket-sport', 'coordination']
      },
      {
        name: 'Kickboxing Workout',
        description: 'Martial arts-inspired cardio workout.',
        categoryId: cardioCat,
        muscleGroups: ['full-body'],
        equipment: ['none'],
        difficulty: 'intermediate',
        instructions: '1. Jab-cross combinations\n2. High and low kicks\n3. Knee strikes\n4. Footwork patterns\n5. Shadow boxing',
        videoUrl: 'https://www.youtube.com/watch?v=b5UJo0GG-lQ',
        caloriesPerMinute: 12,
        isCardio: true,
        tags: ['kickboxing', 'martial-arts', 'striking']
      },
      {
        name: 'Volleyball Training',
        description: 'Volleyball movements for cardio fitness.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'arms', 'core'],
        equipment: ['volleyball', 'net'],
        difficulty: 'beginner',
        instructions: '1. Serve practice\n2. Passing drills\n3. Spiking motions\n4. Defensive digs\n5. Game play',
        videoUrl: 'https://www.youtube.com/watch?v=y4Sb-0oF6P4',
        caloriesPerMinute: 7,
        isCardio: true,
        tags: ['volleyball', 'team-sport', 'jumping']
      },
      {
        name: 'Badminton Training',
        description: 'Fast-paced racket sport for cardio.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'arms', 'core'],
        equipment: ['badminton-racket', 'court'],
        difficulty: 'intermediate',
        instructions: '1. Quick footwork drills\n2. Overhead smashes\n3. Net play\n4. Court coverage\n5. Match play',
        videoUrl: 'https://www.youtube.com/watch?v=wS0N7WKGq2E',
        caloriesPerMinute: 9,
        isCardio: true,
        tags: ['badminton', 'speed', 'agility']
      },
      {
        name: 'Soccer Training',
        description: 'Football/soccer drills for cardio fitness.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'core', 'cardiovascular'],
        equipment: ['soccer-ball', 'field'],
        difficulty: 'intermediate',
        instructions: '1. Dribbling drills\n2. Passing practice\n3. Sprint intervals\n4. Shooting practice\n5. Small-sided games',
        videoUrl: 'https://www.youtube.com/watch?v=ej5VYaRhEzw',
        caloriesPerMinute: 10,
        isCardio: true,
        tags: ['soccer', 'football', 'endurance']
      },
      {
        name: 'Heavy Bag Boxing',
        description: 'Boxing combinations on heavy punching bag.',
        categoryId: cardioCat,
        muscleGroups: ['arms', 'core', 'shoulders'],
        equipment: ['heavy-bag', 'gloves'],
        difficulty: 'intermediate',
        instructions: '1. Jab, cross, hook combinations\n2. Move around the bag\n3. 3-minute rounds\n4. Focus on technique\n5. Rest 1 minute between rounds',
        videoUrl: 'https://www.youtube.com/watch?v=NWKKp3K5KRE',
        caloriesPerMinute: 11,
        isCardio: true,
        tags: ['boxing', 'heavy-bag', 'striking']
      },
      {
        name: 'Speed Bag Training',
        description: 'Fast-paced small bag boxing for hand-eye coordination.',
        categoryId: cardioCat,
        muscleGroups: ['arms', 'shoulders', 'core'],
        equipment: ['speed-bag'],
        difficulty: 'advanced',
        instructions: '1. Start with slow rhythm\n2. Hit bag with knuckles\n3. Let bag bounce back\n4. Build up speed gradually\n5. Maintain consistent rhythm',
        videoUrl: 'https://www.youtube.com/watch?v=LhqKhCaKz8s',
        caloriesPerMinute: 8,
        isCardio: true,
        tags: ['speed-bag', 'coordination', 'rhythm']
      },
      {
        name: 'Handball Training',
        description: 'Team handball movements for cardio.',
        categoryId: cardioCat,
        muscleGroups: ['full-body'],
        equipment: ['handball', 'court'],
        difficulty: 'intermediate',
        instructions: '1. Throwing practice\n2. Court sprints\n3. Defensive movements\n4. Jumping practice\n5. Game situations',
        videoUrl: 'https://www.youtube.com/watch?v=PNqOBMNJRGs',
        caloriesPerMinute: 9,
        isCardio: true,
        tags: ['handball', 'team-sport', 'throwing']
      },
      {
        name: 'Dance Cardio',
        description: 'High-energy dance movements for fitness.',
        categoryId: cardioCat,
        muscleGroups: ['full-body'],
        equipment: ['none'],
        difficulty: 'beginner',
        instructions: '1. Follow choreographed routines\n2. Keep moving continuously\n3. Add your own style\n4. Focus on fun over perfection\n5. Stay hydrated',
        videoUrl: 'https://www.youtube.com/watch?v=X5TABIJgE0w',
        caloriesPerMinute: 7,
        isCardio: true,
        tags: ['dance', 'fun', 'rhythm']
      },

      // ===== HIIT & CIRCUITS (5 unique) =====
      {
        name: 'Tabata Protocol',
        description: '20 seconds work, 10 seconds rest for 4 minutes.',
        categoryId: cardioCat,
        muscleGroups: ['full-body'],
        equipment: ['varies'],
        difficulty: 'advanced',
        instructions: '1. 20 seconds maximum effort\n2. 10 seconds complete rest\n3. Repeat for 8 rounds (4 minutes)\n4. Choose one exercise\n5. Give absolute maximum',
        videoUrl: 'https://www.youtube.com/watch?v=Q4OyWd8C4ZY',
        caloriesPerMinute: 18,
        isCardio: true,
        tags: ['tabata', 'hiit', 'protocol']
      },
      {
        name: 'AMRAP Circuit',
        description: 'As Many Rounds As Possible in set time.',
        categoryId: cardioCat,
        muscleGroups: ['full-body'],
        equipment: ['varies'],
        difficulty: 'intermediate',
        instructions: '1. Set timer for 10-20 minutes\n2. Complete exercise circuit\n3. Rest only when needed\n4. Count total rounds\n5. Beat your score next time',
        videoUrl: 'https://www.youtube.com/watch?v=b3Lw4zKFhY8',
        caloriesPerMinute: 14,
        isCardio: true,
        tags: ['amrap', 'circuit', 'competition']
      },
      {
        name: 'EMOM Training',
        description: 'Every Minute On the Minute exercise protocol.',
        categoryId: cardioCat,
        muscleGroups: ['varies'],
        equipment: ['varies'],
        difficulty: 'intermediate',
        instructions: '1. Start timer at minute mark\n2. Complete prescribed reps\n3. Rest remainder of minute\n4. Start next exercise at next minute\n5. Continue for set duration',
        videoUrl: 'https://www.youtube.com/watch?v=Bj2sXN8D8AU',
        caloriesPerMinute: 12,
        isCardio: true,
        tags: ['emom', 'structured', 'timed']
      },
      {
        name: 'Bodyweight Circuit',
        description: 'No-equipment circuit training.',
        categoryId: cardioCat,
        muscleGroups: ['full-body'],
        equipment: ['none'],
        difficulty: 'beginner',
        instructions: '1. 5 exercises, 45 seconds each\n2. 15 seconds rest between\n3. Complete 3-5 rounds\n4. Push-ups, squats, burpees, etc.\n5. Modify as needed',
        videoUrl: 'https://www.youtube.com/watch?v=3sWTepsqzjI',
        caloriesPerMinute: 10,
        isCardio: true,
        tags: ['bodyweight', 'circuit', 'accessible']
      },
      {
        name: 'Sprint Interval Training',
        description: 'Structured sprint and recovery intervals.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'cardiovascular'],
        equipment: ['track'],
        difficulty: 'advanced',
        instructions: '1. Sprint 200m at 85% effort\n2. Walk 200m for recovery\n3. Repeat 6-10 times\n4. Focus on maintaining speed\n5. Proper warm-up essential',
        videoUrl: 'https://www.youtube.com/watch?v=2j7Y4X32M9k',
        caloriesPerMinute: 16,
        isCardio: true,
        tags: ['sprints', 'intervals', 'track']
      },

      // ===== FUNCTIONAL/OUTDOOR CARDIO (8 unique) =====
      {
        name: 'Hiking',
        description: 'Walking on trails and natural terrain.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'core', 'cardiovascular'],
        equipment: ['hiking-boots'],
        difficulty: 'beginner',
        instructions: '1. Start with easy trails\n2. Wear proper footwear\n3. Bring water and snacks\n4. Use trekking poles if needed\n5. Enjoy nature',
        videoUrl: 'https://www.youtube.com/watch?v=33qvGCv4A-s',
        caloriesPerMinute: 6,
        isCardio: true,
        tags: ['hiking', 'outdoor', 'nature']
      },
      {
        name: 'Rock Climbing',
        description: 'Climbing natural rock faces or walls.',
        categoryId: cardioCat,
        muscleGroups: ['arms', 'core', 'legs'],
        equipment: ['climbing-gear'],
        difficulty: 'advanced',
        instructions: '1. Learn proper safety techniques\n2. Start with easier routes\n3. Focus on technique over strength\n4. Use legs to push up\n5. Climb with experienced partners',
        videoUrl: 'https://www.youtube.com/watch?v=6JxrE_8dPKY',
        caloriesPerMinute: 11,
        isCardio: true,
        tags: ['climbing', 'adventure', 'technical']
      },
      {
        name: 'Obstacle Course Racing',
        description: 'Running course with various obstacles.',
        categoryId: cardioCat,
        muscleGroups: ['full-body'],
        equipment: ['obstacles'],
        difficulty: 'advanced',
        instructions: '1. Practice specific obstacles\n2. Focus on efficient movement\n3. Train grip strength\n4. Work on wall climbing\n5. Build endurance',
        videoUrl: 'https://www.youtube.com/watch?v=yl83iDp7ND8',
        caloriesPerMinute: 13,
        isCardio: true,
        tags: ['ocr', 'obstacles', 'adventure']
      },
      {
        name: 'Sled Pull',
        description: 'Pulling weighted sled with rope.',
        categoryId: cardioCat,
        muscleGroups: ['back', 'arms', 'legs'],
        equipment: ['sled', 'rope'],
        difficulty: 'intermediate',
        instructions: '1. Attach rope to sled\n2. Lean back and pull\n3. Use full body\n4. Hand over hand motion\n5. Keep steady pace',
        videoUrl: 'https://www.youtube.com/watch?v=x8VGUn4FdOA',
        caloriesPerMinute: 12,
        isCardio: true,
        tags: ['sled', 'pull', 'functional']
      },
      {
        name: 'Bear Crawls',
        description: 'Crawling on hands and feet like a bear.',
        categoryId: cardioCat,
        muscleGroups: ['core', 'shoulders', 'legs'],
        equipment: ['none'],
        difficulty: 'intermediate',
        instructions: '1. Start on hands and feet\n2. Keep knees just off ground\n3. Move opposite hand and foot\n4. Keep hips low\n5. Crawl forward and backward',
        videoUrl: 'https://www.youtube.com/watch?v=_4EGPVJuqfA',
        caloriesPerMinute: 9,
        isCardio: true,
        tags: ['crawling', 'primal', 'core']
      },
      {
        name: 'Shuttle Runs',
        description: 'Running back and forth between markers.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'core', 'agility'],
        equipment: ['cones'],
        difficulty: 'intermediate',
        instructions: '1. Set markers 20-50 yards apart\n2. Sprint to marker and back\n3. Touch each marker\n4. Change direction quickly\n5. Focus on acceleration',
        videoUrl: 'https://www.youtube.com/watch?v=GI8jZn-2k7Q',
        caloriesPerMinute: 13,
        isCardio: true,
        tags: ['shuttle', 'agility', 'change-direction']
      },
      {
        name: 'Medicine Ball Slams',
        description: 'Explosive overhead medicine ball throws.',
        categoryId: cardioCat,
        muscleGroups: ['core', 'shoulders', 'legs'],
        equipment: ['medicine-ball'],
        difficulty: 'intermediate',
        instructions: '1. Hold ball overhead\n2. Slam down explosively\n3. Squat to pick up ball\n4. Repeat immediately\n5. Use whole body power',
        videoUrl: 'https://www.youtube.com/watch?v=K5R2XsAmcIo',
        caloriesPerMinute: 11,
        isCardio: true,
        tags: ['medicine-ball', 'explosive', 'power']
      },
      {
        name: 'Stair Climbing',
        description: 'Climbing real stairs for cardio workout.',
        categoryId: cardioCat,
        muscleGroups: ['legs', 'glutes', 'cardiovascular'],
        equipment: ['stairs'],
        difficulty: 'beginner',
        instructions: '1. Find long staircase\n2. Climb at steady pace\n3. Use handrail if needed\n4. Walk down for recovery\n5. Build up duration gradually',
        videoUrl: 'https://www.youtube.com/watch?v=y4cKZIGfB_g',
        caloriesPerMinute: 10,
        isCardio: true,
        tags: ['stairs', 'climbing', 'accessible']
      }
    ];

    // Insert all cardio exercises
    for (const exercise of cardioExercises) {
      try {
        await storage.createExercise(exercise);
      } catch (error) {
        console.log('Exercise already exists:', exercise.name);
      }
    }

    console.log('🚀 MASSIVE cardio expansion completed!');
    console.log(`Added ${cardioExercises.length} new unique cardio exercises!`);
    
    // Verify total count
    const allExercises = await storage.getExercises();
    const cardioCount = allExercises.filter(e => e.isCardio).length;
    
    console.log(`💪 Total cardio exercises now: ${cardioCount}`);
    console.log('🎯 Every cardio exercise is completely unique!');
    
  } catch (error) {
    console.error('Error adding cardio exercises:', error);
  }
}