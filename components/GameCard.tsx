
import React from 'react';
import { motion } from 'framer-motion';
import { Student, GameTask } from '../types';

interface GameCardProps {
  task: GameTask;
  student: Student | null;
  isFlipped: boolean;
}

const SparkleEffect = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scale: 0 }}
          animate={{
            opacity: [0, 1, 0],
            scale: [0, 1.2, 0.5],
            x: [Math.random() * 200 - 100, Math.random() * 200 - 100],
            y: [Math.random() * 200 - 100, Math.random() * 200 - 100],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            delay: i * 0.4,
            ease: "easeInOut",
          }}
          className="absolute text-yellow-300 text-xl z-20"
          style={{
            left: `${20 + Math.random() * 60}%`,
            top: `${20 + Math.random() * 60}%`,
          }}
        >
          ✨
        </motion.div>
      ))}
    </div>
  );
};

const GameCard: React.FC<GameCardProps> = ({ task, student, isFlipped }) => {
  const isTruth = task.type === 'truth';
  
  return (
    <div className="perspective-1000 w-[320px] h-[480px]">
      <motion.div
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.8, type: "spring", stiffness: 260, damping: 20 }}
        className="relative w-full h-full preserve-3d"
      >
        {/* Card Back (Classic Yu-Gi-Oh Back) */}
        <div className="absolute inset-0 backface-hidden rounded-xl border-[6px] border-[#3d2b1f] bg-[#6b4226] flex items-center justify-center p-4 shadow-2xl">
          <div className="w-full h-full border-4 border-[#8b5a2b] rounded-lg flex items-center justify-center relative overflow-hidden">
            <div className="absolute w-40 h-40 bg-[#4e342e] rounded-full blur-2xl opacity-50" />
            <div className="z-10 text-center">
              <div className="text-7xl mb-4">🌀</div>
              <div className="anime-font text-3xl text-[#d7ccc8] font-bold tracking-widest drop-shadow-lg">櫻花對決</div>
            </div>
          </div>
        </div>

        {/* Card Front (Yu-Gi-Oh Face) */}
        <div 
          className="absolute inset-0 backface-hidden rotate-y-180 rounded-xl border-[7px] border-[#c5a059] bg-[#e1c58f] p-4 flex flex-col shadow-2xl"
          style={{ 
            backgroundImage: 'linear-gradient(135deg, #e1c58f 0%, #d4af37 50%, #e1c58f 100%)' 
          }}
        >
          {/* Card Name Header */}
          <div className="bg-[#fef9e7]/90 border-2 border-[#b8860b] px-4 py-2 flex justify-between items-center shadow-md rounded mb-1">
            <span className="font-extrabold text-xl text-gray-900 anime-font truncate">
              {isTruth ? '【 真心話 】' : '【 大冒險 】'}
            </span>
            <span className="text-2xl drop-shadow-sm">{isTruth ? '💡' : '⚡'}</span>
          </div>

          {/* Level Stars */}
          <div className="flex justify-end gap-0.5 my-1">
            {Array.from({ length: task.level }).map((_, i) => (
              <span key={i} className="text-sm drop-shadow-sm">⭐</span>
            ))}
          </div>

          {/* Image Area */}
          <div className="flex-[1.2] bg-white border-4 border-[#8b7355] rounded-sm overflow-hidden relative group">
            {student ? (
              <div className="w-full h-full bg-gradient-to-b from-blue-50 to-white flex items-center justify-center relative">
                {isFlipped && <SparkleEffect />}
                <img src={student.avatar} alt={student.name} className="w-full h-full object-cover" />
                
                {/* Pulsing Challenger Bar */}
                <motion.div 
                  animate={isFlipped ? { 
                    backgroundColor: ['rgba(0,0,0,0.6)', 'rgba(0,0,0,0.8)', 'rgba(0,0,0,0.6)'],
                    scale: [1, 1.02, 1]
                  } : {}}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-base text-center py-1.5 anime-font font-bold backdrop-blur-sm border-t border-white/20 z-10"
                >
                  挑戰者：{student.name}
                </motion.div>
              </div>
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gray-100 text-5xl opacity-20">
                ❓
              </div>
            )}
          </div>

          {/* Type Line */}
          <div className="text-[11px] font-bold text-gray-800 py-1.5 px-1 border-b border-[#8b7355] mb-1 italic">
            【 櫻花學院 / 傳奇挑戰者 / 效果 】
          </div>

          {/* Description Box */}
          <div className="bg-[#fdf3d0] border-[3px] border-[#8b7355] p-3 flex-1 rounded-sm shadow-inner flex items-center justify-center text-center overflow-y-auto custom-scrollbar">
            <p className="text-xl md:text-2xl leading-snug text-gray-950 font-black font-serif drop-shadow-[0_1px_0_white]">
              {task.content}
            </p>
          </div>

          {/* Footer Stats */}
          <div className="flex justify-between items-center text-[11px] font-black text-gray-900 mt-2 px-1">
            <span>#S-2025001</span>
            <span>ATK / 2500  DEF / 2100</span>
          </div>
        </div>
      </motion.div>
      
      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .preserve-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
      `}</style>
    </div>
  );
};

export default GameCard;
