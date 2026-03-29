import { Message, UserProfile } from '../types';

const STORAGE_KEYS = {
  CHAT_HISTORY: 'elixon_chat_history',
  USER_PROFILE: 'elixon_user_profile'
};

export function saveMessages(messages: Message[]) {
  localStorage.setItem(STORAGE_KEYS.CHAT_HISTORY, JSON.stringify(messages.slice(-50)));
}

export function loadMessages(): Message[] {
  const saved = localStorage.getItem(STORAGE_KEYS.CHAT_HISTORY);
  return saved ? JSON.parse(saved) : [];
}

export function saveProfile(profile: UserProfile) {
  localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile));
}

export function loadProfile(): UserProfile {
  const saved = localStorage.getItem(STORAGE_KEYS.USER_PROFILE);
  return saved ? JSON.parse(saved) : {
    name: 'User',
    personality: 'Friend',
    preferredLanguage: 'en',
    voice: 'Female',
    lastInteraction: Date.now()
  };
}
