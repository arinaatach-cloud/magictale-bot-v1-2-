import React from 'react';
import { Message } from '../types';

interface ChatMessageProps {
  message: Message;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isBot = message.sender === 'bot';

  return (
    <div className={`flex w-full mb-4 ${isBot ? 'justify-start' : 'justify-end'} animate-fade-in-up`}>
      <div
        className={`max-w-[85%] px-4 py-3 rounded-2xl shadow-sm relative ${
          isBot
            ? 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
            : 'bg-blue-500 text-white rounded-tr-none'
        }`}
      >
        <p className="whitespace-pre-wrap leading-relaxed text-sm md:text-base">
          {message.text}
        </p>
        <span className={`text-[10px] absolute bottom-1 ${isBot ? 'right-2 text-gray-400' : 'left-2 text-blue-100'} opacity-70`}>
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  );
};