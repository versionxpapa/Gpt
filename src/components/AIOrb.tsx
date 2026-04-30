import { motion } from "motion/react";

export const AIOrb = ({ size = "md" }: { size?: "sm" | "md" | "lg" }) => {
  const dimensions = {
    sm: "w-12 h-12",
    md: "w-48 h-48",
    lg: "w-64 h-64"
  };

  return (
    <div className={`relative ${dimensions[size]} flex items-center justify-center pointer-events-none`}>
      {/* Outer Rotating Dotted Ring */}
      <motion.div
        className="absolute inset-0 border border-dashed border-brand-cyan/30 rounded-full"
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      />
      
      {/* Inner Glowing Ring */}
      <motion.div
        className="absolute w-4/5 h-4/5 border-2 border-brand-cyan/40 rounded-full border-t-transparent shadow-[0_0_15px_rgba(0,242,255,0.2)]"
        animate={{ rotate: -360 }}
        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
      />

      {/* Core with Dots */}
      <div className="relative w-1/2 h-1/2 bg-brand-dark rounded-full flex flex-col items-center justify-center border border-brand-cyan/60 shadow-[inset_0_0_10px_rgba(0,242,255,0.3)]">
         <div className="grid grid-cols-2 gap-1.5">
            {[...Array(4)].map((_, i) => (
              <motion.div
                key={i}
                className="w-1.5 h-1.5 bg-brand-cyan rounded-full shadow-[0_0_5px_#00f2ff]"
                animate={{
                  opacity: [0.4, 1, 0.4],
                  scale: [1, 1.2, 1]
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  delay: i * 0.2
                }}
              />
            ))}
         </div>
      </div>
    </div>
  );
};
