import React, { useState, useEffect, useRef } from 'react';
import { 
  Share2, RotateCcw, Edit3, Sparkles, Send,
  Sword, Bot, Cat, 
  Gem, Rocket, Trees, PartyPopper,
  Crown, Wand2, Ghost, Fish, Plane, Gamepad2,
  Star, Music, Heart
} from 'lucide-react';
import { AppStep, Difficulty, Message, StoryState } from './types';
import { generateFairyTale } from './services/geminiService';
import { ChatMessage } from './components/ChatMessage';
import { Button } from './components/Button';
import { SelectionCard } from './components/SelectionCard';

// --- Constants & Data ---

const INTRO_MSG = "Привет! 👋 Я волшебный бот-сказочник.\n\nДавай придумаем уникальную историю.";
const TOPIC_MSG = (hero: string) => `Отличный выбор! Наш герой: ${hero}.\n\nТеперь выбери тему для приключения.`;
const DIFFICULTY_MSG = "Для какого возраста придумать сказку?";
const GENERATING_MSG = "Волшебство начинается... Пишу сказку... ✨";

const HEROES = [
  { id: 'knight', name: 'Рыцарь', icon: Sword, style: 'bg-orange-100 text-orange-600' },
  { id: 'princess', name: 'Принцесса', icon: Crown, style: 'bg-pink-100 text-pink-600' },
  { id: 'robot', name: 'Робот', icon: Bot, style: 'bg-blue-100 text-blue-600' },
  { id: 'wizard', name: 'Волшебник', icon: Wand2, style: 'bg-purple-100 text-purple-600' },
  { id: 'cat', name: 'Котик', icon: Cat, style: 'bg-amber-100 text-amber-600' },
  { id: 'monster', name: 'Монстрик', icon: Ghost, style: 'bg-emerald-100 text-emerald-600' },
];

const TOPICS = [
  { id: 'treasure', name: 'Сокровища', icon: Gem, style: 'bg-yellow-100 text-yellow-600' },
  { id: 'space', name: 'Космос', icon: Rocket, style: 'bg-indigo-100 text-indigo-600' },
  { id: 'forest', name: 'Лес', icon: Trees, style: 'bg-green-100 text-green-600' },
  { id: 'underwater', name: 'Океан', icon: Fish, style: 'bg-cyan-100 text-cyan-600' },
  { id: 'party', name: 'Праздник', icon: PartyPopper, style: 'bg-rose-100 text-rose-600' },
  { id: 'game', name: 'Игра', icon: Gamepad2, style: 'bg-violet-100 text-violet-600' },
];

const App: React.FC = () => {
  // --- State ---
  const [step, setStep] = useState<AppStep>(AppStep.WELCOME);
  const [messages, setMessages] = useState<Message[]>([]);
  const [storyState, setStoryState] = useState<StoryState>({
    heroName: '',
    topic: '',
    difficulty: Difficulty.MEDIUM,
    storyContent: ''
  });
  
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // --- Helpers ---
  const addMessage = (text: string, sender: 'bot' | 'user') => {
    const newMessage: Message = {
      id: Date.now().toString() + Math.random().toString(),
      sender,
      text,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, step]);

  // --- Handlers ---

  const handleStart = () => {
    addMessage(INTRO_MSG, 'bot');
    setStep(AppStep.HERO_SELECTION);
  };

  const handleHeroSelection = (hero: string) => {
    addMessage(hero, 'user');
    setStoryState(prev => ({ ...prev, heroName: hero }));
    
    // Smooth transition
    setTimeout(() => {
      addMessage(TOPIC_MSG(hero), 'bot');
      setStep(AppStep.TOPIC_SELECTION);
    }, 300);
  };

  const handleTopicSelection = (topic: string) => {
    addMessage(topic, 'user');
    setStoryState(prev => ({ ...prev, topic }));

    setTimeout(() => {
      addMessage(DIFFICULTY_MSG, 'bot');
      setStep(AppStep.DIFFICULTY_SELECTION);
    }, 300);
  };

  const handleDifficultySelection = async (diff: Difficulty) => {
    addMessage(diff, 'user');
    setStoryState(prev => ({ ...prev, difficulty: diff }));
    setStep(AppStep.GENERATING);

    setTimeout(() => {
      addMessage(GENERATING_MSG, 'bot');
      generateStory(storyState.heroName, storyState.topic, diff);
    }, 600);
  };

  const generateStory = async (hero: string, topic: string, diff: Difficulty) => {
    try {
      const story = await generateFairyTale(hero, topic, diff);
      setStoryState(prev => ({ ...prev, storyContent: story }));
      addMessage(story, 'bot');
      setStep(AppStep.RESULT);
    } catch (e) {
      addMessage("Что-то пошло не так. Попробуем снова?", 'bot');
      setStep(AppStep.DIFFICULTY_SELECTION);
    }
  };

  const handleCustomInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const value = inputText.trim();
    setInputText('');

    if (step === AppStep.HERO_SELECTION) {
      handleHeroSelection(value);
    } else if (step === AppStep.TOPIC_SELECTION) {
      handleTopicSelection(value);
    }
  };

  const resetToHero = () => {
    setMessages([
      { id: '1', sender: 'bot', text: INTRO_MSG, timestamp: new Date() }
    ]);
    setStoryState({
      heroName: '',
      topic: '',
      difficulty: Difficulty.MEDIUM,
      storyContent: ''
    });
    setStep(AppStep.HERO_SELECTION);
  };

  const resetToTopic = () => {
    // Reconstruct conversation up to hero selection
    const heroMsgIndex = messages.findIndex(m => m.text === storyState.heroName);
    const validMessages = heroMsgIndex >= 0 
      ? messages.slice(0, heroMsgIndex + 1) // Keep up to user's hero choice
      : messages.filter(m => m.timestamp < new Date()); // Fallback

    // Add Bot's prompt for topic if missing
    if (!validMessages.some(m => m.text.includes(storyState.heroName) && m.sender === 'bot')) {
       validMessages.push({
         id: 'bot-topic-prompt',
         sender: 'bot',
         text: TOPIC_MSG(storyState.heroName),
         timestamp: new Date()
       });
    }

    setMessages(validMessages);
    setStoryState(prev => ({ ...prev, topic: '', storyContent: '' }));
    setStep(AppStep.TOPIC_SELECTION);
  };

  const handleShare = async () => {
    const textToShare = `✨ Сказка: ${storyState.topic}\n\n${storyState.storyContent}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Моя сказка',
          text: textToShare,
        });
      } else {
        await navigator.clipboard.writeText(textToShare);
        alert('Сказка скопирована в буфер обмена!');
      }
    } catch (err) {
      console.log('Error sharing:', err);
    }
  };

  const handleTelegramShare = () => {
    const text = `✨ Сказка: ${storyState.topic}\n\n${storyState.storyContent}`;
    const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(text)}`;
    window.open(telegramUrl, '_blank');
  };

  // --- Render Views ---

  // 1. Welcome Screen
  const renderWelcomeScreen = () => (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center animate-fade-in relative overflow-hidden">
      
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <Star className="absolute top-[15%] left-[10%] text-yellow-300 w-8 h-8 animate-bounce opacity-60" style={{animationDuration: '3s'}} />
        <Sparkles className="absolute top-[25%] right-[15%] text-purple-300 w-6 h-6 animate-pulse" />
        <Music className="absolute bottom-[20%] left-[20%] text-pink-300 w-6 h-6 animate-bounce" style={{animationDuration: '4s'}} />
        <Heart className="absolute bottom-[30%] right-[10%] text-red-300 w-5 h-5 animate-pulse" />
      </div>

      <div className="relative z-10 bg-white/40 backdrop-blur-md p-8 rounded-[40px] shadow-xl border border-white/50 w-full max-w-xs flex flex-col items-center">
        <div className="w-24 h-24 bg-gradient-to-tr from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white shadow-lg mb-6 animate-bounce-slow">
          <Wand2 size={40} />
        </div>
        
        <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 mb-2">
          СказкаБот
        </h1>
        
        <p className="text-gray-700 font-medium mb-8 leading-relaxed">
          Создай свою уникальную волшебную историю всего за пару кликов!
        </p>

        <Button 
          onClick={handleStart}
          className="!rounded-full !py-4 !px-8 text-lg font-bold bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-700 hover:to-pink-600 shadow-lg shadow-purple-500/30 transform hover:scale-105 transition-all w-full"
        >
          Начать магию ✨
        </Button>
      </div>
    </div>
  );

  // 2. Hero Selection Screen (Grid)
  const renderHeroSelection = () => (
    <div className="flex flex-col h-full bg-white/60 backdrop-blur-sm animate-fade-in">
      <div className="px-6 py-6 pb-2">
        <h2 className="text-2xl font-bold text-gray-800 mb-1 flex items-center gap-2">
          <Crown className="text-yellow-500" size={24} />
          Выберите героя
        </h2>
        <p className="text-gray-600 text-sm">Кто будет главным персонажем?</p>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        <div className="grid grid-cols-2 gap-3 mb-24">
          {HEROES.map((hero) => (
            <SelectionCard
              key={hero.id}
              id={hero.id}
              title={hero.name}
              icon={hero.icon}
              styleClass={hero.style}
              onClick={handleHeroSelection}
            />
          ))}
        </div>
      </div>

      <div className="absolute bottom-0 left-0 w-full p-4 bg-white/90 backdrop-blur border-t border-purple-100 shadow-lg z-20 rounded-b-[30px]">
        <p className="text-xs text-purple-400 mb-2 ml-1 uppercase font-semibold tracking-wider">Или придумайте своего</p>
        <form onSubmit={handleCustomInputSubmit} className="flex gap-2 w-full">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Например: Розовый Слон..."
            className="flex-1 bg-purple-50 border border-purple-100 text-gray-900 text-sm rounded-xl focus:ring-2 focus:ring-purple-500 block w-full p-3.5 outline-none transition-all placeholder-purple-300"
            autoFocus={false}
          />
          <Button type="submit" className="!px-4 !py-0 flex items-center justify-center rounded-xl bg-purple-500 hover:bg-purple-600" disabled={!inputText.trim()}>
            <Send size={20} />
          </Button>
        </form>
      </div>
    </div>
  );

  // 3. Topic Selection Screen (Grid)
  const renderTopicSelection = () => (
    <div className="flex flex-col h-full bg-white/60 backdrop-blur-sm animate-fade-in">
      <div className="px-6 py-6 pb-2">
        <h2 className="text-2xl font-bold text-gray-800 mb-1 flex items-center gap-2">
          <Sparkles className="text-purple-500" size={24} />
          Выберите тему
        </h2>
        <p className="text-gray-600 text-sm">О чем будет эта история?</p>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        <div className="grid grid-cols-2 gap-3 mb-24">
          {TOPICS.map((topic) => (
            <SelectionCard
              key={topic.id}
              id={topic.id}
              title={topic.name}
              icon={topic.icon}
              styleClass={topic.style}
              onClick={handleTopicSelection}
            />
          ))}
        </div>
      </div>

      <div className="absolute bottom-0 left-0 w-full p-4 bg-white/90 backdrop-blur border-t border-purple-100 shadow-lg z-20 rounded-b-[30px]">
        <p className="text-xs text-purple-400 mb-2 ml-1 uppercase font-semibold tracking-wider">Или своя тема</p>
        <form onSubmit={handleCustomInputSubmit} className="flex gap-2 w-full">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Например: Путешествие на Луну..."
            className="flex-1 bg-purple-50 border border-purple-100 text-gray-900 text-sm rounded-xl focus:ring-2 focus:ring-purple-500 block w-full p-3.5 outline-none transition-all placeholder-purple-300"
            autoFocus={false}
          />
          <Button type="submit" className="!px-4 !py-0 flex items-center justify-center rounded-xl bg-purple-500 hover:bg-purple-600" disabled={!inputText.trim()}>
            <Send size={20} />
          </Button>
        </form>
      </div>
    </div>
  );

  // 4. Chat Screen (Shared for Greeting, Difficulty, Result)
  const renderChatScreen = () => (
    <>
      {/* Chat History */}
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar bg-white/50 backdrop-blur-sm relative rounded-t-[30px] md:rounded-t-none">
         
         <div className="relative z-10 flex flex-col justify-end min-h-full pb-2">
            {messages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} />
            ))}
            {step === AppStep.GENERATING && (
               <div className="flex w-full mb-4 justify-start animate-pulse">
                  <div className="bg-white/80 px-4 py-3 rounded-2xl rounded-tl-none shadow-sm flex gap-1 items-center">
                      <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                      <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                  </div>
               </div>
            )}
            <div ref={messagesEndRef} />
         </div>
      </div>

      {/* Difficulty Controls */}
      {step === AppStep.DIFFICULTY_SELECTION && (
        <div className="flex flex-col gap-2 p-4 bg-white/90 backdrop-blur border-t border-purple-100 z-20 rounded-b-[30px]">
           <div className="grid grid-cols-3 gap-2">
             {Object.values(Difficulty).map((diff) => (
               <Button 
                key={diff} 
                variant="secondary" 
                onClick={() => handleDifficultySelection(diff)}
                className="text-xs sm:text-sm border-purple-200 hover:bg-purple-50 text-purple-700"
               >
                 {diff}
               </Button>
             ))}
           </div>
        </div>
      )}

      {/* Result Actions */}
      {step === AppStep.RESULT && (
        <div className="sticky bottom-0 p-4 bg-white/95 backdrop-blur-md border-t border-purple-100 shadow-lg pb-8 md:pb-4 z-20 rounded-b-[30px]">
          <div className="flex flex-col gap-2">
            <div className="flex gap-2">
              <Button onClick={handleShare} variant="primary" className="flex-1 flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 shadow-purple-200">
                <Share2 size={18} />
                Копировать
              </Button>
              <Button onClick={handleTelegramShare} className="flex-1 flex items-center justify-center gap-2 !bg-[#229ED9] hover:!bg-[#1b8bbd] text-white shadow-[#229ED9]/30">
                <Send size={18} className="-ml-1" />
                Telegram
              </Button>
            </div>
            
            <div className="grid grid-cols-2 gap-2 mt-1">
              <Button onClick={resetToTopic} variant="secondary" className="flex items-center justify-center gap-2 text-sm border-purple-200 text-purple-700 hover:bg-purple-50">
                <Edit3 size={16} />
                Сменить тему
              </Button>
              <Button onClick={resetToHero} variant="secondary" className="flex items-center justify-center gap-2 text-sm border-purple-200 text-purple-700 hover:bg-purple-50">
                <RotateCcw size={16} />
                Новый герой
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );

  return (
    <div className="min-h-screen flex items-center justify-center p-0 md:p-4 font-sans bg-[conic-gradient(at_top_left,_var(--tw-gradient-stops))] from-indigo-300 via-purple-300 to-pink-300">
      <div className="w-full max-w-md bg-white/30 backdrop-blur-xl md:rounded-[30px] shadow-2xl overflow-hidden h-[100dvh] md:h-[800px] flex flex-col relative border border-white/50">
        
        {/* Header - Hidden on Welcome Screen */}
        {step !== AppStep.WELCOME && (
          <div className="bg-white/80 backdrop-blur-md px-4 py-3 flex items-center gap-3 shadow-sm z-30 border-b border-purple-100">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center text-white shrink-0 shadow-md">
                  <Sparkles size={20} />
              </div>
              <div>
                  <h1 className="font-bold text-gray-800 leading-tight">СказкаБот</h1>
                  <p className="text-xs text-purple-500 font-medium">
                    {step === AppStep.GENERATING ? 'Творит магию...' : 'В сети'}
                  </p>
              </div>
          </div>
        )}

        {/* Content Area */}
        <div className="flex-1 flex flex-col relative overflow-hidden">
          {step === AppStep.WELCOME && renderWelcomeScreen()}
          {step === AppStep.HERO_SELECTION && renderHeroSelection()}
          {step === AppStep.TOPIC_SELECTION && renderTopicSelection()}
          {step !== AppStep.WELCOME && step !== AppStep.HERO_SELECTION && step !== AppStep.TOPIC_SELECTION && renderChatScreen()}
        </div>

      </div>
    </div>
  );
};

export default App;