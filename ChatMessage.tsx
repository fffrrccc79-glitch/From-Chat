
import React from 'react';
import { Message, Role } from '../types';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === Role.USER;

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
      <div className={`max-w-[85%] md:max-w-[70%] px-5 py-3 rounded-2xl shadow-lg transition-all ${
        isUser 
          ? 'bg-gradient-to-br from-violet-600 to-indigo-600 text-white rounded-tr-none neon-glow' 
          : 'glass text-slate-100 rounded-tl-none border-l-4 border-l-violet-500'
      }`}>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">
            {isUser ? 'You' : 'Gemini AI'}
          </span>
          <span className="text-[10px] opacity-40">
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
        <div className="text-sm md:text-base leading-relaxed whitespace-pre-wrap break-words">
          {message.text}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
