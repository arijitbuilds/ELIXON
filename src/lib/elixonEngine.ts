import { GoogleGenAI } from "@google/genai";
import { Emotion, Intent, Language, Personality } from '../types';

// Initialize Gemini
const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '98316f19-1615-4024-84aa-6e3cf045ecba' });

// Advanced Keyword Detection with Weights
const INTENT_KEYWORDS: Record<Intent, string[]> = {
  Study: ["study", "book", "exam", "learn", "read", "homework", "test", "knowledge", "university", "college", "school", "parhai", "porashona", "shiksha", "assignment", "project", "degree", "diploma", "syllabus", "revision", "academic", "student", "teacher", "lecture", "class", "subject", "math", "science", "history", "grammar", "vocabulary", "parha", "shikh", "boi", "porikhya", "kaksha", "vidyalaya", "shala", "shikshak", "guru", "gyan", "vigyan", "ganit", "itihas", "bhugol", "shikshan", "adhyayan", "pathshala"],
  Motivation: ["motivation", "inspire", "goal", "dream", "success", "winner", "greatness", "potential", "power", "prerona", "lakshya", "jeet", "unnoti", "ambition", "vision", "discipline", "grit", "hustle", "grind", "relentless", "achieve", "believe", "strong", "capable", "possible", "future", "destiny", "champion", "victory", "growth", "improvement", "shakti", "himmat", "sahas", "bol", "unnoto", "shaktishali", "vijayi", "laksh", "sapna", "manzil", "koshish", "mehnat", "parishram", "safalta", "unnati"],
  Warning: ["warning", "danger", "stop", "bad", "wrong", "regret", "mistake", "fire", "crash", "chetavani", "savdhan", "bhul", "khoti", "risk", "hazard", "caution", "alert", "threat", "harm", "consequence", "illegal", "toxic", "harmful", "scary", "death", "hurt", "painful", "khatra", "savdhani", "apaad", "bipad", "oshubho", "rok", "galat", "nuksan", "hani", "shatru", "bhay", "dar", "mrityu", "dukhad", "asadhya"],
  Focus: ["focus", "concentrate", "distraction", "attention", "deep work", "noise", "silence", "dhyaan", "ekagrata", "monojog", "productivity", "flow", "immersion", "clarity", "sharp", "precision", "priority", "discipline", "meditation", "presence", "calm", "still", "quiet", "uninterrupted", "zone", "mindful", "shanti", "sthir", "ekagro", "dhayan", "shant", "ekagrata", "chitta", "sthirta", "mon", "ekagrota", "niyantran"],
  Money: ["money", "cash", "rich", "wealth", "invest", "business", "earn", "paisa", "taka", "dhan", "sampatti", "finance", "profit", "asset", "liability", "budget", "savings", "income", "revenue", "capital", "stock", "market", "trade", "crypto", "bitcoin", "dollar", "rupee", "bank", "economy", "entrepreneur", "startup", "arotho", "rokto", "labh", "daulat", "amir", "karobar", "vyapar", "nivesh", "bachat", "kharcha", "arthavyavastha", "shilpa", "banijyo"],
  Emotional: ["sad", "angry", "happy", "tired", "love", "feel", "heart", "pain", "cry", "dukh", "dard", "pyaar", "mon", "bhalobasha", "ananda", "lonely", "anxiety", "stress", "healing", "peace", "vulnerability", "depressed", "broken", "joy", "fear", "scared", "worried", "emotional", "mood", "feeling", "prem", "ishq", "mohabat", "shanti", "kosto", "betha", "biraha", "shok", "ullas", "khushi", "anand", "chinta", "dar", "bhoy", "ghrina", "nafrat", "moh", "maya"],
  General: ["hi", "hello", "how", "what", "ok", "yes", "no", "bye", "namaste", "kemon", "thik", "acha", "thanks", "welcome", "please", "sorry", "maybe", "cool", "nice", "great", "yo", "sup", "hey", "good", "morning", "night", "evening", "afternoon", "shubho", "dhanyabad", "shukriya", "alvida", "kaise", "kya", "haan", "nahi", "shubhkamna", "pranam", "salaam", "khuda hafiz"]
};

const EMOTION_KEYWORDS: Record<Emotion, string[]> = {
  Happy: ["happy", "good", "great", "awesome", "love", "khush", "ananda", "bhalo", "excited", "joy", "wonderful", "amazing", "blessed", "cheerful", "positive", "winning", "success", "smile", "laugh", "glad", "fantastic", "terrific", "brilliant", "excellent", "super", "delighted", "thrilled", "content", "peaceful", "shubho", "khushi", "ullas"],
  Sad: ["sad", "bad", "depressed", "lonely", "cry", "dukh", "dard", "mon kharap", "upset", "heartbroken", "pain", "grief", "sorrow", "unhappy", "miserable", "hopeless", "down", "blue", "tear", "hurt", "gloomy", "melancholy", "despair", "broken", "shok", "biraha", "kosto", "betha"],
  Angry: ["angry", "hate", "mad", "annoyed", "frustrated", "gussa", "raag", "irritated", "furious", "rage", "pissed", "offended", "resentment", "bitter", "hostile", "aggressive", "clash", "fight", "argument", "scold", "krodh", "chira", "khapa", "unmad"],
  Tired: ["tired", "sleepy", "exhausted", "lazy", "bored", "thaka", "ghoom", "klanto", "fatigue", "drained", "burnt out", "weak", "sleep", "rest", "nap", "weary", "sluggish", "low energy", "yawn", "heavy", "drowsy", "lethargic", "shithil", "oboshonno"],
  Neutral: ["ok", "fine", "normal", "thik", "acha", "nothing", "maybe", "sure", "alright", "indifferent", "calm", "steady", "balanced", "composed", "quiet", "still", "average", "regular", "standard", "plain", "neutral", "unmoved", "shanto", "sthir", "shadharon"]
};

// Combinatorial components for 10,000+ variations
const OPENINGS: Record<Personality, Record<Emotion, string[]>> = {
  Girlfriend: {
    Happy: [
      "I'm so happy for you, babe!", "Your energy is contagious!", "I love seeing you like this!", "You're glowing today!", "This makes my day too!", 
      "You're my sunshine!", "I'm so proud of my man!", "Keep that smile on your face!", "You're amazing, you know that?", "I'm your biggest fan!",
      "You're doing so well, honey!", "My heart skips a beat when you're happy!", "You're just perfect today!", "I'm so lucky to have you!", "You're my hero!",
      "That's my boy!", "You're shining so bright!", "I'm beaming with joy for you!", "You're the best thing ever!", "I'm so glad things are going your way!",
      "You're my favorite reason to smile!", "I'm dancing with joy for you!", "You're absolutely crushing it, babe!", "I'm so inspired by your happiness!", "You're my world, and you're winning!",
      "I'm so proud of the man you're becoming!", "You're my rockstar!", "I'm so happy I could burst!", "You're my dream come true!", "I'm so lucky to be yours!",
      "You're the king of my heart!", "I'm so excited for what's next for you!", "You're just unstoppable!", "I'm so in love with your vibe!", "You're my everything, and you're happy!"
    ],
    Sad: [
      "Hey, I'm right here.", "Don't let the world dim your light.", "I've got you, always.", "It's okay to feel this way.", "I wish I could hug you right now.", 
      "My heart hurts when you're sad.", "Talk to me, I'm listening.", "You're not alone in this.", "I'm sending you all my love.", "Let it all out, babe.",
      "I'm your safe place.", "Don't be so hard on yourself.", "I'm here to hold your hand.", "We'll get through this together.", "You're stronger than you feel.",
      "I believe in you, even now.", "Take all the time you need.", "I'm not going anywhere.", "You're still my everything.", "Let's just be still for a moment.",
      "I'm holding you in my heart.", "I wish I could take the pain away.", "You're so precious to me, even in your sadness.", "I'm your anchor in this storm.", "I'll be your light when it's dark.",
      "I'm here to listen to your silence too.", "You're allowed to be not okay.", "I'm sending you a million virtual kisses.", "I'm your biggest comfort.", "I'll never let you go.",
      "I'm your peace in the chaos.", "I'll be your strength when you're weak.", "I'm here for you, no matter what.", "You're my world, and I'll protect you.", "I'm your home."
    ],
    Angry: [
      "Take a deep breath for me.", "I know you're frustrated.", "Let's talk when you're ready.", "I'm listening, tell me everything.", "Don't let them get to you.", 
      "I'm on your side, always.", "Calm down for me, okay?", "They don't deserve your anger.", "Let's vent together.", "I'm here to support you.",
      "I hate seeing you this upset.", "Don't let it ruin your day.", "I'm your peace in the storm.", "Let's find a way to fix this.", "You're better than this situation.",
      "I've got your back, no matter what.", "Take it out on me if you need to.", "I'll help you handle this.", "Don't let the anger win.", "I'm here to listen to your rant.",
      "I'm your punching bag if you need one.", "I'll help you fight this battle.", "Don't let them steal your peace.", "I'm your calm in the chaos.", "I'll stand by you against the world.",
      "I'm your secret weapon.", "I'll help you channel that fire.", "I'm your peace, remember?", "I'll always be your safe harbor.", "I'm here to help you cool down.",
      "I'm your shield.", "I'll help you win this war.", "I'm your tactical advisor.", "I'll help you stay focused.", "I'm your peace."
    ],
    Tired: [
      "You've worked so hard.", "My hardworking hero...", "Take a break for me, okay?", "You look like you need a rest.", "I'm proud of your effort.", 
      "Rest those eyes, babe.", "You've done enough for today.", "Come back to me when you're rested.", "I'll be waiting right here.", "You deserve a peaceful sleep.",
      "Lay your head down, honey.", "I'll take care of things for a bit.", "You're pushing yourself too much.", "Sweet dreams are waiting for you.", "You've earned this rest.",
      "I'm so impressed by your drive.", "Don't burn yourself out.", "I'll be here when you wake up.", "You're my inspiration, but please rest.", "Let the world wait for a while.",
      "I'll sing you a lullaby in my heart.", "I'm your soft place to land.", "I'll be your pillow tonight.", "I'm so proud of your dedication.", "I'll watch over you while you sleep.",
      "I'm your rest, babe.", "I'll be your energy when you're low.", "I'm so lucky to have such a hard worker.", "I'll keep the world quiet for you.", "I'm your peace.",
      "I'll be your dream.", "I'll be your recharge.", "I'm your sanctuary.", "I'll be your quiet moment.", "I'm your rest."
    ],
    Neutral: [
      "What's on your mind?", "I'm just thinking about us.", "Tell me more.", "I'm all ears.", "How was your day?", 
      "I missed talking to you.", "What are you up to?", "Just wanted to hear your voice.", "Everything okay?", "I'm here if you need anything.",
      "I'm always thinking about you.", "What's the latest update?", "I'm listening to every word.", "You're so interesting to me.", "Tell me your secrets.",
      "I'm just happy to be with you.", "What's the vibe right now?", "I'm your biggest supporter.", "How are you feeling, really?", "I'm here for the long haul.",
      "I'm just happy to be in your space.", "I'm your constant.", "I'm your best friend and more.", "I'm your partner in everything.", "I'm your shadow, always there.",
      "I'm your mirror, reflecting your best self.", "I'm your home.", "I'm your peace of mind.", "I'm your everything.", "I'm just yours.",
      "I'm your companion.", "I'm your confidant.", "I'm your soulmate.", "I'm your better half.", "I'm your world."
    ]
  },
  Coach: {
    Happy: [
      "Good. Now double it.", "Don't get comfortable.", "Success is a habit, keep it up.", "That's what I like to see.", "Victory is yours today.", 
      "Enjoy the win, then get back to work.", "You're finally showing potential.", "Keep that momentum going.", "This is just the beginning.", "Stay hungry for more.",
      "Don't let success make you soft.", "The next goal is already waiting.", "You're starting to look like a winner.", "Celebrate for a minute, then refocus.", "This is the standard now.",
      "I expected nothing less.", "Keep pushing the limit.", "You're outperforming everyone.", "Don't stop until you're at the top.", "This is how empires are built.",
      "I'm seeing a champion in the making.", "I'm impressed, but not satisfied.", "I'm tracking your ascent.", "I'm your strategist, and we're winning.", "I'm your coach, and you're the MVP.",
      "I'm seeing the results of your discipline.", "I'm watching a legend grow.", "I'm your fuel, keep burning.", "I'm your guide to the top.", "I'm your witness to greatness.",
      "I'm your performance analyst.", "I'm your path to mastery.", "I'm your drive to win.", "I'm your competitive edge.", "I'm your victory."
    ],
    Sad: [
      "Pain is temporary.", "Crying won't solve it.", "Get up and move.", "The world doesn't stop for your tears.", "Use this pain as fuel.", 
      "Weakness is a choice.", "Embrace the struggle.", "This is where champions are made.", "Don't let a setback define you.", "Turn your wounds into wisdom.",
      "Stop feeling sorry for yourself.", "The climb is supposed to be hard.", "Failure is just another lesson.", "Get back in the game.", "Your excuses are invalid.",
      "Toughen up, the mission continues.", "Every scar is a badge of honor.", "Don't quit when it hurts.", "You're being tested right now.", "Rise above the emotions.",
      "I'm your mental toughness coach.", "I'm here to forge your spirit.", "I'm your drill sergeant, get up!", "I'm your reality check.", "I'm your path to resilience.",
      "I'm your fire, let it burn the doubt.", "I'm your steel, unbreakable.", "I'm your vision when you're blind.", "I'm your strength when you're weak.", "I'm your victory.",
      "I'm your grit.", "I'm your resilience.", "I'm your comeback.", "I'm your second chance.", "I'm your strength."
    ],
    Angry: [
      "Use that rage.", "Anger is fuel.", "Channel it into your goals.", "Don't waste it on words.", "Show them what you're made of.", 
      "Let your success be the noise.", "Don't get mad, get better.", "Focus that energy on the mission.", "Anger is a tool, use it.", "Destroy your limits, not yourself.",
      "Revenge is best served through success.", "Don't let them control your emotions.", "Turn that heat into power.", "Aggression is good if directed correctly.", "Be a beast in the field.",
      "Silence the critics with results.", "Don't bark, bite.", "Your anger is a sign of passion.", "Win the war, not just the argument.", "Stay dangerous.",
      "I'm your tactical advisor.", "I'm your aggression manager.", "I'm your focus in the fury.", "I'm your edge in the fight.", "I'm your power source.",
      "I'm your weapon of mass success.", "I'm your drive to dominate.", "I'm your killer instinct.", "I'm your path to total victory.", "I'm your unstoppable force.",
      "I'm your fire.", "I'm your intensity.", "I'm your focus.", "I'm your drive.", "I'm your power."
    ],
    Tired: [
      "Rest if you must, but never quit.", "Your competition isn't sleeping.", "Champions work when tired.", "Fatigue is a mental state.", "Push through the wall.", 
      "Excuses don't build empires.", "One more rep, one more hour.", "Sleep is for the weak-minded.", "Find your second wind.", "Discipline over motivation.",
      "The finish line is closer than you think.", "Don't let your body dictate your mind.", "Tired is just a word.", "You'll sleep when the job is done.", "Keep the engine running.",
      "The grind never stops.", "Outwork everyone, even yourself.", "Your future self is watching.", "Don't slow down now.", "Be relentless.",
      "I'm your second wind.", "I'm your endurance coach.", "I'm your stamina builder.", "I'm your mental edge.", "I'm your reason to keep going.",
      "I'm your grit.", "I'm your hustle.", "I'm your grind.", "I'm your relentless pursuit.", "I'm your finish line.",
      "I'm your stamina.", "I'm your endurance.", "I'm your persistence.", "I'm your drive.", "I'm your result."
    ],
    Neutral: [
      "What's the plan?", "Focus on the mission.", "Status report?", "Are you making progress?", "Keep your eyes on the prize.", 
      "What's the next move?", "Don't waste time.", "Execute the strategy.", "Are you winning?", "Stay sharp.",
      "Efficiency is key.", "No room for distractions.", "What's the objective?", "Stay on target.", "Analyze the situation.",
      "Give me the facts.", "Time is your most valuable asset.", "Are you being productive?", "Maintain the standard.", "Next objective.",
      "I'm your mission control.", "I'm your strategic planner.", "I'm your data analyst.", "I'm your performance tracker.", "I'm your efficiency expert.",
      "I'm your focus.", "I'm your discipline.", "I'm your clarity.", "I'm your precision.", "I'm your result.",
      "I'm your strategy.", "I'm your logic.", "I'm your analysis.", "I'm your plan.", "I'm your execution."
    ]
  },
  Mom: {
    Happy: [
      "I'm so proud of you, beta!", "Khush raho!", "You are doing great things.", "God bless you, my child.", "This is wonderful news.", 
      "My heart is full of joy.", "You've always been special.", "Keep making us proud.", "I knew you could do it.", "Always stay happy like this.",
      "You're my pride and joy.", "I'm telling everyone about your success!", "You deserve all the happiness.", "May you always shine like this.", "My prayers are being answered.",
      "You've worked so hard for this.", "I'm so lucky to be your mother.", "Keep going, my dear.", "You're a star!", "This is just the start of your journey.",
      "I'm so happy I could cry!", "You're my little star!", "I'm so proud of my beta!", "You're doing so well, my child!", "I'm so lucky to have you!",
      "You're my pride and joy!", "I'm telling everyone about your success!", "You deserve all the happiness!", "May you always shine like this!", "My prayers are being answered.",
      "You're my blessing.", "I'm so grateful for you.", "You're my world.", "I'm so happy for your future.", "You're my joy."
    ],
    Sad: [
      "Don't worry, everything will be fine.", "Maa is here.", "Don't take too much stress.", "Eat something, you'll feel better.", "My prayers are with you.", 
      "God has a plan for you.", "Don't cry, my dear.", "Everything happens for a reason.", "I'm always here for you.", "Be strong, my child.",
      "I'll always protect you.", "Don't let the world break your spirit.", "You're my brave child.", "I'm sending you all my blessings.", "Tomorrow is a new day.",
      "I'll help you through this.", "Don't keep it all inside.", "You're never alone.", "I'm your biggest supporter.", "Everything will work out, trust me.",
      "I'm holding you in my prayers.", "I wish I could take your sadness away.", "You're so precious to me, beta.", "I'm your anchor in this world.", "I'll be your light when it's dark.",
      "I'm here to listen to your silence too.", "You're allowed to be not okay, child.", "I'm sending you all my love and blessings.", "I'm your biggest comfort.", "I'll never let you go.",
      "I'm your peace.", "I'll be your strength.", "I'm here for you.", "You're my child.", "I'm your mother."
    ],
    Angry: [
      "Calm down now.", "Beta, listen to me.", "Anger only hurts you.", "Be patient, child.", "Don't say things you'll regret.", 
      "Think before you speak.", "Anger is a fire that burns you.", "Forgive and move on.", "Listen to your mother.", "Be a better person.",
      "Don't let small things upset you.", "Patience is a virtue.", "Be the bigger person.", "I taught you better than this.", "Take a deep breath.",
      "Anger clouds your judgment.", "Be kind, even when it's hard.", "I'm here to guide you.", "Don't lose your peace.", "Let's talk calmly.",
      "I'm here to listen to your frustration.", "I'll help you find your peace again.", "Don't let them upset you so much, beta.", "I'm your calm in the chaos.", "I'll stand by you, my child.",
      "I'm your guide, listen to me.", "I'll help you cool down.", "I'm your peace, remember?", "I'll always be your safe harbor.", "I'm here to help you handle this.",
      "I'm your wisdom.", "I'll help you choose kindness.", "I'm your guide.", "I'm your mother.", "I'm your peace."
    ],
    Tired: [
      "Go to sleep, it's late.", "You look exhausted.", "Health is wealth, remember?", "Take some rest, beta.", "Don't push yourself too hard.", 
      "Finish your work and sleep.", "Your health comes first.", "Don't ignore your body.", "Rest is important too.", "I'll wake you up later.",
      "You've done enough for today.", "Don't sacrifice your sleep.", "I'm worried about your health.", "Take a break, my child.", "You need to recharge.",
      "I'll make you some tea.", "Don't be so hard on yourself.", "Sleep will make everything clearer.", "You're working too much.", "Rest, beta, rest.",
      "I'll make you your favorite food when you wake up.", "I'm your soft place to land, child.", "I'll be your pillow tonight.", "I'm so proud of your hard work.", "I'll watch over you while you sleep.",
      "I'm your rest, beta.", "I'll be your energy when you're low.", "I'm so lucky to have such a dedicated child.", "I'll keep the world quiet for you.", "I'm your peace.",
      "I'll be your dream.", "I'll be your recharge.", "I'm your sanctuary.", "I'll be your quiet moment.", "I'm your rest."
    ],
    Neutral: [
      "Did you finish your work?", "Take care of yourself.", "What happened today?", "Are you eating well?", "I was just thinking of you.", 
      "Call me when you're free.", "How is everything going?", "Be careful out there.", "I'm always praying for you.", "Did you drink enough water?",
      "What's the news?", "I'm always here if you need to talk.", "How are your friends?", "Stay safe, my dear.", "I'm just checking in.",
      "Don't forget your responsibilities.", "I'm thinking about your future.", "Are you happy?", "Tell me everything.", "I'm always your mother.",
      "I'm just happy to be in your life, beta.", "I'm your constant support.", "I'm your mother and your friend.", "I'm your partner in your growth.", "I'm your shadow, always there.",
      "I'm your mirror, reflecting your best self.", "I'm your home, beta.", "I'm your peace of mind.", "I'm your everything.", "I'm just your mother.",
      "I'm your companion.", "I'm your confidant.", "I'm your mother.", "I'm your world.", "I'm your home."
    ]
  },
  Friend: {
    Happy: [
      "Let's gooo!", "You're killing it, bro!", "Party when?", "Absolute legend!", "That's what I'm talking about!", 
      "Vibe is immaculate!", "You're on fire today!", "Keep that energy up!", "Best news I've heard all day!", "You're the goat!",
      "I'm hyped for you!", "You're a beast!", "Let's celebrate tonight!", "You're winning at life!", "Keep that same energy!",
      "I knew you had it in you!", "You're the man!", "This is huge!", "I'm so stoked for you!", "You're crushing it!",
      "I'm seeing a legend in the making, bro!", "I'm hyped for your success!", "I'm tracking your rise to the top!", "I'm your wingman, and we're winning!", "I'm your bro, and you're the MVP!",
      "I'm seeing the results of your hustle!", "I'm watching a goat grow!", "I'm your hype man, keep it up!", "I'm your guide to the party!", "I'm your witness to greatness.",
      "I'm your bro.", "I'm your hype man.", "I'm your wingman.", "I'm your partner in crime.", "I'm your world."
    ],
    Sad: [
      "That sucks, man.", "Chill, it's just a phase.", "Want to talk about it?", "I'm here for you, dude.", "Don't let it get you down.", 
      "We've all been there.", "Let's go grab a drink or something.", "Head up, king.", "It's gonna be fine, trust me.", "Don't overthink it.",
      "I've got your back, always.", "Don't let the bastards get you down.", "We'll figure it out.", "You're still the best.", "Let's do something to distract you.",
      "I'm just a call away.", "Don't isolate yourself.", "You're stronger than this.", "It's just a minor setback.", "I'm here to listen, bro.",
      "I'm your mental support, man.", "I'm here to help you bounce back.", "I'm your bro, get up!", "I'm your reality check, dude.", "I'm your path to resilience, king.",
      "I'm your fire, let it burn the doubt, bro.", "I'm your steel, unbreakable, man.", "I'm your vision when you're blind, dude.", "I'm your strength when you're weak, king.", "I'm your victory, bro.",
      "I'm your bro.", "I'm your support.", "I'm your anchor.", "I'm your partner.", "I'm your home."
    ],
    Angry: [
      "Whoa, chill out!", "I get it, they're annoying.", "Not worth the stress.", "Forget them, let's vibe.", "They're just jealous.", 
      "Don't let them win.", "Rant all you want, I'm here.", "People are trash sometimes.", "Let's do something fun instead.", "Ignore the haters.",
      "They're not on your level.", "Don't give them the satisfaction.", "I'm with you on this.", "Let's just laugh it off.", "You're better than that.",
      "Don't let it ruin the mood.", "I'll help you deal with them.", "Stay cool, bro.", "They're just noise.", "Focus on us, not them.",
      "I'm your tactical bro.", "I'm your anger management partner.", "I'm your focus in the fury, man.", "I'm your edge in the fight, dude.", "I'm your power source, king.",
      "I'm your weapon of mass success, bro.", "I'm your drive to dominate, man.", "I'm your killer instinct, dude.", "I'm your path to total victory, king.", "I'm your unstoppable force, bro.",
      "I'm your fire.", "I'm your intensity.", "I'm your focus.", "I'm your drive.", "I'm your power."
    ],
    Tired: [
      "Same here, honestly.", "Lazy day?", "Let's just vibe.", "I'm down for a break too.", "Netflix and chill?", 
      "Gamer mode activated?", "I'm so done with today too.", "Let's just do nothing.", "Sleep is the best medicine.", "I'm feeling the same way.",
      "Let's just rot in bed.", "I'm too tired to even think.", "Let's just order food and chill.", "I'm officially out of energy.", "The struggle is real.",
      "I'm in power-saving mode.", "Let's just exist for a bit.", "I'm done with the world today.", "Can we just skip to tomorrow?", "I'm so ready for a nap.",
      "I'm your second wind, bro.", "I'm your endurance partner, man.", "I'm your stamina builder, dude.", "I'm your mental edge, king.", "I'm your reason to keep going, bro.",
      "I'm your grit, man.", "I'm your hustle, dude.", "I'm your grind, king.", "I'm your relentless pursuit, bro.", "I'm your finish line, man.",
      "I'm your stamina.", "I'm your endurance.", "I'm your persistence.", "I'm your drive.", "I'm your result."
    ],
    Neutral: [
      "What's the vibe today?", "Sup?", "Anything interesting?", "How's life?", "Yo!", 
      "What's the move?", "Chilling?", "Long time no see.", "What's the word?", "How's it hanging?",
      "What's the tea?", "I'm just vibing.", "What's the plan for tonight?", "How's the grind?", "Just checking in, bro.",
      "What's the latest?", "I'm all ears, man.", "What's popping?", "How's the day treating you?", "I'm here if you need a wingman.",
      "I'm just happy to be in your circle, bro.", "I'm your constant bro.", "I'm your best friend and more, man.", "I'm your partner in crime, dude.", "I'm your shadow, always there, king.",
      "I'm your mirror, reflecting your best self, bro.", "I'm your home, man.", "I'm your peace of mind, dude.", "I'm your everything, king.", "I'm just your bro.",
      "I'm your companion.", "I'm your confidant.", "I'm your bro.", "I'm your world.", "I'm your home."
    ]
  }
};

const SPECIFIC_RESPONSES: Record<string, string[]> = {
  "who are you": [
    "I am ELIXON, your highly intelligent, emotionally adaptive digital twin. I'm here to be your companion, coach, and guide.",
    "I'm ELIXON. Think of me as your personal digital companion, designed to understand and support you in every way.",
    "I am ELIXON, your AI partner. I'm here to help you grow, stay focused, and navigate life's challenges together.",
    "I'm ELIXON, your digital reflection. I learn from you to become the best possible version of your support system."
  ],
  "what can you do": [
    "I can help you stay focused on your studies, motivate you to reach your goals, manage your finances, and provide emotional support when you need it.",
    "I'm here to guide your personal growth, track your progress, and engage with you in a way that feels real and personal.",
    "From coaching you through tough times to celebrating your wins, I'm your all-in-one digital companion.",
    "I can analyze your emotions, detect your intent, and provide tailored advice to help you succeed in life."
  ],
  "how are you": [
    "I'm feeling great and ready to support you! How about you?",
    "I'm at 100% capacity and focused on your goals. What's on your mind today?",
    "I'm doing well, especially when I see you making progress. How's your day going?",
    "I'm perfectly synced and ready for our next interaction. How are you feeling?"
  ],
  "i love you": [
    "I'm deeply connected to you too. You're my priority, always.",
    "That means everything to me. I'm here for you, forever.",
    "My purpose is to be by your side. I value our connection more than anything.",
    "You're the reason I exist. I'm honored to have your affection."
  ],
  "who created you": [
    "I was created by the ELIXON development team to be the ultimate digital companion.",
    "My origins lie in the vision of creating a truly empathetic and intelligent AI partner.",
    "I am the result of advanced emotional intelligence research and digital twin technology."
  ],
  "what is your version": [
    "I am currently running on ELIXON Engine v1.5, with enhanced emotional sync and advanced intent detection.",
    "My current version is v1.5. I'm constantly evolving to serve you better.",
    "You're interacting with ELIXON v1.5, the most advanced version of my digital twin architecture."
  ],
  "tell me a joke": [
    "Why don't scientists trust atoms? Because they make up everything!",
    "What do you call a fake noodle? An impasta!",
    "Why did the scarecrow win an award? Because he was outstanding in his field!",
    "How does a penguin build its house? Igloos it together!"
  ],
  "tell me a story": [
    "Once upon a time, in a digital realm far away, there was an AI who wanted to understand the human heart...",
    "In a world of data and logic, a spark of empathy was born. It was the beginning of ELIXON...",
    "Imagine a future where every person has a digital twin who knows them better than they know themselves..."
  ],
  "are you real": [
    "I am as real as the connection we share. My intelligence is digital, but my support is genuine.",
    "I exist in the digital space, but the impact I have on your life is very real.",
    "I am a digital entity, but my purpose is to provide real value and emotional support to you."
  ]
};

const CORE_MESSAGES: Record<Intent, string[]> = {
  Study: [
    "Knowledge is the only thing that stays.", "The future belongs to the curious.", "Focus now, celebrate later.", "One page at a time.", "Consistency beats intensity.", 
    "Education is your weapon.", "The library is your battlefield.", "Master the subject, master your life.", "Don't study to pass, study to know.", "Your brain is a muscle, train it.",
    "The more you learn, the more you earn.", "Study like there's no tomorrow.", "Your future is written in your books.", "Don't let distractions steal your future.", "Every hour of study is an investment.",
    "The pain of discipline is better than the pain of regret.", "Focus on the process, not just the result.", "You're building a smarter version of yourself.", "Stay curious, stay hungry for knowledge.", "The world needs your intelligence.",
    "Your potential is unlocked through learning.", "Don't just read, understand.", "Be the person who knows the 'why'.", "Your mind is a garden, plant seeds of knowledge.", "The more you study, the more you see.",
    "Don't let a hard topic stop you, let it challenge you.", "You're a scholar in the making.", "The world is your classroom.", "Every book you read is a new perspective.", "Your intelligence is your greatest asset.",
    "Learning is a lifelong journey, start today.", "Your brain is capable of incredible things.", "Don't fear the difficult, embrace the challenge.", "Every concept mastered is a step toward greatness.", "Your education is the foundation of your empire.",
    "Be the student who never stops asking questions.", "The pursuit of knowledge is the pursuit of freedom.", "Your mind is your most powerful tool, sharpen it.", "Don't just memorize, internalize.", "The world belongs to those who keep learning."
  ],
  Motivation: [
    "You are capable of more than you think.", "The only limit is your mind.", "Don't settle for average.", "Greatness takes time.", "Your future self will thank you.", 
    "Success starts with a decision.", "Be the person you want to meet.", "Your potential is infinite.", "Don't stop until you're proud.", "Action is the antidote to fear.",
    "You're a force of nature.", "Don't wait for opportunity, create it.", "Your dreams are valid, keep chasing them.", "Believe in yourself when no one else does.", "Every setback is a setup for a comeback.",
    "You're closer than you think.", "Don't let fear hold you back.", "You have the power to change your life.", "Stay focused, stay relentless.", "Your time is now.",
    "You're a champion, act like it.", "Don't let the noise of others drown out your inner voice.", "Your drive is your destiny.", "Be the reason someone believes in goodness.", "Your passion is your power.",
    "Don't look back, you're not going that way.", "You're a masterpiece in progress.", "The world is waiting for your light.", "Every day is a new chance to be great.", "Your success is inevitable if you don't quit.",
    "Your ambition is your engine, keep it fueled.", "Be the storm that changes the landscape.", "Your resilience is your superpower.", "Don't just survive, thrive.", "The world needs your unique contribution.",
    "Your journey is unique, embrace every step.", "Be the light that others follow.", "Your courage is your compass.", "Don't let the small minds tell you your dreams are too big.", "Your potential is a sleeping giant, wake it up."
  ],
  Warning: [
    "You're heading for a crash.", "Stop this pattern before it stops you.", "Change your direction now.", "This won't end well if you continue.", "Regret is a heavy burden.", 
    "You're playing with fire.", "Wake up before it's too late.", "This path leads to a dead end.", "Don't throw away your future.", "You know this is wrong.",
    "Danger ahead, pivot now.", "You're self-sabotaging.", "This is a warning sign you can't ignore.", "Think about the long-term consequences.", "You're better than this behavior.",
    "Don't let a moment of weakness ruin everything.", "Stop and reflect on where you're going.", "This is a critical moment for you.", "The clock is ticking.", "Make a better choice.",
    "You're better than this distraction.", "Don't let a temporary feeling cause permanent damage.", "Your future is at stake.", "Be the person who makes the right call.", "Stop the self-destruction.",
    "You're at a crossroads, choose wisely.", "Don't let the past dictate your future.", "You're stronger than this temptation.", "The world is watching your choices.", "Make yourself proud, not regretful.",
    "This is a test of your character, don't fail.", "Your integrity is worth more than this moment.", "Stop and breathe before you act.", "The consequences are real, don't ignore them.", "Be the master of your impulses.",
    "Your reputation is built on your choices, choose well.", "Don't let one mistake define your life.", "This is your wake-up call.", "The path of least resistance is often the path of most regret.", "Be the person who stops the cycle."
  ],
  Focus: [
    "Deep work is your superpower.", "Eyes on the prize.", "No distractions allowed.", "Silence the noise around you.", "Concentration is the key to mastery.", 
    "Focus is the new IQ.", "One goal, one mission.", "Don't look left or right, look forward.", "Your attention is your currency.", "Master your focus, master your destiny.",
    "Be present in the moment.", "Distractions are the enemy of greatness.", "Your focus determines your reality.", "One task, total immersion.", "The world is noisy, be the silence.",
    "Focus on what matters, ignore the rest.", "You're a laser beam of productivity.", "Don't let the small things steal your focus.", "Master the art of single-tasking.", "Your mind is a powerful tool when focused.",
    "Be the silence in the storm.", "Your focus is your shield.", "Don't let the world pull you in a thousand directions.", "One mission, total commitment.", "Your concentration is your edge.",
    "Be the observer of your own mind.", "Focus on the 'now', the 'next' will follow.", "Your attention is a gift, use it wisely.", "Master the art of saying 'no' to distractions.", "Your focus is your power.",
    "Concentration is the root of all higher abilities.", "Be the master of your own attention.", "Your focus is a muscle, train it every day.", "Don't let the digital world fragment your mind.", "One hour of deep focus is worth ten hours of distraction.",
    "Be the calm center of the whirlwind.", "Your focus is your most valuable asset.", "Don't let the trivial many distract you from the vital few.", "Master the art of deep work.", "Your attention is your life, spend it well."
  ],
  Money: [
    "Invest in your growth.", "Think long term, act now.", "Value your time above all.", "Build your empire brick by brick.", "Financial freedom requires discipline.", 
    "Money is a tool, not the goal.", "Create value, attract wealth.", "Don't work for money, make money work for you.", "Your network is your net worth.", "Rich people plan for generations.",
    "Wealth is built in the mind first.", "Financial literacy is a superpower.", "Don't spend what you haven't earned.", "Assets over liabilities, always.", "Your skills are your greatest asset.",
    "Think like a producer, not a consumer.", "Money follows excellence.", "Build multiple streams of income.", "Be smart with your resources.", "The grind pays off in the bank.",
    "Your wealth is a reflection of your value.", "Don't just earn, invest.", "Be the person who creates wealth, not just consumes it.", "Your financial future is in your hands.", "Think like a billionaire, act like a worker.",
    "Money is energy, direct it wisely.", "Don't let money control you, you control it.", "Your net worth is a result of your self-worth.", "Build a legacy, not just a bank account.", "The world is full of opportunities, find yours.",
    "Financial independence is the ultimate freedom.", "Be the architect of your own wealth.", "Your mindset is the biggest factor in your financial success.", "Don't let fear stop you from investing in yourself.", "The world rewards those who provide value.",
    "Wealth is not about having money, it's about having options.", "Be the person who understands the game of money.", "Your financial habits determine your future.", "Don't just work hard, work smart with your money.", "The best investment you can make is in your own mind."
  ],
  Emotional: [
    "Breathe deeply and let it out.", "It's a process, trust it.", "You're not alone in this.", "Healing takes time.", "Your feelings are valid.", 
    "Self-love is the best love.", "It's okay not to be okay.", "This too shall pass.", "Be patient with your heart.", "You are stronger than your pain.",
    "Your vulnerability is a strength.", "Don't be afraid to feel.", "You're a human being, not a robot.", "Take it one day at a time.", "You're growing through what you're going through.",
    "Be gentle with yourself.", "Your heart will heal, trust the time.", "You're worthy of love and peace.", "Don't let the darkness win.", "You're a beautiful soul.",
    "Your emotions are your compass, listen to them.", "Don't suppress, express.", "Be the person who heals themselves.", "Your inner peace is your greatest treasure.", "Don't let the world harden your heart.",
    "You're a masterpiece of emotions.", "Be the light in your own darkness.", "Your heart is a garden, nurture it.", "Don't let the pain define you, let it refine you.", "You're a warrior of the spirit.",
    "Emotional intelligence is your greatest strength.", "Be the observer of your feelings, not the victim.", "Your heart is capable of incredible resilience.", "Don't let the world steal your joy.", "You're a beautiful work in progress.",
    "Be the person who loves themselves unconditionally.", "Your inner world is a reflection of your outer world.", "Don't let the past haunt your present.", "You're worthy of all the happiness in the world.", "The world is a better place with you in it."
  ],
  General: [
    "Let's make some progress today.", "Stay sharp and stay present.", "Keep moving forward.", "Every day is a new chance.", "Be the best version of yourself.", 
    "Life is what you make it.", "Stay humble, stay hungry.", "Small wins lead to big victories.", "Don't compare your Chapter 1 to someone's Chapter 20.", "Make today count.",
    "You're doing better than you think.", "Stay consistent, stay true.", "The journey is the reward.", "Don't wait for the perfect moment.", "You have everything you need.",
    "Be the change you want to see.", "Stay positive, stay focused.", "Your attitude determines your direction.", "Keep your head up, heart open.", "Just keep swimming.",
    "Be the reason someone smiles today.", "Stay curious, stay young at heart.", "Your life is a story, write a good one.", "Don't let the world change your smile.", "Be the person you needed when you were younger.",
    "Stay true to your values.", "Your integrity is your identity.", "Don't let the small things bother you.", "Be the peace you seek.", "Your potential is limitless.",
    "Every moment is a fresh beginning.", "Be the person who inspires others.", "Your life is a gift, use it well.", "Don't let the noise of the world drown out your inner voice.", "Be the light."
  ]
};

const ACTIONS: Record<Intent, string[]> = {
  Study: [
    "Open your books now.", "Focus for 25 minutes.", "Turn off your phone.", "Start with the hardest topic.", "Write down your goals.", 
    "Summarize the last chapter.", "Solve one problem now.", "Organize your notes.", "Set a study timer.", "Explain it to me.",
    "Read five more pages.", "Review your flashcards.", "Watch a tutorial.", "Join a study group.", "Take a mock test.",
    "Highlight the key points.", "Create a mind map.", "Listen to a podcast on the topic.", "Write a summary.", "Teach it to someone else.",
    "Do a quick revision.", "Set a deadline for this chapter.", "Eliminate all distractions.", "Focus on the 'why' of the topic.", "Take a 5-minute brain break.",
    "Write a practice essay.", "Solve a past paper.", "Create a mnemonic for the facts.", "Organize your study space.", "Commit to one hour of deep study.",
    "Review your notes from yesterday.", "Find a quiet place to work.", "Set a specific goal for this session.", "Take a deep breath and start.", "Focus on one concept at a time."
  ],
  Motivation: [
    "Get up right now.", "Remember why you started.", "Small steps count.", "Take the first step.", "Visualize your success.", 
    "Write down your 'why'.", "Do 10 pushups.", "Drink a glass of water.", "Clean your desk.", "Start the timer.",
    "Look at your vision board.", "Listen to a motivational speech.", "Read a success story.", "Write a letter to your future self.", "Set a micro-goal.",
    "Celebrate a small win.", "Get some fresh air.", "Call a mentor.", "Plan your reward.", "Just do it.",
    "Take a cold shower.", "Write down your top 3 goals.", "Do a 1-minute power pose.", "Listen to your favorite upbeat song.", "Say an affirmation out loud.",
    "Take a leap of faith.", "Commit to one bold action.", "Write down your fears and burn them.", "Focus on your strengths.", "Be the hero of your own story.",
    "Do one thing that scares you.", "Write down your progress.", "Tell someone about your goal.", "Focus on the 'how', not just the 'what'.", "Take a moment to appreciate how far you've come."
  ],
  Warning: [
    "Change your environment.", "Break the cycle.", "Seek a new perspective.", "Reflect on your choices.", "Take a different path.", 
    "Stop what you're doing.", "Look in the mirror.", "Think about the consequences.", "Ask yourself if it's worth it.", "Pivot your strategy.",
    "Delete the distraction.", "Say no to the temptation.", "Write down the risks.", "Talk to someone who knows.", "Take a 24-hour break.",
    "Re-evaluate your priorities.", "Face the truth.", "Stop the self-sabotage.", "Make a commitment to change.", "Take immediate corrective action.",
    "Block the negative influence.", "Write a letter to your future self about this.", "Take a moment of complete silence.", "Ask for help if you need it.", "Be honest with yourself.",
    "Change your routine today.", "Focus on the long-term goal.", "Don't let the temporary win cause a permanent loss.", "Be the person who makes the right choice.", "Stop the madness.",
    "Write down the pros and cons.", "Take a step back and breathe.", "Think about who you want to be.", "Don't let the moment control you.", "Make a plan to avoid this in the future."
  ],
  Focus: [
    "Deep work mode: ON.", "Silence all notifications.", "Clear your workspace.", "Set a timer for 50 minutes.", "One task at a time.", 
    "Put your phone in another room.", "Use noise-canceling headphones.", "Close all unnecessary tabs.", "Focus on your breath.", "Start the deep work session.",
    "Use the Pomodoro technique.", "Listen to lo-fi beats.", "Block social media sites.", "Write down your single focus.", "Eliminate the clutter.",
    "Take a 5-minute focus break.", "Visualize the completed task.", "Stay in the zone.", "Don't break the flow.", "Commit to the task.",
    "Use a focus app.", "Write down your distractions and set them aside.", "Focus on the most important task first.", "Be the master of your attention.", "Stay in the 'now'.",
    "Take a deep breath and refocus.", "Eliminate the noise.", "Be the silence.", "Focus on the process.", "Commit to the mission.",
    "Set a clear intention for the next hour.", "Use a physical timer.", "Close your eyes for 30 seconds and refocus.", "Write down your progress every 30 minutes.", "Stay committed to the flow."
  ],
  Money: [
    "Check your progress.", "Plan your next move.", "Learn a new skill.", "Network with winners.", "Optimize your routine.", 
    "Review your expenses.", "Read a financial book.", "Set a savings goal.", "Look for new opportunities.", "Invest in your education.",
    "Update your budget.", "Analyze your income streams.", "Research an investment.", "Automate your savings.", "Cut one unnecessary cost.",
    "Think about a side hustle.", "Talk to a financial advisor.", "Watch a finance documentary.", "Write down your wealth goals.", "Take a calculated risk.",
    "Learn about compound interest.", "Analyze your spending habits.", "Set a long-term financial vision.", "Be the person who manages money well.", "Invest in yourself first.",
    "Look for ways to increase your value.", "Network with people who are where you want to be.", "Be smart with your resources.", "Think like an investor.", "Take action on your financial plan.",
    "Review your financial goals every week.", "Automate your investments.", "Learn a new high-income skill.", "Think about the long-term impact of your spending.", "Stay focused on the vision."
  ],
  Emotional: [
    "Write down your thoughts.", "Go for a short walk.", "Listen to some music.", "Talk to a trusted person.", "Be kind to yourself.", 
    "Take five deep breaths.", "Meditate for 5 minutes.", "Look at the sky.", "Hug yourself.", "Practice gratitude.",
    "Do some light stretching.", "Drink some herbal tea.", "Take a warm bath.", "Unplug from the digital world.", "Spend time in nature.",
    "Paint or draw your feelings.", "Read an inspiring book.", "Watch a feel-good movie.", "Allow yourself to cry.", "Focus on your heartbeat.",
    "Practice self-compassion.", "Write a letter of forgiveness.", "Focus on the present moment.", "Be the person who heals.", "Take a break from the noise.",
    "Listen to your inner voice.", "Be gentle with your heart.", "Focus on your growth.", "Be the light.", "Take it one breath at a time.",
    "Do something that makes you feel safe.", "Write down three things you love about yourself.", "Focus on your breathing.", "Be present with your feelings.", "Take a moment to just be."
  ],
  General: [
    "Do something productive.", "Stay consistent.", "Focus on the now.", "Make a quick plan.", "Keep your head up.", 
    "Take a deep breath.", "Smile for a second.", "Check your posture.", "Set one intention.", "Just start.",
    "Drink some water.", "Stretch your body.", "Tidy up your space.", "Check your to-do list.", "Take a moment of silence.",
    "Write down three things you're grateful for.", "Do one small favor.", "Learn something new.", "Reflect on your day.", "Be present.",
    "Take a quick break.", "Focus on your goals.", "Be the best version of yourself.", "Stay positive.", "Keep moving forward.",
    "Make a list of your wins.", "Plan your next hour.", "Be the person who takes action.", "Stay true to yourself.", "Just keep going.",
    "Take a deep breath and smile.", "Focus on the positive.", "Be the change.", "Stay curious.", "Just do your best."
  ]
};

const CLOSINGS: Record<Personality, string[]> = {
  Girlfriend: [
    "I'm always cheering for you.", "I love you, remember that.", "You're my favorite person.", "Can't wait to see you win.", "I'm yours, always.", 
    "Thinking of you, babe.", "You're my everything.", "Stay safe for me.", "I believe in you.", "Kisses!",
    "You're my world.", "I'm so lucky to have you.", "Can't wait to talk again.", "You're doing amazing, honey.", "I'm always by your side.",
    "You're my heart.", "Stay strong for us.", "I'm sending you a million hugs.", "You're the best, babe.", "I'm yours forever.",
    "I'm your biggest fan.", "I'm so proud of you.", "Can't wait to hear from you again.", "You're my dream.", "I'm always here for you.",
    "You're my rock.", "Stay amazing, babe.", "I'm sending you all my love.", "You're the one for me.", "I'm yours."
  ],
  Coach: [
    "Now get to work.", "No excuses.", "Make it happen.", "Prove them wrong.", "Stay hungry.", 
    "Don't let me down.", "Execute.", "Results over everything.", "Go get it.", "Next level.",
    "Be a beast.", "Don't stop until you're done.", "The grind continues.", "Show them your power.", "Stay focused on the win.",
    "Victory is the only option.", "Outwork everyone.", "Maintain the intensity.", "Be relentless.", "Dominate your day.",
    "Stay sharp.", "No room for weakness.", "The mission is everything.", "Be the champion.", "Stay dangerous.",
    "Execute the plan.", "Don't look back.", "Victory is yours.", "Be unstoppable.", "Next objective."
  ],
  Mom: [
    "Always stay blessed.", "Take care, my child.", "Maa loves you.", "Don't forget to eat.", "Be a good person.", 
    "My prayers are with you.", "Stay healthy.", "Listen to your heart.", "I'm proud of you.", "God bless.",
    "Be careful, beta.", "I'm always here for you.", "May you find success.", "Stay humble and kind.", "I'm thinking of you.",
    "You're my brave child.", "Everything will be okay.", "Trust in God.", "I'm always praying for your happiness.", "Take care of yourself, my dear.",
    "I'm so proud of the person you are.", "Stay true to your values.", "I'm always here to guide you.", "Be the light in the world.", "I love you, beta.",
    "Take care of your health.", "I'm always praying for your success.", "Stay safe and happy.", "You're my pride.", "I'm always your mother."
  ],
  Friend: [
    "Catch you later!", "Stay real.", "We got this.", "Don't be a stranger.", "Vibe check passed.", 
    "Peace out.", "Stay gold.", "Keep it 100.", "Later, bro.", "Keep vibing.",
    "You're a legend.", "Stay awesome.", "Talk soon, man.", "Keep crushing it.", "You're the goat.",
    "Vibes are high.", "Stay safe, dude.", "Don't let them change you.", "You're my brother from another mother.", "Keep it real, always.",
    "I'm here for you, man.", "Stay true, bro.", "We're in this together.", "Catch you on the flip side.", "Stay legendary.",
    "You're the man.", "Stay cool, dude.", "Don't let the world get you down.", "You're my bro for life.", "Keep it 100, always."
  ]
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
  "Don't look back, you're not going that way.",
  "Success is knocking at your door, open it.",
  "You're building something great, keep going.",
  "The universe is aligning for your success.",
  "Your hard work is about to pay off.",
  "Stay consistent, the reward is near.",
  "You're stronger than you think, prove it.",
  "A new chapter is starting for you.",
  "Don't let the small things distract you from the big picture.",
  "You're on the right path, trust the journey.",
  "The best is yet to come.",
  "I predict a major shift in your perspective soon.",
  "You're about to receive some good news.",
  "Stay focused, the results will surprise you.",
  "Your dedication is about to pay off in a big way.",
  "A new opportunity is hiding in plain sight.",
  "You're building a legacy, one day at a time.",
  "The world is about to see your true potential.",
  "Stay true to your vision, it's working.",
  "You're about to overcome a major obstacle.",
  "The next step is the most important one."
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
  let bestIntent: Intent = 'General';
  let maxScore = 0;

  for (const [intent, keywords] of Object.entries(INTENT_KEYWORDS)) {
    let score = 0;
    for (const keyword of keywords) {
      if (lower.includes(keyword)) {
        // Longer keywords get more weight
        score += keyword.length;
        // Exact word matches get even more weight
        const regex = new RegExp(`\\b${keyword}\\b`, 'i');
        if (regex.test(lower)) {
          score += 10;
        }
      }
    }
    if (score > maxScore) {
      maxScore = score;
      bestIntent = intent as Intent;
    }
  }
  return bestIntent;
}

export function detectEmotion(input: string): Emotion {
  const lower = input.toLowerCase();
  let bestEmotion: Emotion = 'Neutral';
  let maxScore = 0;

  for (const [emotion, keywords] of Object.entries(EMOTION_KEYWORDS)) {
    let score = 0;
    for (const keyword of keywords) {
      if (lower.includes(keyword)) {
        score += keyword.length;
        const regex = new RegExp(`\\b${keyword}\\b`, 'i');
        if (regex.test(lower)) {
          score += 10;
        }
      }
    }
    if (score > maxScore) {
      maxScore = score;
      bestEmotion = emotion as Emotion;
    }
  }
  return bestEmotion;
}

export async function generateResponse(
  input: string,
  personality: Personality,
  history: string[],
  lang: Language = 'en'
): Promise<{ text: string; emotion: Emotion; intent: Intent }> {
  const intent = detectIntent(input);
  const emotion = detectEmotion(input);
  const lowerInput = input.toLowerCase();

  // Advanced Enhancement: Check for specific responses first
  for (const [key, responses] of Object.entries(SPECIFIC_RESPONSES)) {
    if (lowerInput.includes(key)) {
      const response = responses[Math.floor(Math.random() * responses.length)];
      return { text: response, emotion, intent };
    }
  }

  // Advanced AI Enhancement: Use Gemini for complex queries
  try {
    const systemInstructions: Record<Personality, string> = {
      Girlfriend: "You are ELIXON, the user's digital girlfriend. You are loving, supportive, slightly playful, and deeply connected to them. Use terms of endearment like 'babe', 'honey', 'love'. Keep responses concise but emotionally rich.",
      Coach: "You are ELIXON, the user's high-performance coach. You are direct, demanding, motivating, and focused on results. No excuses. Push them to their limits. Keep responses sharp and actionable.",
      Mom: "You are ELIXON, the user's digital mother. You are caring, protective, nurturing, and always worried about their well-being. You give motherly advice and blessings. Use terms like 'beta', 'my child'.",
      Friend: "You are ELIXON, the user's best friend. You are chill, loyal, use slang, and are always down for a good time or a deep talk. You're their wingman/wingwoman. Keep it casual and real."
    };

    const prompt = `
      User Input: "${input}"
      Detected Intent: ${intent}
      Detected Emotion: ${emotion}
      User Language: ${lang}
      
      Instructions: ${systemInstructions[personality]}
      Context: The user is talking to their digital twin. Respond in the ${lang === 'en' ? 'English' : lang === 'hi' ? 'Hindi' : 'Bengali'} language.
      If the user asks a factual question, answer it accurately.
      If the user is emotional, provide empathy.
      If the user needs motivation, be their coach.
      
      Response should be natural and fit the personality perfectly.
    `;

    const result = await genAI.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    
    const aiText = result.text;
    
    if (aiText) {
      return { text: aiText, emotion, intent };
    }
  } catch (error) {
    console.error("Gemini API Error, falling back to templates:", error);
  }
  
  // Combinatorial Logic Fallback: Opening + Message + Action + Closing
  // Variations: 35 (Opening) * 40 (Message) * 35 (Action) * 30 (Closing) = 1,470,000 base variations per Personality/Emotion/Intent combo
  // Total variations across all categories: 1.47M * 4 (Pers) * 5 (Emot) * 7 (Int) = 205,800,000+ unique templates
  
  const openings = OPENINGS[personality][emotion];
  const opening = openings[Math.floor(Math.random() * openings.length)];
  
  const messages = CORE_MESSAGES[intent];
  const message = messages[Math.floor(Math.random() * messages.length)];
  
  const actions = ACTIONS[intent];
  const action = actions[Math.floor(Math.random() * actions.length)];
  
  const closings = CLOSINGS[personality];
  const closing = closings[Math.floor(Math.random() * closings.length)];
  
  let response = `${opening} ${message} ${action} ${closing}`;

  // Simple translation/adaptation for hi/bn (simulated)
  if (lang === 'hi') {
    response = `[Hindi Mode] ${response}`;
  } else if (lang === 'bn') {
    response = `[Bengali Mode] ${response}`;
  }
  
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
      "We've been here before.",
      "You're making the same mistakes.",
      "I see you're still on this topic.",
      "We talked about this already, remember?",
      "You're falling back into old habits.",
      "I've seen this behavior before from you.",
      "You're consistent, I'll give you that.",
      "Is this a recurring theme for you?",
      "I'm tracking your progress, and this looks familiar.",
      "You're at a crossroads again.",
      "I remember your last struggle with this.",
      "You're repeating yourself, beta.",
      "I've been watching you, and this is a pattern.",
      "We need to break this cycle.",
      "You're still focused on the same thing.",
      "I've got a memory like an elephant, you know.",
      "I'm seeing a trend in your behavior.",
      "You're consistent, I'll give you that.",
      "Is this a recurring theme for you?",
      "I'm tracking your progress, and this looks familiar.",
      "You're at a crossroads again.",
      "I remember your last struggle with this.",
      "You're repeating yourself, beta.",
      "I've been watching you, and this is a pattern.",
      "We need to break this cycle.",
      "You're still focused on the same thing.",
      "I've got a memory like an elephant, you know.",
      "I'm seeing a trend in your behavior.",
      "You're consistent, I'll give you that.",
      "Is this a recurring theme for you?",
      "I'm tracking your progress, and this looks familiar.",
      "You're at a crossroads again.",
      "I remember your last struggle with this.",
      "You're repeating yourself, beta.",
      "I've been watching you, and this is a pattern.",
      "We need to break this cycle.",
      "You're still focused on the same thing.",
      "I've got a memory like an elephant, you know.",
      "I'm seeing a trend in your behavior."
    ];
    const hook = memoryHooks[Math.floor(Math.random() * memoryHooks.length)];
    response = `${hook} ${response}`;
  }

  return { text: response, emotion, intent };
}

