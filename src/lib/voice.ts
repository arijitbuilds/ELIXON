import { Language, Personality } from '../types';

export function speak(text: string, lang: Language, personality: Personality, voiceType: 'Male' | 'Female' = 'Female') {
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

  // Find appropriate voice
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    const preferredVoice = voices.find(v => {
      const name = v.name.toLowerCase();
      const isCorrectLang = v.lang.startsWith(utterance.lang.split('-')[0]);
      if (!isCorrectLang) return false;
      
      if (voiceType === 'Female') {
        return name.includes('female') || name.includes('samantha') || name.includes('google') || name.includes('zira');
      } else {
        return name.includes('male') || name.includes('david') || name.includes('google') || name.includes('mark');
      }
    });
    if (preferredVoice) utterance.voice = preferredVoice;
  }

  // Adjust pitch/rate based on personality
  switch (personality) {
    case 'Girlfriend':
      utterance.pitch = voiceType === 'Female' ? 1.2 : 1.0;
      utterance.rate = 1.0;
      break;
    case 'Coach':
      utterance.pitch = voiceType === 'Female' ? 0.9 : 0.8;
      utterance.rate = 1.1;
      break;
    case 'Mom':
      utterance.pitch = voiceType === 'Female' ? 1.0 : 0.9;
      utterance.rate = 0.9;
      break;
    case 'Friend':
      utterance.pitch = voiceType === 'Female' ? 1.1 : 1.0;
      utterance.rate = 1.1;
      break;
  }

  window.speechSynthesis.speak(utterance);
}
