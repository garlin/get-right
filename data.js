/**
 * Get Right — Max Capacity Training (MCT) Complete Verified Dataset
 * 12 Weeks · 36 Days · 4 Phases · 12 Unique Workouts · 48 Exercises
 * Source: https://www.maxcapacitytraining.com/
 */

(function () {
  "use strict";

  const IMG_BASE = "https://www.maxcapacitytraining.com/uploads/5/0/3/6/5036921/";

  const EXERCISES = {
    // ── Phase 1: Weeks 1–3 · Workout A (Days 1, 4, 7) ──
    "squats": {
      id: "squats",
      name: "Squats",
      unit: "reps",
      equipment: "None",
      alternating: false,
      cues: "Position your feet a little wider than shoulder-width apart with your arms relaxed at your sides. While keeping your torso up, lower your body until your thighs are parallel with the ground. At the same time, bring both your hands up in front of your torso. Keep your back straight the whole time. Come back up to your starting position to complete the move.",
      scoring: "Count 1 rep for each full squat.",
      regression: null,
      image: IMG_BASE + "6555542.png?389"
    },
    "push-ups": {
      id: "push-ups",
      name: "Push-ups",
      unit: "reps",
      equipment: "None",
      alternating: false,
      cues: "Lie stomach down on the floor, feet together. Place your hands under your shoulders and push yourself up into a straight plank. Look forward and keep your back straight. Lower your body until either your torso or your chin touches the floor. Then push yourself up again.",
      scoring: "Add a score of 1 every time you perform a proper form push-up.",
      regression: null,
      image: IMG_BASE + "9109771.png?428"
    },
    "lunges": {
      id: "lunges",
      name: "Lunges",
      unit: "reps",
      equipment: "None",
      alternating: false,
      perSideNote: "Count each leg rep individually (5 left + 5 right = 10).",
      cues: "Stand in a straight and relaxed position. Step forward with your left foot and simultaneously bring your right knee down an inch from the floor so that your left quadriceps is horizontal with the ground. Push yourself back up to a standing position and start over with the other leg.",
      scoring: "Add a score of 1 for every lunge you perform (5 right + 5 left = 10).",
      regression: null,
      image: IMG_BASE + "7372692.png?430"
    },
    "plank-bridge": {
      id: "plank-bridge",
      name: "Plank Bridge",
      unit: "seconds",
      equipment: "None",
      alternating: false,
      cues: "Lie face down on the ground and push yourself up onto your toes and elbows. Keep your back straight and your stomach tucked in. Don't let your hips go up and don't let your stomach sag. Look a foot in front of you. Hold this position for as long as you can.",
      scoring: "Log the total seconds held with good form.",
      regression: null,
      image: IMG_BASE + "5604376.png?405"
    },

    // ── Phase 1: Weeks 1–3 · Workout B (Days 2, 5, 8) ──
    "elevated-push-ups": {
      id: "elevated-push-ups",
      name: "Elevated Push-ups",
      unit: "reps",
      equipment: "Stairs, chair, bench, or counter",
      alternating: false,
      cues: "Just like a simple push-up with your feet up on stair steps, a chair, a bench, a counter, or anything handy. Lower your body to your torso and push yourself back up to your starting position to complete the move. Inhale when you go down, exhale when you come up.",
      scoring: "Score it like standard push-ups (1 rep per full push-up).",
      regression: null,
      image: IMG_BASE + "5511218.png?431"
    },
    "bird-dog": {
      id: "bird-dog",
      name: "Bird Dog",
      unit: "reps",
      equipment: "None",
      alternating: false,
      perSideNote: "Count each alternating arm/leg extension as 1.",
      cues: "Get on your hands and knees and keep your back flat. Lift up your right leg back and your left arm forward until they form a straight horizontal line. Mark the position with a short pause and bring your leg and arm back down. Repeat with the opposite arm and leg. Breathe regularly.",
      scoring: "Add a score of 1 every time your arm and leg form a straight line.",
      regression: null,
      image: IMG_BASE + "2751017.png?431"
    },
    "squat-pulses": {
      id: "squat-pulses",
      name: "Squat Pulses",
      unit: "seconds",
      equipment: "None",
      alternating: false,
      cues: "Put yourself in a squat position with your legs bent and hands in front of your torso. Pulse up and down 2 to 3 inches for as long as you can. Keep your back straight and look forward. Breathe regularly.",
      scoring: "Log total seconds pulsing with good form.",
      regression: null,
      image: IMG_BASE + "6806859.png?334"
    },
    "superman": {
      id: "superman",
      name: "Superman",
      unit: "seconds",
      equipment: "None",
      alternating: false,
      cues: "Lie face down on the floor with your arms straight out in front of your head. Simultaneously raise your legs and arms as high as you can. Keep your arms and legs straight. Hold the position for as long as possible. Breathe regularly.",
      scoring: "Log total seconds held with good form.",
      regression: null,
      image: IMG_BASE + "8009870.png?436"
    },

    // ── Phase 1: Weeks 1–3 · Workout C (Days 3, 6, 9) ──
    "squat-touch-reach": {
      id: "squat-touch-reach",
      name: "Squat-Touch-Reach",
      unit: "reps",
      equipment: "None",
      alternating: false,
      cues: "Position your feet just a little over shoulder-width apart and put your arms straight in the air. While keeping your torso up, lower your body and your arms until you can touch the floor with your fingertips. Come back up to your starting position to complete the move.",
      scoring: "Count 1 rep per full cycle.",
      regression: null,
      image: IMG_BASE + "1459563.png?426"
    },
    "reverse-lunges": {
      id: "reverse-lunges",
      name: "Reverse Lunges",
      unit: "reps",
      equipment: "None",
      alternating: false,
      perSideNote: "Count every lunge (5 right + 5 left = 10).",
      cues: "Stand in a straight and relaxed position. Step back with your right foot and simultaneously bring your right knee down an inch from the floor so that your left quadriceps is horizontal with the ground. Push yourself back up to a standing position and start over with the other leg.",
      scoring: "Count every lunge (5 right + 5 left = 10).",
      regression: null,
      image: IMG_BASE + "5687400.png?421"
    },
    "drop-squats": {
      id: "drop-squats",
      name: "Drop Squats",
      unit: "reps",
      equipment: "None",
      alternating: false,
      cues: "Position your feet shoulder-width apart and put your arms straight in the air. While keeping your torso up, hop into a down squat position with your feet spread 1 yard (3 ft) apart and your hands by your sides. Keep your back straight the whole time. Jump back into your starting position to complete the move.",
      scoring: "Score it just like squats (1 rep per hop cycle).",
      regression: null,
      image: IMG_BASE + "8963155.png?401"
    },
    "straight-plank": {
      id: "straight-plank",
      name: "Straight Plank",
      unit: "seconds",
      equipment: "None",
      alternating: false,
      cues: "Lay stomach down on the floor, feet together. Place your hands under your shoulders and push yourself up into a straight plank. Keep your back straight and your stomach tucked in. Look a foot in front of you. Hold this position for as long as you can.",
      scoring: "Log total seconds held with good form.",
      regression: null,
      image: IMG_BASE + "8745651.png?420"
    },

    // ── Phase 2: Weeks 4–6 · Workout A (Days 10, 13, 16) ──
    "jump-squats": {
      id: "jump-squats",
      name: "Jump Squats",
      unit: "reps",
      equipment: "None",
      alternating: false,
      cues: "Position your feet just a little over shoulder-width apart with your arms relaxed at your sides. Keep your torso up and lower until thighs are parallel, hands forward. Throw your hands down and jump as high as you can. Land back into a squat. Inhale on your way down, exhale when you push up.",
      scoring: "Score it just like standard squats (1 rep per jump).",
      regression: null,
      image: IMG_BASE + "8017935.png?325"
    },
    "indian-lift": {
      id: "indian-lift",
      name: "Indian Lift",
      unit: "seconds",
      equipment: "Optional chair (regression)",
      alternating: false,
      cues: "Method 1: Sit cross-legged (Indian style) with your back straight. Place your hands by your sides about a third of the way from your buttocks to your knees. Tighten your core and press against your hands to lift up your whole body. Breathe regularly and stay in this position for as long as possible.",
      scoring: "Log total seconds held off the ground/seat.",
      regression: "Sit normally on a chair, grab the seat with your hands (one on each side or on the front), and lift yourself up.",
      image: IMG_BASE + "3492802.png?433"
    },
    "alternating-splits": {
      id: "alternating-splits",
      name: "Alternating Splits",
      unit: "reps",
      equipment: "None",
      alternating: false,
      perSideNote: "Count every lunge (5 right + 5 left = 10).",
      cues: "Lunge with your right foot forward, then jump into a left-foot lunge. Jump back into a right-foot lunge and repeat as fast as you can from one lunge to the next. Exhale as you jump up, inhale as you land.",
      scoring: "Add a score of 1 for every lunge you perform (5 right + 5 left = 10).",
      regression: null,
      image: IMG_BASE + "7649777.png?345"
    },
    "dips": {
      id: "dips",
      name: "Dips",
      unit: "reps",
      equipment: "Chair, bench, stool, or coffee table",
      alternating: false,
      cues: "Face away from an elevated surface and grab its edge with both hands. Walk your feet forward until your body forms a straight line from shoulders to ankles. Lower your body by bending your elbows to 90 degrees, then push yourself back up to the starting position.",
      scoring: "Add a score of 1 every time you cycle from start to finish.",
      regression: null,
      image: IMG_BASE + "6678036.png?400"
    },

    // ── Phase 2: Weeks 4–6 · Workout B (Days 11, 14, 17) ──
    "diamond-push-ups": {
      id: "diamond-push-ups",
      name: "Diamond Push-ups",
      unit: "reps",
      equipment: "None",
      alternating: false,
      cues: "Make an L shape with your left hand and a reverse L with your right. Touch index fingers and thumbs together to form a diamond under your chest. Lower your body so your heart is right over the diamond, then push yourself back up.",
      scoring: "1 rep per full push-up.",
      regression: "If the move is too hard, move your hands apart a few inches and try again.",
      image: IMG_BASE + "3444706.png?431"
    },
    "wall-squat": {
      id: "wall-squat",
      name: "Wall Squat",
      unit: "seconds",
      equipment: "Wall",
      alternating: false,
      cues: "Stand with your back against a wall and feet shoulder-width apart. Slide down and walk your feet out until your knees are bent at 90 degrees. Let your arms hang by your side—do not use your hands or arms to hold yourself. Stay in this position for as long as possible.",
      scoring: "Log total seconds held with good form.",
      regression: null,
      image: IMG_BASE + "9772512.png?350"
    },
    "side-tri-rise": {
      id: "side-tri-rise",
      name: "Side Tri Rise",
      unit: "reps",
      equipment: "None",
      alternating: true,
      perSideNote: "Alternate sides on the next round (Odd: Right side down · Even: Left side down).",
      cues: "Lie down on your right side. Place your right hand on your left shoulder and your left hand on the floor under your right armpit. Push up and straighten your arm to lift your upper body off the floor. Inhale going down, exhale coming up. Alternate sides the following round.",
      scoring: "Add 1 point every time you cycle from starting to ending position.",
      regression: null,
      image: IMG_BASE + "562904.png?424"
    },
    "mountain-climbers": {
      id: "mountain-climbers",
      name: "Mountain Climbers",
      unit: "reps",
      equipment: "None",
      alternating: false,
      perSideNote: "Count each leg switch (score like lunges).",
      cues: "Start in a straight-arms plank. Bring your right knee toward your chest with foot on the ground (knee under neck, foot under buttocks), left leg straight. Jump just high enough to shuffle feet mid-air. Alternate feet as fast as possible with good form. Breathe regularly.",
      scoring: "Score it like lunges (1 per leg switch).",
      regression: null,
      image: IMG_BASE + "4029917.png?416"
    },

    // ── Phase 2: Weeks 4–6 · Workout C (Days 12, 15, 18) ──
    "snowboarder-180": {
      id: "snowboarder-180",
      name: "Snowboarder's 180",
      unit: "reps",
      equipment: "None",
      alternating: false,
      cues: "While keeping your torso up, squat down until you can touch the floor with the tip of your left hand. Jump 180 degrees and land squatted down with your right hand where your left hand just was. Jump back into your starting position to complete the move.",
      scoring: "Add a score of 1 every time you get airborne.",
      regression: null,
      image: IMG_BASE + "4316034.png?425"
    },
    "plank-in-and-outs": {
      id: "plank-in-and-outs",
      name: "Plank In & Outs",
      unit: "reps",
      equipment: "None",
      alternating: false,
      cues: "Start in a straight-arms plank position. Jump your knees in toward your chest with your feet under your buttocks. Jump back into a straight-arms plank to finish the move. Go as fast as you can with good form.",
      scoring: "Add a score of 1 every time you jump your knees in.",
      regression: null,
      image: IMG_BASE + "6142347.png?427"
    },
    "jump-kicks": {
      id: "jump-kicks",
      name: "Jump Kicks",
      unit: "reps",
      equipment: "None",
      alternating: false,
      perSideNote: "Count every kick (alternating legs).",
      cues: "Stand up with fists in front of your face like a boxer. Kick your right leg up as high as you can; as you bring it down, kick your left leg up so you are airborne momentarily. Alternate legs rapidly. Do not hyperextend your knees; keep chest and head up and breathe properly.",
      scoring: "Add a score of 1 every time you kick your foot out.",
      regression: null,
      image: IMG_BASE + "9124277.png?425"
    },
    "dive-bombers": {
      id: "dive-bombers",
      name: "Dive Bombers",
      unit: "reps",
      equipment: "None",
      alternating: false,
      cues: "Start in a straight-arms plank and walk your feet toward your shoulders into an inverted V (feet slightly wider than shoulder-width). Imagine diving under a fence in front of you, pointing your upper body up as you straighten your arms. Reverse the movement back to the inverted V. Breathe regularly.",
      scoring: "Add a score of 1 every time you cycle from starting to ending position.",
      regression: null,
      image: IMG_BASE + "2214615.png?356"
    },

    // ── Phase 3: Weeks 7–9 · Workout A (Days 19, 22, 25) ──
    "burpees": {
      id: "burpees",
      name: "Burpees",
      unit: "reps",
      equipment: "None",
      alternating: false,
      cues: "Start standing and drop into a straight-arms plank. Perform a push-up. Hop your feet in toward your chest and jump up as high as you can. As you land, drop back into a push-up and repeat. Remember to breathe.",
      scoring: "Add a score of 1 for every full cycle.",
      regression: null,
      image: IMG_BASE + "4781439.png?379"
    },
    "cross-hops": {
      id: "cross-hops",
      name: "Cross Hops",
      unit: "reps",
      equipment: "None",
      alternating: true,
      perSideNote: "Alternate foot on the next round (Odd: Right foot · Even: Left foot).",
      cues: "Stand and lift your left leg, balancing on your right leg. Hop forward, backward, left, and right to form a cross. Stay on the ball of your foot the whole time—do not let your heel touch the ground. Cover as much distance as you can. Alternate foot on the next round.",
      scoring: "Add a score of 1 every time you complete a full cross.",
      regression: null,
      image: IMG_BASE + "1846188.png?269"
    },
    "cliff-scalers": {
      id: "cliff-scalers",
      name: "Cliff Scalers",
      unit: "reps",
      equipment: "Extra floor room",
      alternating: false,
      cues: "Start in a straight-arm plank and perform one push-up. Keeping arms and body straight, take two crab steps sideways to the right and perform another push-up. Take two steps left back to start. Repeat.",
      scoring: "Add a score of 1 for every push-up performed.",
      regression: null,
      image: IMG_BASE + "2671115.png?420"
    },
    "incline-dips": {
      id: "incline-dips",
      name: "Incline Dips",
      unit: "reps",
      equipment: "Elevated surface",
      alternating: false,
      cues: "Position opposite of regular dips: hands on the floor and feet up on an elevated surface. Lower your body by bending your elbows to 90 degrees, then push yourself back up. Inhale going down, exhale pushing up.",
      scoring: "Add a score of 1 every time you cycle from starting to ending position.",
      regression: null,
      image: IMG_BASE + "6333053.png?412"
    },

    // ── Phase 3: Weeks 7–9 · Workout B (Days 20, 23, 26) ──
    "crocodile-push-ups": {
      id: "crocodile-push-ups",
      name: "Crocodile Push-ups",
      unit: "reps",
      equipment: "Extra floor room",
      alternating: false,
      cues: "In push-up position, advance your right hand and right leg forward, then left hand and left leg for the second step. Continue until you've taken 8 steps or run out of room, then walk backward to start. Keep core tight, back straight, and bend elbows at least 90 degrees every time.",
      scoring: "Score it like standard push-ups.",
      regression: null,
      image: IMG_BASE + "2868417.png?428"
    },
    "deck-squat-jumps": {
      id: "deck-squat-jumps",
      name: "Deck Squat Jumps",
      unit: "reps",
      equipment: "8–10 ft clear floor behind you",
      alternating: false,
      cues: "Stand straight with 8 to 10 feet of room behind you. Jump high; land and squat until your glutes hit the floor, then roll back bringing knees to chest and feet behind your head. Without using your hands, reverse the roll and jump up as high as you can. Practice a few times before starting.",
      scoring: "Add 1 point every time you cycle from starting to ending position.",
      regression: null,
      image: IMG_BASE + "8265650.png?397"
    },
    "1-leg-wall-squat": {
      id: "1-leg-wall-squat",
      name: "1 Leg Wall Squat",
      unit: "seconds",
      equipment: "Wall",
      alternating: true,
      perSideNote: "Alternate legs on the next round. Pauses do not count toward hold score.",
      cues: "Start in a wall squat and slowly raise your right leg until it is parallel to the floor. Do not use your hands. Hold as long as possible. Pause if needed, then return to position. Alternate legs on the next round.",
      scoring: "Log total seconds held in proper form (pauses do not count).",
      regression: null,
      image: IMG_BASE + "7439388.png?340"
    },
    "jack-knives": {
      id: "jack-knives",
      name: "Jack Knives",
      unit: "reps",
      equipment: "None",
      alternating: false,
      cues: "Start in a straight-arms plank and pivot hands inward so fingers face each other. Walk feet toward shoulders until your body forms an inverted V. Bend arms until your head touches the floor, keeping core tight, then push back up. Inhale going down, exhale pushing up.",
      scoring: "Add a score of 1 every time you cycle from starting to ending position.",
      regression: null,
      image: IMG_BASE + "2601892.png?324"
    },

    // ── Phase 3: Weeks 7–9 · Workout C (Days 21, 24, 27) ──
    "high-knee-jumps": {
      id: "high-knee-jumps",
      name: "High Knee Jumps",
      unit: "reps",
      equipment: "None",
      alternating: false,
      cues: "Start in a squat with hands by your sides. Throw hands up and jump as high as you can. At the apex, pull knees up until thighs are parallel to the floor and slap your hands on your knees. Land in a squat and repeat, keeping back straight. Exhale up, inhale landing.",
      scoring: "Add a score of 1 every time you slap your knees.",
      regression: null,
      image: IMG_BASE + "1347514.png?421"
    },
    "wall-hand-walkouts": {
      id: "wall-hand-walkouts",
      name: "Wall Hand Walkouts",
      unit: "reps",
      equipment: "Wall",
      alternating: false,
      cues: "With your back to a wall, set up in a plank with hands on the floor and feet on the wall, body parallel to floor. Walk hands and feet up the wall until nearly vertical (don't over-rotate). Keep body straight, then walk back down to horizontal. Breathe regularly.",
      scoring: "Add a score of 1 per full up-and-down cycle (or seconds if using the handstand hold alternative).",
      regression: "Alternative: Simply put yourself in a handstand against the wall and hold for as long as possible (score in seconds like a plank).",
      image: IMG_BASE + "7783070.png?465"
    },
    "1-leg-hip-bridge": {
      id: "1-leg-hip-bridge",
      name: "1 Leg Hip Bridge",
      unit: "reps",
      equipment: "Chair",
      alternating: true,
      perSideNote: "Alternate legs on the next round (Odd: Left foot on chair · Even: Right foot on chair).",
      cues: "Lie on your back facing a chair with feet on the chair base, knees at 90 degrees. Keep left foot on the chair and lift right leg straight into the air. Raise your hips until leg and torso form a straight line, then lower back down. Alternate legs on the next round.",
      scoring: "Score every full cycle.",
      regression: null,
      image: IMG_BASE + "3597717.png?411"
    },
    "invisible-chair": {
      id: "invisible-chair",
      name: "Invisible Chair",
      unit: "seconds",
      equipment: "None",
      alternating: false,
      cues: "Stand with feet slightly wider than shoulder-width. Raise your hands straight overhead and slowly lower until knees are at 90 degrees. Keep chest up and look straight ahead as if sitting on an invisible chair.",
      scoring: "Log total seconds held with good form.",
      regression: null,
      image: IMG_BASE + "4723343.png?231"
    },

    // ── Phase 4: Weeks 10–12 · Workout A (Days 28, 31, 34) ──
    "heel-touches": {
      id: "heel-touches",
      name: "Heel Touches",
      unit: "reps",
      equipment: "None",
      alternating: false,
      cues: "Lie on your back, knees up (thighs perpendicular to calves), hands palm down by sides. Lift shoulders slightly off floor, look at ceiling. Crunch up using abs to touch your heels with fingertips, then return to start. Exhale crunching up, inhale down.",
      scoring: "Add a score of 1 for every cycle.",
      regression: null,
      image: IMG_BASE + "5043580.png?366"
    },
    "pulse-ups": {
      id: "pulse-ups",
      name: "Pulse Ups",
      unit: "reps",
      equipment: "None",
      alternating: false,
      cues: "Lie on your back, hands palm down by sides, legs straight up perpendicular to the floor. Use your abs to lift your legs toward the sky until your hips come off the floor, keeping legs vertical. Lower back down under control. Breathe regularly.",
      scoring: "Add a score of 1 every time you cycle from start to finish.",
      regression: null,
      image: IMG_BASE + "7125131.png?438"
    },
    "leg-over-crunches": {
      id: "leg-over-crunches",
      name: "Leg Over Reverse Crunches",
      unit: "reps",
      equipment: "None",
      alternating: false,
      cues: "Lie on your back, hands palm down by sides. Bend right knee with foot flat; cross left leg over right knee (figure-4). Using your lower abs, pull your legs toward your chest as far as you can. Breathe regularly.",
      scoring: "Count 1 point for every full cycle.",
      regression: null,
      image: IMG_BASE + "3836485.png?346"
    },
    "alternating-crunches": {
      id: "alternating-crunches",
      name: "Alternating Crunches",
      unit: "reps",
      equipment: "None",
      alternating: false,
      perSideNote: "Count every crunch (each side twist = 1).",
      cues: "Lie on your back, fingers interlaced behind your head, knees bent with feet flat. Without moving your legs, raise and twist your upper body toward your right knee, return to start, then twist the other way. Exhale up, inhale down.",
      scoring: "Add a score of 1 every time you crunch up.",
      regression: null,
      image: IMG_BASE + "3156628.png?360"
    },

    // ── Phase 4: Weeks 10–12 · Workout B (Days 29, 32, 35) ──
    "staggered-push-ups": {
      id: "staggered-push-ups",
      name: "Staggered Push-ups",
      unit: "reps",
      equipment: "None",
      alternating: false,
      cues: "In push-up position, move right hand 1 hand-length forward and left hand 1 hand-length back. Perform a push-up, explode up, and shuffle hands as you land so left is forward and right is back. Repeat rapidly with good form. Inhale down, exhale exploding up.",
      scoring: "Score it like standard push-ups.",
      regression: null,
      image: IMG_BASE + "7872238.png"
    },
    "sprinters-squats": {
      id: "sprinters-squats",
      name: "Sprinter's Squats",
      unit: "reps",
      equipment: "None",
      alternating: true,
      perSideNote: "Alternate legs on the next round (keep lifted foot off the ground).",
      cues: "Stand straight and bend right knee so shin is parallel to floor; raise hands like a boxer. Bend left knee until thigh is parallel and touch left foot with hands without letting right foot touch the ground. Repeat on the same leg for the round, then alternate sides next round. Inhale down, exhale up.",
      scoring: "Add 1 point for every sprinter's squat performed.",
      regression: null,
      image: IMG_BASE + "6523622.png?437"
    },
    "air-force-crunches": {
      id: "air-force-crunches",
      name: "Air Force Crunches",
      unit: "reps",
      equipment: "None",
      alternating: false,
      cues: "Lie on your back with knees bent and feet flat. Cross hands across your chest with fingertips touching shoulders. Look up at ceiling. Keeping arms snug against torso, contract abs to lift upper body until elbows touch your thighs. Lower back down under control.",
      scoring: "Add a score of 1 every time you complete a crunch.",
      regression: null,
      image: IMG_BASE + "1751552.png?393"
    },
    "lalanne-plank": {
      id: "lalanne-plank",
      name: "Lalanne Plank",
      unit: "seconds",
      equipment: "None",
      alternating: false,
      cues: "Start in a straight plank. Slide your hands forward until your body is completely straight and your torso is about 4 inches off the floor. Look at your hands. Hold as long as possible. If you need a break, slowly drop to knees, gather yourself, and return. Breathe regularly.",
      scoring: "Score it like the standard plank (total seconds held).",
      regression: null,
      image: IMG_BASE + "8593671.png?457"
    },

    // ── Phase 4: Weeks 10–12 · Workout C (Days 30, 33, 36) ──
    "table-kicks": {
      id: "table-kicks",
      name: "Table Kicks",
      unit: "reps",
      equipment: "None",
      alternating: false,
      perSideNote: "Count 1 every time you switch legs.",
      cues: "Squat until hands reach floor, then walk hands back into a tabletop position (knees bent 90°, arms straight under shoulders). Kick left leg up to horizontal, bring down while simultaneously kicking right leg up. Go as fast as you can and breathe regularly.",
      scoring: "Add a score of 1 every time you switch legs.",
      regression: null,
      image: IMG_BASE + "1099582.png?405"
    },
    "ski-jumps": {
      id: "ski-jumps",
      name: "Ski Jumps",
      unit: "reps",
      equipment: "None",
      alternating: false,
      perSideNote: "Count 1 for every jump.",
      cues: "Squat down with hands by sides. Jump as high and far as you can to one side, throwing hands up for momentum. Land softly back into a squat, then jump back to the other side. Inhale going down, exhale jumping up.",
      scoring: "Add a score of 1 every time you jump.",
      regression: null,
      image: IMG_BASE + "8569124.png?433"
    },
    "butt-lifts": {
      id: "butt-lifts",
      name: "Butt Lifts",
      unit: "reps",
      equipment: "None",
      alternating: true,
      perSideNote: "Alternate legs on the next round (do not let working knee hit floor).",
      cues: "Get on your hands and knees with a flat back. Lift right leg until parallel to the floor. Using your left leg, raise your hips as high as you can, then lower back down without letting your knee hit the floor. Alternate legs on the next round.",
      scoring: "Add a score of 1 every time you perform a full cycle.",
      regression: null,
      image: IMG_BASE + "9973644.png?414"
    },
    "handstand-push-ups": {
      id: "handstand-push-ups",
      name: "Handstand Push-ups",
      unit: "reps",
      equipment: "Wall",
      alternating: false,
      cues: "Facing or facing away from the wall, kick up into a handstand with hands slightly wider than shoulder-width and body straight. Look in front of you. Bend elbows until your head just touches the floor, then push back up. Stop if you feel maxed out to avoid falling. Inhale down, exhale up.",
      scoring: "Add a score of 1 every time you cycle from starting to ending position.",
      regression: null,
      image: IMG_BASE + "4279124.png?430"
    }
  };

  const PROTOCOLS = {
    "fifty-ten": {
      id: "fifty-ten",
      name: "Fifty Ten",
      shortName: "50 / 10",
      workSec: 50,
      restSec: 10,
      rounds: 4,
      mode: "interval-by-round",
      totalSec: 960,
      targetTimeLabel: "16:00",
      paceCue: "Go as fast as you can with good form!",
      logHint: "Log Round 1 only (reps or hold seconds per exercise).",
      summary: "4 rounds of all 4 exercises · 50s work / 10s rest · 16:00 total."
    },
    "tabata": {
      id: "tabata",
      name: "Tabata",
      shortName: "20 / 10",
      workSec: 20,
      restSec: 10,
      rounds: 8,
      mode: "interval-by-exercise",
      totalSec: 960,
      targetTimeLabel: "16:00",
      paceCue: "Go as fast and as hard as you can with good form!",
      logHint: "Log your LOWEST round across all 8 rounds for each exercise.",
      summary: "8 rounds of Ex 1, then Ex 2, Ex 3, Ex 4 · 20s work / 10s rest · 16:00 total."
    },
    "time-attack": {
      id: "time-attack",
      name: "Time Attack",
      shortName: "STOPWATCH",
      workSec: 0,
      restSec: 0,
      rounds: 1,
      mode: "stopwatch",
      totalSec: 0,
      targetTimeLabel: "≤ 16:00 goal",
      paceCue: "Save time by resting less, not by going too fast!",
      logHint: "Complete all target reps/seconds in any order. Log actual totals and finish time.",
      summary: "Target per exercise = (Week 1 + Week 2) × 3. Count-up timer, rest as needed."
    }
  };

  const PHASES = [
    {
      phase: 1,
      label: "Phase 1 · Weeks 1–3",
      daysRange: [1, 9],
      workouts: {
        A: ["squats", "push-ups", "lunges", "plank-bridge"],
        B: ["elevated-push-ups", "bird-dog", "squat-pulses", "superman"],
        C: ["squat-touch-reach", "reverse-lunges", "drop-squats", "straight-plank"]
      }
    },
    {
      phase: 2,
      label: "Phase 2 · Weeks 4–6",
      daysRange: [10, 18],
      workouts: {
        A: ["jump-squats", "indian-lift", "alternating-splits", "dips"],
        B: ["diamond-push-ups", "wall-squat", "side-tri-rise", "mountain-climbers"],
        C: ["snowboarder-180", "plank-in-and-outs", "jump-kicks", "dive-bombers"]
      }
    },
    {
      phase: 3,
      label: "Phase 3 · Weeks 7–9",
      daysRange: [19, 27],
      workouts: {
        A: ["burpees", "cross-hops", "cliff-scalers", "incline-dips"],
        B: ["crocodile-push-ups", "deck-squat-jumps", "1-leg-wall-squat", "jack-knives"],
        C: ["high-knee-jumps", "wall-hand-walkouts", "1-leg-hip-bridge", "invisible-chair"]
      }
    },
    {
      phase: 4,
      label: "Phase 4 · Weeks 10–12",
      daysRange: [28, 36],
      workouts: {
        A: ["heel-touches", "pulse-ups", "leg-over-crunches", "alternating-crunches"],
        B: ["staggered-push-ups", "sprinters-squats", "air-force-crunches", "lalanne-plank"],
        C: ["table-kicks", "ski-jumps", "butt-lifts", "handstand-push-ups"]
      }
    }
  ];

  // Build all 36 workout days programmatically (exact MCT 3-week repeating block pattern)
  const DAYS = [];
  const SLOT_LETTERS = ["A", "B", "C"];
  const PROTOCOL_ORDER = ["fifty-ten", "tabata", "time-attack"];

  PHASES.forEach((p, phaseIdx) => {
    for (let weekInPhase = 0; weekInPhase < 3; weekInPhase++) {
      const protocolId = PROTOCOL_ORDER[weekInPhase];
      const globalWeek = phaseIdx * 3 + weekInPhase + 1;
      for (let slotIdx = 0; slotIdx < 3; slotIdx++) {
        const dayNum = phaseIdx * 9 + weekInPhase * 3 + slotIdx + 1;
        const slot = SLOT_LETTERS[slotIdx];
        const w1Day = phaseIdx * 9 + slotIdx + 1;
        const w2Day = phaseIdx * 9 + 3 + slotIdx + 1;
        DAYS.push({
          day: dayNum,
          week: globalWeek,
          weekInPhase: weekInPhase + 1,
          phase: p.phase,
          phaseLabel: p.label,
          workoutSlot: slot,
          protocolId,
          exerciseIds: p.workouts[slot],
          // Only Time Attack days reference Week 1 & Week 2 source days
          sourceDays: protocolId === "time-attack" ? { w1: w1Day, w2: w2Day } : null,
          sourceUrl: `https://www.maxcapacitytraining.com/day-${dayNum}.html`,
          notes:
            dayNum >= 19 && dayNum <= 21
              ? "Take breaks if you need to. Good luck!"
              : dayNum === 28
              ? "Abs day!"
              : null
        });
      }
    }
  });

  const WARMUP_COOLDOWN = {
    warmup: [
      { title: "Jumping Jacks", detail: "Slow pace — until you sweat." },
      { title: "Exercises of the day", detail: "5 repetitions each to warm specific muscles." }
    ],
    stretchingNote: "Optional. Never stretch cold muscles — if stretching, always do it after warming up (and optionally after cooling down).",
    cooldown: "Active recovery immediately after finishing: keep moving (walk around, take out the trash, do light chores) to lower your heart rate and prevent blood pooling.",
    options: [
      "Warm up → Workout → Cool Down",
      "Warm up → Stretch → Workout → Cool Down → Stretch"
    ]
  };

  const EXTRAS = {
    selfTest: {
      title: "Week 3 Progress Self-Test",
      description: "After completing Day 9, repeat Round 1 of Day 1 (Squats, Push-ups, Lunges, Plank Bridge) and compare against your Day 1 baseline. Advancement is self-determined (examples: +25% improvement or 50 push-ups in 50s). Advance to Week 4 or repeat Weeks 1–3.",
      url: "https://www.maxcapacitytraining.com/test-yourself-week-3.html"
    },
    bonusPyramid: {
      title: "Week 3 Bonus: Push-up & Squat Pyramid",
      description: "Do 1 push-up, stand up, 1 squat → 2 push-ups, 2 squats → … up to 15, then back down 14, 13, … 1. Rest only if needed. Scored by total completion time (placeholder 16:00).",
      url: "https://www.maxcapacitytraining.com/week-3-bonus-workout.html"
    }
  };

  /** Compute Mon–Fri 12-week end date: start + 81 calendar days (matches GDGII sheet formula G1+(7*12)-3). */
  function computeEndDate(isoDateStr) {
    const d = new Date(isoDateStr + "T12:00:00");
    if (isNaN(d.getTime())) return "";
    d.setDate(d.getDate() + 81);
    return d.toISOString().slice(0, 10);
  }

  window.MCT_DATA = {
    EXERCISES,
    PROTOCOLS,
    PHASES,
    DAYS,
    WARMUP_COOLDOWN,
    EXTRAS,
    computeEndDate
  };
})();
