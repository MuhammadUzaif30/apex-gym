/** Written content for the public pages. Contact details are samples: replace them with the real ones. */
export const GYM = {
  address: '100 Olympic Way',
  email: 'hello@apexgym.example',
  phone: '+00 000 000 0000',
  hours: 'Monday to Saturday, 6:00 AM to 10:00 PM',
};

export const PROGRAMS = [
  {
    slug: 'cardio', name: 'Cardio', image: 'cardio', tagline: 'Build an engine that lasts',
    intro: 'Interval rides, rowing and treadmill work that raise your fitness without wearing down your joints.',
    points: ['Two interval sessions and one steady session a week', 'Heart-rate zones explained in plain language', 'Good for beginners: every session scales to you'],
    week: [['Monday', '30 min intervals on the bike'], ['Wednesday', '20 min row and core'], ['Friday', '40 min steady run or walk']],
  },
  {
    slug: 'fitness', name: 'Fitness', image: 'fitness', tagline: 'Feel better in everyday life',
    intro: 'A balanced mix of strength, mobility and cardio in small group classes.',
    points: ['Full-body sessions, about 45 minutes', 'Mobility work built into every class', 'No experience needed'],
    week: [['Tuesday', 'Full-body strength class'], ['Thursday', 'Mobility and core'], ['Saturday', 'Mixed circuit']],
  },
  {
    slug: 'workout', name: 'Strength', image: 'workout', tagline: 'Learn the lifts, then load them',
    intro: 'Squat, hinge, press and pull, taught step by step, with weights that go up only when your form is ready.',
    points: ['Coached technique before heavy weight', 'Simple progression you can track', 'Use the Rep Counter in the member app to check your depth'],
    week: [['Monday', 'Squat and press'], ['Wednesday', 'Deadlift and row'], ['Friday', 'Squat, bench and carries']],
  },
  {
    slug: 'bodybuilding', name: 'Bodybuilding', image: 'bodybuilding', tagline: 'Build muscle with a plan',
    intro: 'Higher-volume training split by muscle group, with recovery and food planned around it.',
    points: ['Four-day split with clear set targets', 'Exercise swaps for every machine', 'Pairs well with a nutrition add-on'],
    week: [['Monday', 'Chest and triceps'], ['Tuesday', 'Back and biceps'], ['Thursday', 'Legs'], ['Friday', 'Shoulders and arms']],
  },
  {
    slug: 'exercise', name: 'Functional Training', image: 'exercise', tagline: 'Move well, stay athletic',
    intro: 'Kettlebells, carries and bodyweight work that carry over to sport and daily life.',
    points: ['Balance, power and coordination', 'Short, focused sessions', 'Easy to combine with a sport'],
    week: [['Tuesday', 'Kettlebell skills'], ['Thursday', 'Bodyweight strength'], ['Saturday', 'Carries and conditioning']],
  },
];

export const TRAINERS = [
  { name: 'Marcus Vance', image: 'trainer-1', role: 'Strength coach', detail: 'NASM-CPT, CSCS', bio: 'Teaches the big lifts with patience. His rule: earn the weight with clean reps first.' },
  { name: 'Elena Rostova', image: 'trainer-2', role: 'Nutrition coach', detail: 'M.Sc. Sports Nutrition', bio: 'Builds eating plans around the food you already like, so they last longer than two weeks.' },
  { name: 'Daniel Hart', image: 'trainer-3', role: 'Functional training', detail: 'Mobility and kettlebells', bio: 'Helps desk workers move well again, one hip hinge at a time.' },
  { name: 'Sofia Lind', image: 'trainer-4', role: 'Group fitness', detail: 'Classes and conditioning', bio: 'Runs our busiest classes, and always has an easier and a harder version ready.' },
];

export const POSTS = [
  {
    slug: 'first-month-in-the-gym', image: 'post-1', title: 'Your first month in the gym', minutes: 3,
    summary: 'Three sessions a week, five movements, and no need to feel sore every day.',
    body: [
      ['Start smaller than you think', 'Most people quit because they begin with six days a week. Start with three. A missed session is then easy to make up, and you finish the month wanting more.'],
      ['Learn five movements', 'Squat, hinge, push, pull and carry cover almost everything your body does. Pick one exercise for each and repeat them all month. Repetition is how technique becomes automatic.'],
      ['Add weight slowly', 'When every rep of every set looks the same, add the smallest plate available. If your last reps change shape, stay where you are for another week.'],
      ['Track visits, not perfection', 'Showing up is the habit you are building. That is why our app counts a streak and forgives a rest day between sessions.'],
    ],
  },
  {
    slug: 'eat-for-training', image: 'post-2', title: 'Eating for training, without a strict diet', minutes: 3,
    summary: 'A simple plate, enough protein, and water. That covers most of it.',
    body: [
      ['Build a simple plate', 'Fill half with vegetables or fruit, a quarter with protein and a quarter with rice, bread or potatoes. Have a bigger portion of carbohydrates on training days.'],
      ['Spread your protein', 'Include some protein in every meal: eggs, yoghurt, lentils, chicken or fish. It is easier than trying to fit it all into dinner.'],
      ['Eat before, but not right before', 'A normal meal two to three hours before training works well. If you are short on time, a banana is enough.'],
      ['Ask a professional when it matters', 'If you have a medical condition or a specific goal, speak to a doctor or a qualified dietitian before you change how you eat.'],
    ],
  },
  {
    slug: 'why-streaks-work', image: 'post-3', title: 'Why streaks work, and when to break one', minutes: 2,
    summary: 'Habits need a visible record. They also need rest days.',
    body: [
      ['A streak makes progress visible', 'Fitness changes slowly, and it is hard to see from one week to the next. A number that goes up each visit gives you something to notice today.'],
      ['Rest is part of the plan', 'Muscles adapt between sessions. A streak that punishes rest teaches the wrong lesson, so ours allows a rest day in between.'],
      ['Know when to stop', 'If you are ill or something hurts, stop. You can pause your membership, and your streak waits for you.'],
    ],
  },
];

export const FAQS = [
  ['When are you open?', `${GYM.hours}. We are closed on Sundays.`],
  ['How do I join?', 'Choose a plan and fill in the registration form. Your account is created straight away, and you pay at the front desk to activate it.'],
  ['How does check-in work?', 'Open the member app and scan the QR code on the gate screen. The code changes every 30 seconds, so a photo of it stops working. If you have trouble, reception can check you in.'],
  ['Does the Rep Counter record me?', 'No. Your camera video is processed inside your own browser and is never uploaded. Only the exercise, the rep count, the time and the form score are saved.'],
  ['Can I pause my membership?', 'Yes. Ask reception to pause it. Your expiry date moves by the same number of days, and your streak is kept.'],
  ['How do I pay for shop orders?', 'Cash on delivery. We never ask for card details on this site.'],
  ['How do I follow my order?', 'Use your order code and phone number on the Track Order page.'],
];

export const LEGAL = {
  privacy: {
    title: 'Privacy',
    sections: [
      ['What we store', 'Your name, contact details, membership, payments, check-ins and the workouts you save. If you order from the shop, we also keep your delivery address.'],
      ['Camera', 'QR scanning and the Rep Counter process video on your own device. The video is not sent to us or stored.'],
      ['Messages', 'Membership reminders are sent only if you agreed to receive them. You can change this at any time under Add-ons & Privacy.'],
      ['Browser storage', 'We keep your login, cart and wishlist in your browser. We use no advertising or tracking cookies.'],
      ['Your choices', 'Ask at reception to see, correct or delete your data.'],
    ],
  },
  terms: {
    title: 'Terms',
    sections: [
      ['Membership', 'Your membership is personal and starts once payment is confirmed. It runs until the expiry date shown in your account.'],
      ['Gate access', 'Check in once per visit with your own account. Please do not share your login.'],
      ['Training safely', 'Follow staff instructions and stop if something hurts. If you have a health condition, talk to your doctor before you start.'],
      ['App guidance', 'Rep counts, form tips, calorie estimates and coach answers are general guidance, not medical advice.'],
    ],
  },
  shipping: {
    title: 'Shipping & Returns',
    sections: [
      ['Delivery', 'Orders are packed within one working day. You pay in cash when they arrive.'],
      ['Tracking', 'Every order gets a code. Use it with your phone number on the Track Order page.'],
      ['Returns', 'Return unopened items within 14 days for a refund. Opened supplements cannot be returned for hygiene reasons.'],
      ['Damaged items', 'Send us a message through the contact page with your order code, and we will replace the item.'],
    ],
  },
};
