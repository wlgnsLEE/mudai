import { motion } from "motion/react";

type CountdownScreenProps = {
  countdown: number;
};

export const CountdownScreen = ({ countdown }: CountdownScreenProps) => {
  return (
    <div className="hide-site-footer min-h-screen w-full bg-gradient-back flex items-center justify-center relative overflow-hidden">
      <motion.div
        className="text-white relative z-10"
        initial={{ scale: 0.1, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 1.5, opacity: 0 }}
        key={countdown}
      >
        <div className="bg-transparent flex justify-center items-center">
          {/* 카운트다운 숫자만 전담하는 화면 */}
          <span className="relative overflow-hidden text-[200px] font-rounded font-black bg-blue-500 dark:from-zinc-100 dark:via-zinc-400 dark:to-zinc-500 text-transparent bg-clip-text">
            <div className="absolute inset-0 bg-white/40 blur-lg rounded-full scale-100 transform -translate-y-1/2" />

            {countdown}
          </span>
        </div>
      </motion.div>
    </div>
  );
};
