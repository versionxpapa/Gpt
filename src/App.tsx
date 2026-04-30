import { useGemini } from "./services/geminiService";
import { MessageList } from "./components/MessageList";
import { ChatInput } from "./components/ChatInput";
import { Circle } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { useTTS } from "./hooks/useTTS";

export default function App() {
  const { messages, sendMessage, isLoading } = useGemini();
  const { speak } = useTTS();
  const lastMessageRef = useRef<any>(null);

  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (lastMessage && lastMessage.role === "model" && !isLoading && lastMessageRef.current !== lastMessage) {
      speak(lastMessage.content);
      lastMessageRef.current = lastMessage;
    }
  }, [messages, isLoading, speak]);

  return (
    <div className="flex flex-col h-screen bg-brand-dark overflow-hidden grid-bg select-none">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-brand-cyan/10 backdrop-blur-xl z-20 sticky top-0 bg-brand-dark/90">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-mono font-bold tracking-widest text-brand-cyan glow-cyan italic transition-all duration-500">
            . VERSION -X AI
          </h1>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-brand-cyan/5 border border-brand-cyan/10 min-w-[80px] justify-center">
            <motion.div
              animate={{ 
                opacity: isLoading ? [0.4, 1, 0.4] : [1, 1, 1],
                scale: isLoading ? [1, 1.1, 1] : [1, 1, 1]
              }}
              transition={{ duration: isLoading ? 0.8 : 3, repeat: Infinity, ease: "easeInOut" }}
            >
              <Circle className={`w-1.5 h-1.5 fill-brand-cyan text-brand-cyan shadow-[0_0_8px_#00f2ff] ${isLoading ? 'animate-pulse' : ''}`} />
            </motion.div>
            <span className="text-[10px] font-mono font-bold text-brand-cyan uppercase tracking-tighter">
              {isLoading ? "Typing" : "Online"}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Background Atmosphere */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-cyan/5 rounded-full blur-[100px]" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-brand-cyan/5 rounded-full blur-[100px]" />
        </div>

        <MessageList messages={messages} />
        <ChatInput onSend={sendMessage} isLoading={isLoading} />
      </main>
    </div>
  );
}
