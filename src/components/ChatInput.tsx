import { useState, useRef, useEffect } from "react";
import { Send, Mic, Upload, X, Paperclip } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ChatInputProps {
  onSend: (message: string, attachments?: File[]) => void;
  isLoading: boolean;
}

export const ChatInput = ({ onSend, isLoading }: ChatInputProps) => {
  const [input, setInput] = useState("");
  const [attachments, setAttachments] = useState<File[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [input]);

  // Voice Recognition Setup
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;

      recognitionRef.current.onresult = (event: any) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          transcript += event.results[i][0].transcript;
        }
        setInput(transcript);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        setIsRecording(false);
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
      };
    }
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert("দুঃখিত, আপনার ব্রাউজারটি ভয়েস ইনপুট সমর্থন করছে না। অনুগ্রহ করে Chrome ব্রাউজার ব্যবহার করুন।");
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      setInput(""); // Clear previous text before starting
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setAttachments(prev => [...prev, ...files]);
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((input.trim() || attachments.length > 0) && !isLoading) {
      onSend(input, attachments);
      setInput("");
      setAttachments([]);
      if (isRecording) {
        recognitionRef.current?.stop();
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // We remove the auto-submit on Enter as requested by user
    if (e.key === 'Enter' && !e.shiftKey) {
      // Do nothing extra, allow multiline or just standard behavior
    }
  };

  return (
    <div className="p-3 bg-brand-dark/95 backdrop-blur-md border-t border-brand-cyan/10">
      <div className="max-w-3xl mx-auto mb-2">
        <AnimatePresence>
          {attachments.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="flex flex-wrap gap-2 mb-1"
            >
              {attachments.map((file, i) => (
                <div key={i} className="flex items-center gap-2 px-2 py-1 rounded bg-brand-cyan/5 border border-brand-cyan/10 text-[9px] font-mono text-brand-cyan">
                  <Paperclip className="w-2.5 h-2.5" />
                  <span className="truncate max-w-[80px]">{file.name}</span>
                  <button onClick={() => removeAttachment(i)} className="hover:text-white transition-colors">
                    <X className="w-2.5 h-2.5" />
                  </button>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <form onSubmit={handleSubmit} className="max-w-3xl mx-auto flex items-center gap-2 bg-brand-card/20 p-1.5 rounded-2xl border border-brand-cyan/15 focus-within:border-brand-cyan/40 transition-all shadow-lg">
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          multiple 
          className="hidden" 
        />
        <button 
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="p-2.5 text-amber-500/80 hover:text-amber-400 hover:bg-white/5 rounded-xl transition-colors shrink-0"
        >
          <Upload className="w-5 h-5" />
        </button>
        
        <div className="flex-1 flex items-center h-10">
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isRecording ? "Listening..." : "Message .VERSION-X"}
            className="w-full bg-transparent border-none focus:ring-0 text-white py-2 px-1 resize-none max-h-32 font-mono text-sm placeholder:text-brand-cyan/20 leading-tight"
          />
        </div>

        <div className="flex items-center gap-1.5 pr-1">
          <button 
            type="button"
            onClick={toggleRecording}
            className={`p-2.5 rounded-xl transition-all ${isRecording ? 'bg-red-500/10 text-red-500 animate-pulse' : 'text-brand-cyan/50 hover:text-brand-cyan hover:bg-white/5'}`}
          >
            <Mic className="w-5 h-5" />
          </button>
          
          <motion.button
            whileTap={{ scale: 0.95 }}
            disabled={isLoading || (!input.trim() && attachments.length === 0)}
            className="p-2.5 bg-brand-cyan text-brand-dark rounded-xl disabled:opacity-10 transition-all shadow-md active:shadow-none"
          >
            <Send className="w-5 h-5 fill-current" />
          </motion.button>
        </div>
      </form>
    </div>
  );
};
