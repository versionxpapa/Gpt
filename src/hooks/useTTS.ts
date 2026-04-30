export const useTTS = () => {
  const speak = (text: string) => {
    if (!window.speechSynthesis) {
      console.warn("Speech synthesis not supported");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "bn-BD"; // Or dynamic based on detected language
    window.speechSynthesis.speak(utterance);
  };
  return { speak };
};
