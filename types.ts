export enum AppStep {
  WELCOME = 'WELCOME',
  HERO_SELECTION = 'HERO_SELECTION',
  TOPIC_SELECTION = 'TOPIC_SELECTION',
  DIFFICULTY_SELECTION = 'DIFFICULTY_SELECTION',
  GENERATING = 'GENERATING',
  RESULT = 'RESULT'
}

export enum Difficulty {
  EASY = '3-5 лет',
  MEDIUM = '6-8 лет',
  HARD = '9-12 лет'
}

export interface StoryState {
  heroName: string;
  topic: string;
  difficulty: Difficulty;
  storyContent: string;
}

export interface Message {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  timestamp: Date;
}