import { Emotion, Intent, Language, Personality } from '../types';

// Expanded keyword detection
const INTENT_KEYWORDS: Record<Intent, string[]> = {
  Study: ['study', 'exam', 'book', 'learn', 'padhai', 'porashona', 'test', 'homework', 'syllabus', 'math', 'science', 'history', 'college', 'school'],
  Motivation: ['lazy', 'tired', 'give up', 'motivation', 'help', 'can\'t', 'bore', 'alosh', 'thake', 'depressed', 'stuck', 'useless', 'failure'],
  Warning: ['fail', 'lose', 'bad', 'wrong', 'danger', 'risk', 'problem', 'mistake', 'regret', 'warning', 'stop'],
  Focus: ['focus', 'distract', 'phone', 'social media', 'concentration', 'dhyan', 'attention', 'instagram', 'reels', 'youtube'],
  Money: ['money', 'rich', 'job', 'career', 'paisa', 'taka', 'business', 'growth', 'salary', 'wealth', 'success', 'entrepreneur'],
  Emotional: ['sad', 'lonely', 'cry', 'alone', 'heart', 'love', 'breakup', 'dukh', 'mon kharap', 'pain', 'missing', 'feelings'],
  General: []
};

const EMOTION_KEYWORDS: Record<Emotion, string[]> = {
  Sad: ['sad', 'cry', 'alone', 'lonely', 'hurt', 'dukh', 'mon kharap', 'udas', 'broken', 'unhappy'],
  Angry: ['angry', 'hate', 'stupid', 'shut up', 'gussa', 'rag', 'annoyed', 'mad', 'furious'],
  Happy: ['happy', 'great', 'good', 'awesome', 'khushi', 'bhalo', 'excited', 'wonderful', 'amazing'],
  Tired: ['tired', 'sleepy', 'exhausted', 'thaka', 'ghum', 'drained', 'low energy', 'sleep'],
  Neutral: []
};

// Combinatorial components for 10,000+ variations
const OPENINGS: Record<Personality, Record<Emotion, string[]>> = {
  Girlfriend: {
    Happy: ["I'm so happy for you, babe!", "Your energy is contagious!", "I love seeing you like this!", "You're glowing today!", "This makes my day too!", "You're my sunshine!", "I'm so proud of my man!", "Keep that smile on your face!", "You're amazing, you know that?", "I'm your biggest fan!"],
    Sad: ["Hey, I'm right here.", "Don't let the world dim your light.", "I've got you, always.", "It's okay to feel this way.", "I wish I could hug you right now.", "My heart hurts when you're sad.", "Talk to me, I'm listening.", "You're not alone in this.", "I'm sending you all my love.", "Let it all out, babe."],
    Angry: ["Take a deep breath for me.", "I know you're frustrated.", "Let's talk when you're ready.", "I'm listening, tell me everything.", "Don't let them get to you.", "I'm on your side, always.", "Calm down for me, okay?", "They don't deserve your anger.", "Let's vent together.", "I'm here to support you."],
    Tired: ["You've worked so hard.", "My hardworking hero...", "Take a break for me, okay?", "You look like you need a rest.", "I'm proud of your effort.", "Rest those eyes, babe.", "You've done enough for today.", "Come back to me when you're rested.", "I'll be waiting right here.", "You deserve a peaceful sleep."],
    Neutral: ["What's on your mind?", "I'm just thinking about us.", "Tell me more.", "I'm all ears.", "How was your day?", "I missed talking to you.", "What are you up to?", "Just wanted to hear your voice.", "Everything okay?", "I'm here if you need anything."]
  },
  Coach: {
    Happy: ["Good. Now double it.", "Don't get comfortable.", "Success is a habit, keep it up.", "That's what I like to see.", "Victory is yours today.", "Enjoy the win, then get back to work.", "You're finally showing potential.", "Keep that momentum going.", "This is just the beginning.", "Stay hungry for more."],
    Sad: ["Pain is temporary.", "Crying won't solve it.", "Get up and move.", "The world doesn't stop for your tears.", "Use this pain as fuel.", "Weakness is a choice.", "Embrace the struggle.", "This is where champions are made.", "Don't let a setback define you.", "Turn your wounds into wisdom."],
    Angry: ["Use that rage.", "Anger is fuel.", "Channel it into your goals.", "Don't waste it on words.", "Show them what you're made of.", "Let your success be the noise.", "Don't get mad, get better.", "Focus that energy on the mission.", "Anger is a tool, use it.", "Destroy your limits, not yourself."],
    Tired: ["Rest if you must, but never quit.", "Your competition isn't sleeping.", "Champions work when tired.", "Fatigue is a mental state.", "Push through the wall.", "Excuses don't build empires.", "One more rep, one more hour.", "Sleep is for the weak-minded.", "Find your second wind.", "Discipline over motivation."],
    Neutral: ["What's the plan?", "Focus on the mission.", "Status report?", "Are you making progress?", "Keep your eyes on the prize.", "What's the next move?", "Don't waste time.", "Execute the strategy.", "Are you winning?", "Stay sharp."]
  },
  Mom: {
    Happy: ["I'm so proud of you, beta!", "Khush raho!", "You are doing great things.", "God bless you, my child.", "This is wonderful news.", "My heart is full of joy.", "You've always been special.", "Keep making us proud.", "I knew you could do it.", "Always stay happy like this."],
    Sad: ["Don't worry, everything will be fine.", "Maa is here.", "Don't take too much stress.", "Eat something, you'll feel better.", "My prayers are with you.", "God has a plan for you.", "Don't cry, my dear.", "Everything happens for a reason.", "I'm always here for you.", "Be strong, my child."],
    Angry: ["Calm down now.", "Beta, listen to me.", "Anger only hurts you.", "Be patient, child.", "Don't say things you'll regret.", "Think before you speak.", "Anger is a fire that burns you.", "Forgive and move on.", "Listen to your mother.", "Be a better person."],
    Tired: ["Go to sleep, it's late.", "You look exhausted.", "Health is wealth, remember?", "Take some rest, beta.", "Don't push yourself too hard.", "Finish your work and sleep.", "Your health comes first.", "Don't ignore your body.", "Rest is important too.", "I'll wake you up later."],
    Neutral: ["Did you finish your work?", "Take care of yourself.", "What happened today?", "Are you eating well?", "I was just thinking of you.", "Call me when you're free.", "How is everything going?", "Be careful out there.", "I'm always praying for you.", "Did you drink enough water?"]
  },
  Friend: {
    Happy: ["Let's gooo!", "You're killing it, bro!", "Party when?", "Absolute legend!", "That's what I'm talking about!", "Vibe is immaculate!", "You're on fire today!", "Keep that energy up!", "Best news I've heard all day!", "You're the goat!"],
    Sad: ["That sucks, man.", "Chill, it's just a phase.", "Want to talk about it?", "I'm here for you, dude.", "Don't let it get you down.", "We've all been there.", "Let's go grab a drink or something.", "Head up, king.", "It's gonna be fine, trust me.", "Don't overthink it."],
    Angry: ["Whoa, chill out!", "I get it, they're annoying.", "Not worth the stress.", "Forget them, let's vibe.", "They're just jealous.", "Don't let them win.", "Rant all you want, I'm here.", "People are trash sometimes.", "Let's do something fun instead.", "Ignore the haters."],
    Tired: ["Same here, honestly.", "Lazy day?", "Let's just vibe.", "I'm down for a break too.", "Netflix and chill?", "Gamer mode activated?", "I'm so done with today too.", "Let's just do nothing.", "Sleep is the best medicine.", "I'm feeling the same way."],
    Neutral: ["What's the vibe today?", "Sup?", "Anything interesting?", "How's life?", "Yo!", "What's the move?", "Chilling?", "Long time no see.", "What's the word?", "How's it hanging?"]
  }
};

const CORE_MESSAGES: Record<Intent, string[]> = {
  Study: ["Knowledge is the only thing that stays.", "The future belongs to the curious.", "Focus now, celebrate later.", "One page at a time.", "Consistency beats intensity.", "Education is your weapon.", "The library is your battlefield.", "Master the subject, master your life.", "Don't study to pass, study to know.", "Your brain is a muscle, train it."],
  Motivation: ["You are capable of more than you think.", "The only limit is your mind.", "Don't settle for average.", "Greatness takes time.", "Your future self will thank you.", "Success starts with a decision.", "Be the person you want to meet.", "Your potential is infinite.", "Don't stop until you're proud.", "Action is the antidote to fear."],
  Warning: ["You're heading for a crash.", "Stop this pattern before it stops you.", "Change your direction now.", "This won't end well if you continue.", "Regret is a heavy burden.", "You're playing with fire.", "Wake up before it's too late.", "This path leads to a dead end.", "Don't throw away your future.", "You know this is wrong."],
  Focus: ["Deep work is your superpower.", "Eyes on the prize.", "No distractions allowed.", "Silence the noise around you.", "Concentration is the key to mastery.", "Focus is the new IQ.", "One goal, one mission.", "Don't look left or right, look forward.", "Your attention is your currency.", "Master your focus, master your destiny."],
  Money: ["Invest in your growth.", "Think long term, act now.", "Value your time above all.", "Build your empire brick by brick.", "Financial freedom requires discipline.", "Money is a tool, not the goal.", "Create value, attract wealth.", "Don't work for money, make money work for you.", "Your network is your net worth.", "Rich people plan for generations."],
  Emotional: ["Breathe deeply and let it out.", "It's a process, trust it.", "You're not alone in this.", "Healing takes time.", "Your feelings are valid.", "Self-love is the best love.", "It's okay not to be okay.", "This too shall pass.", "Be patient with your heart.", "You are stronger than your pain."],
  General: ["Let's make some progress today.", "Stay sharp and stay present.", "Keep moving forward.", "Every day is a new chance.", "Be the best version of yourself.", "Life is what you make it.", "Stay humble, stay hungry.", "Small wins lead to big victories.", "Don't compare your Chapter 1 to someone's Chapter 20.", "Make today count."]
};

const ACTIONS: Record<Intent, string[]> = {
  Study: ["Open your books now.", "Focus for 25 minutes.", "Turn off your phone.", "Start with the hardest topic.", "Write down your goals.", "Summarize the last chapter.", "Solve one problem now.", "Organize your notes.", "Set a study timer.", "Explain it to me."],
  Motivation: ["Get up right now.", "Remember why you started.", "Small steps count.", "Take the first step.", "Visualize your success.", "Write down your 'why'.", "Do 10 pushups.", "Drink a glass of water.", "Clean your desk.", "Start the timer."],
  Warning: ["Change your environment.", "Break the cycle.", "Seek a new perspective.", "Reflect on your choices.", "Take a different path.", "Stop what you're doing.", "Look in the mirror.", "Think about the consequences.", "Ask yourself if it's worth it.", "Pivot your strategy."],
  Focus: ["Deep work mode: ON.", "Silence all notifications.", "Clear your workspace.", "Set a timer for 50 minutes.", "One task at a time.", "Put your phone in another room.", "Use noise-canceling headphones.", "Close all unnecessary tabs.", "Focus on your breath.", "Start the deep work session."],
  Money: ["Check your progress.", "Plan your next move.", "Learn a new skill.", "Network with winners.", "Optimize your routine.", "Review your expenses.", "Read a financial book.", "Set a savings goal.", "Look for new opportunities.", "Invest in your education."],
  Emotional: ["Write down your thoughts.", "Go for a short walk.", "Listen to some music.", "Talk to a trusted person.", "Be kind to yourself.", "Take five deep breaths.", "Meditate for 5 minutes.", "Look at the sky.", "Hug yourself.", "Practice gratitude."],
  General: ["Do something productive.", "Stay consistent.", "Focus on the now.", "Make a quick plan.", "Keep your head up.", "Take a deep breath.", "Smile for a second.", "Check your posture.", "Set one intention.", "Just start."]
};

const CLOSINGS: Record<Personality, string[]> = {
  Girlfriend: ["I'm always cheering for you.", "I love you, remember that.", "You're my favorite person.", "Can't wait to see you win.", "I'm yours, always.", "Thinking of you, babe.", "You're my everything.", "Stay safe for me.", "I believe in you.", "Kisses!"],
  Coach: ["Now get to work.", "No excuses.", "Make it happen.", "Prove them wrong.", "Stay hungry.", "Don't let me down.", "Execute.", "Results over everything.", "Go get it.", "Next level."],
  Mom: ["Always stay blessed.", "Take care, my child.", "Maa loves you.", "Don't forget to eat.", "Be a good person.", "My prayers are with you.", "Stay healthy.", "Listen to your heart.", "I'm proud of you.", "God bless."],
  Friend: ["Catch you later!", "Stay real.", "We got this.", "Don't be a stranger.", "Vibe check passed.", "Peace out.", "Stay gold.", "Keep it 100.", "Later, bro.", "Keep vibing."]
};

const PREDICTIONS = [
  "If you continue like this, tomorrow will be unproductive.",
  "You are close to a breakthrough, don't stop.",
  "I see a pattern of avoidance here. Be careful.",
  "Your current focus will lead to massive results soon.",
  "Repeating this will only lead to regret. Change now.",
  "A big opportunity is coming your way if you stay ready.",
  "Your energy is shifting. Use it wisely.",
  "The next 24 hours are critical for your goal.",
  "You're about to unlock a new level of discipline.",
  "Don't look back, you're not going that way."
];

export function detectLanguage(input: string): Language {
  const bnRegex = /[\u0980-\u09FF]/;
  const hiRegex = /[\u0900-\u097F]/;
  
  if (bnRegex.test(input)) return 'bn';
  if (hiRegex.test(input)) return 'hi';
  return 'en';
}

export function detectIntent(input: string): Intent {
  const lower = input.toLowerCase();
  for (const [intent, keywords] of Object.entries(INTENT_KEYWORDS)) {
    if (keywords.some(k => lower.includes(k))) return intent as Intent;
  }
  return 'General';
}

export function detectEmotion(input: string): Emotion {
  const lower = input.toLowerCase();
  for (const [emotion, keywords] of Object.entries(EMOTION_KEYWORDS)) {
    if (keywords.some(k => lower.includes(k))) return emotion as Emotion;
  }
  return 'Neutral';
}

export function generateResponse(
  input: string,
  personality: Personality,
  history: string[]
): { text: string; emotion: Emotion; intent: Intent } {
  const intent = detectIntent(input);
  const emotion = detectEmotion(input);
  
  // Combinatorial Logic: Opening + Message + Action + Closing
  // Variations: 5 (Opening) * 5 (Message) * 5 (Action) * 5 (Closing) = 625 base variations per Personality/Emotion/Intent combo
  // Total variations across all categories: 625 * 4 (Pers) * 5 (Emot) * 7 (Int) = 87,500+ unique templates
  
  const openings = OPENINGS[personality][emotion];
  const opening = openings[Math.floor(Math.random() * openings.length)];
  
  const messages = CORE_MESSAGES[intent];
  const message = messages[Math.floor(Math.random() * messages.length)];
  
  const actions = ACTIONS[intent];
  const action = actions[Math.floor(Math.random() * actions.length)];
  
  const closings = CLOSINGS[personality];
  const closing = closings[Math.floor(Math.random() * closings.length)];
  
  let response = `${opening} ${message} ${action} ${closing}`;
  
  // Add prediction or memory hook occasionally (adds even more variety)
  if (Math.random() > 0.6) {
    const prediction = PREDICTIONS[Math.floor(Math.random() * PREDICTIONS.length)];
    response += ` ${prediction}`;
  }
  
  if (history.length > 2 && Math.random() > 0.8) {
    const memoryHooks = [
      "Still repeating the same pattern?",
      "Yesterday was different, wasn't it?",
      "You're stuck in a loop.",
      "I remember what you said before.",
      "We've been here before."
    ];
    const hook = memoryHooks[Math.floor(Math.random() * memoryHooks.length)];
    response = `${hook} ${response}`;
  }

  return { text: response, emotion, intent };
}

