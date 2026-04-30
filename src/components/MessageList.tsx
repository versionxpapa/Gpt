import { motion } from "motion/react";
import ReactMarkdown from "react-markdown";
import { Message } from "@/src/services/geminiService";
import { AIOrb } from "./AIOrb";
import { Copy, RefreshCw, Play } from "lucide-react";

interface MessageListProps {
  messages: Message[];
}

export const MessageList = ({ messages }: MessageListProps) => {
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    // Optional: Add a toast notification here if shadcn was used, 
    // but for now we'll just rely on the button feedback if possible.
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-12 scroll-smooth scrollbar-none pb-24">
      {/* ... (empty state) */}
      {messages.length === 0 && (
        <div className="h-full flex flex-col items-center justify-center opacity-60">
          <AIOrb size="md" />
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-2 mt-8"
          >
            <h2 className="text-xl font-mono tracking-widest text-brand-cyan glow-cyan uppercase">System Initialized</h2>
            <p className="text-sm text-brand-cyan/60 font-mono italic">Awaiting user command...</p>
          </motion.div>
        </div>
      )}

      {messages.map((msg, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
        >
          <div className="max-w-[95%] sm:max-w-[85%] relative group">
            {msg.role === 'model' && (
              <div className="absolute -top-12 -right-8 opacity-40 group-hover:opacity-100 transition-opacity">
                <AIOrb size="sm" />
              </div>
            )}

            {msg.role === 'model' && (msg.content.includes('Prediction:') || msg.content.includes('Market -')) && (
               <div className="mb-2 ml-1">
                 <span className="text-[10px] font-mono font-black text-brand-cyan uppercase tracking-[0.2em] animate-pulse">
                   . VERSION -X AI SIGNAL
                 </span>
               </div>
            )}
            
            <div className={`p-5 rounded-2xl font-sans text-sm leading-relaxed border backdrop-blur-sm shadow-2xl ${
              msg.role === 'user' 
                ? 'bg-brand-cyan/5 border-brand-cyan/20 text-white font-medium' 
                : 'bg-brand-card/30 border-brand-cyan/15 text-brand-cyan/90 border-l-2'
            }`}>
              <div className="prose prose-invert prose-brand-cyan max-w-none prose-sm font-sans tracking-wide">
                <ReactMarkdown
                  components={{
                    strong: ({ children }) => <span className="text-brand-cyan font-bold">{children}</span>,
                    h3: ({ children }) => <h3 className="text-brand-cyan glow-cyan text-lg mb-4 font-mono">{children}</h3>,
                  }}
                >
                  {msg.content}
                </ReactMarkdown>
              </div>

              {msg.role === 'model' && msg.content && (
                <div className="mt-6 flex gap-3 pt-6 border-t border-brand-cyan/10">
                  <button 
                    onClick={() => handleCopy(msg.content)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg border border-brand-cyan/30 text-[11px] font-mono font-bold uppercase hover:bg-brand-cyan/20 transition-all text-brand-cyan/80 hover:text-brand-cyan"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </button>
                  <button className="flex items-center gap-2 px-4 py-2 rounded-lg border border-brand-cyan/30 text-[11px] font-mono font-bold uppercase hover:bg-brand-cyan/20 transition-all text-brand-cyan/80 hover:text-brand-cyan">
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Replay</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};
