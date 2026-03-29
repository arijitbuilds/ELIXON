export type Personality = 'Girlfriend' | 'Coach' | 'Mom' | 'Friend';
export type Emotion = 'Sad' | 'Angry' | 'Happy' | 'Tired' | 'Neutral';
export type Intent = 'Study' | 'Motivation' | 'Warning' | 'Focus' | 'Money' | 'Emotional' | 'General';
export type Language = 'en' | 'hi' | 'bn';

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'elixon';
  timestamp: number;
  emotion?: Emotion;
  intent?: Intent;
  language: Language;
}

export interface UserProfile {
  name: string;
  personality: Personality;
  preferredLanguage: Language;
  voice: 'Male' | 'Female';
  lastInteraction: number;
}
