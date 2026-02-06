
import React, { useState, useRef, useEffect } from 'react';
import ChatMessage from './components/ChatMessage';
import ChatInput from './components/ChatInput';
import { geminiService } from './services/geminiService';
import { Message, Role } from './types';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: Role.MODEL,
      text: "สวัสดีครับ! ผมคือ Gemini AI ยินดีที่ได้รู้จักครับ มีอะไรให้ผมช่วยไหม? 🚀",
      timestamp: new Date()
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (text: string) => {
    const userMessage: Message = {
      role: Role.USER,
      text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const modelMessage: Message = {
        role: Role.MODEL,
        text: '',
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, modelMessage]);

      let fullResponse = '';
      const stream = geminiService.streamChat(text);

      for await (const chunk of stream) {
        fullResponse += chunk;
        setMessages(prev => {
          const newMessages = [...prev];
          const lastIndex = newMessages.length - 1;
          newMessages[lastIndex] = { ...newMessages[lastIndex], text: fullResponse };
          return newMessages;
        });
      }
    } catch (err) {
      console.error("Chat Error:", err);
      setMessages(prev => [
        ...prev,
        {
          role: Role.MODEL,
          text: "ขออภัยครับ เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่ภายหลัง 🛠️",
          timestamp: new Date()
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    geminiService.resetChat();
    setMessages([{
      role: Role.MODEL,
      text: "ล้างการสนทนาเรียบร้อยแล้วครับ! เริ่มถามใหม่ได้เลย ✨",
      timestamp: new Date()
    }]);
  };

  return (
    <div className="flex flex-col h-screen max-w-5xl mx-auto p-4 md:p-6 lg:p-8 overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between mb-6 px-4 py-3 glass rounded-2xl border-b border-violet-500/20 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center neon-glow">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2a10 10 0 1 0 10 10H12V2z"></path>
              <path d="M12 12L2.1 12.3"></path>
              <path d="M12 2a10 10 0 0 0-10 10h10V2z"></path>
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-violet-400 to-fuchsia-400">
              From Chat
            </h1>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[10px] text-slate-400 font-medium tracking-widest uppercase">AI Engine Active</span>
            </div>
          </div>
        </div>
        
        <button 
          onClick={handleClearChat}
          className="p-2 hover:bg-slate-700/50 rounded-xl transition-colors text-slate-400 hover:text-white"
          title="Clear Chat"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 6h18"></path>
            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
          </svg>
        </button>
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 overflow-y-auto px-2 md:px-4 space-y-4 pb-4">
        {messages.map((msg, index) => (
          <ChatMessage key={index} message={msg} />
        ))}
        {isLoading && messages[messages.length - 1].text === '' && (
          <div className="flex justify-start animate-pulse">
            <div className="glass px-5 py-3 rounded-2xl rounded-tl-none border-l-4 border-l-violet-500 text-slate-400 text-sm">
              Gemini is thinking... 🧠
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </main>

      {/* Footer / Input */}
      <footer className="mt-4">
        <ChatInput onSendMessage={handleSendMessage} disabled={isLoading} />
        <p className="text-center text-[10px] text-slate-500 mt-2 opacity-60">
          Powered by Google Gemini 3 Flash • Made with ❤️ in 2024
        </p>
      </footer>
    </div>
  );
};

export default App;
