import { Language, Personality } from '../types';

export function speak(text: string, lang: Language, personality: Personality) {
  if (!window.speechSynthesis) return;

  // Cancel any ongoing speech
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  
  // Map language
  switch (lang) {
    case 'bn': utterance.lang = 'bn-IN'; break;
    case 'hi': utterance.lang = 'hi-IN'; break;
    default: utterance.lang = 'en-US'; break;
  }

  // Adjust pitch/rate based on personality
  switch (personality) {
    case 'Girlfriend':
      utterance.pitch = 1.2;
      utterance.rate = 1.0;
      break;
    case 'Coach':
      utterance.pitch = 0.8;
      utterance.rate = 1.1;
      break;
    case 'Mom':
      utterance.pitch = 1.0;
      utterance.rate = 0.9;
      break;
    case 'Friend':
      utterance.pitch = 1.1;
      utterance.rate = 1.1;
      break;
  }

  window.speechSynthesis.speak(utterance);
}
