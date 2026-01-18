
import React, { useState, useEffect } from 'react';
import { Student } from '../types';
import { sounds } from '../utils/audio';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';

interface NamePickerProps {
  students: Student[];
}

const NamePicker: React.FC<NamePickerProps> = ({ students }) => {
  const [pool, setPool] = useState<Student[]>(students);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState<Student | null>(null);
  const [currentDisplay, setCurrentDisplay] = useState<Student | null>(null);
  const [allowRepeat, setAllowRepeat] = useState(false);
  const [spinCount, setSpinCount] = useState(0);

  // 當學生名單變動時，更新抽籤池
  useEffect(() => {
    setPool(students);
  }, [students.length]);

  const startSpin = () => {
    const activePool = allowRepeat ? students : pool;
    if (activePool.length === 0) {
      alert("不愉快です！名單已抽完！請重置名單。");
      return;
    }
    
    setIsSpinning(true);
    setWinner(null);
    setSpinCount(0);
    sounds.click();

    let count = 0;
    const totalSteps = 40; 
    
    const spin = () => {
      const randomIndex = Math.floor(Math.random() * students.length);
      setCurrentDisplay(students[randomIndex]);
      setSpinCount(count);
      sounds.tick();
      
      count++;
      if (count < totalSteps) {
        const delay = 30 + Math.pow(count / totalSteps, 3.5) * 800;
        setTimeout(spin, delay);
      } else {
        finishSpin();
      }
    };

    spin();
  };

  const finishSpin = () => {
    const activePool = allowRepeat ? students : pool;
    if (activePool.length === 0) {
      setIsSpinning(false);
      return;
    }

    const winnerIndex = Math.floor(Math.random() * activePool.length);
    const selected = activePool[winnerIndex];

    setWinner(selected);
    setCurrentDisplay(selected);
    setIsSpinning(false);
    
    setTimeout(() => {
      sounds.win();
      
      const duration = 3 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

      const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

      const interval: any = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }, colors: ['#f48fb1', '#ffffff', '#e91e63'] });
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }, colors: ['#f48fb1', '#ffffff', '#e91e63'] });
      }, 250);
    }, 100);

    if (!allowRepeat) {
      setPool(prev => prev.filter(s => s.id !== selected.id));
    }
  };

  const resetPool = () => {
    setPool(students);
    setWinner(null);
    setCurrentDisplay(null);
    sounds.click();
  };

  const handleToggleRepeat = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAllowRepeat(e.target.checked);
    sounds.click();
  };

  const rouletteVariants = {
    initial: { y: 120, opacity: 0, scale: 0.9, filter: 'blur(10px)' },
    animate: { y: 0, opacity: 1, scale: 1, filter: 'blur(0px)' },
    exit: { y: -120, opacity: 0, scale: 0.9, filter: 'blur(10px)' }
  };

  return (
    <div className="flex flex-col items-center py-4 space-y-8 animate-ghibli-fade">
      <div className="flex flex-wrap gap-4 items-center justify-center mb-2">
        <label className="flex items-center space-x-3 cursor-pointer bg-white px-6 py-3 rounded-full border-2 border-pink-100 hover:border-pink-300 transition-all shadow-sm">
          <input 
            type="checkbox" 
            checked={allowRepeat} 
            onChange={handleToggleRepeat}
            className="w-5 h-5 accent-pink-500 rounded cursor-pointer"
          />
          <span className="text-pink-600 font-bold anime-font text-lg">允許重複抽取</span>
        </label>
        <button 
          onClick={resetPool}
          className="bg-white border-2 border-pink-100 px-6 py-3 rounded-full text-pink-400 hover:text-pink-600 hover:border-pink-300 transition-all anime-font font-bold text-lg shadow-sm"
        >
          重置名單 ({pool.length}/{students.length})
        </button>
      </div>

      {/* 輪盤主視窗 */}
      <div className="w-full max-w-md aspect-square rounded-[4rem] bg-white border-[12px] border-[#fce4ec] shadow-[0_30px_60px_rgba(252,228,236,0.4)] flex flex-col items-center justify-center relative overflow-hidden">
        <div className={`absolute inset-0 transition-opacity duration-1000 ${winner ? 'opacity-40 bg-pink-300 blur-[80px]' : 'opacity-0 bg-pink-100 blur-[50px]'}`} />
        
        {/* 鏡框裝飾指針 */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 drop-shadow-md text-4xl">👓</div>

        <div className="relative w-full h-full flex items-center justify-center">
          <AnimatePresence mode="popLayout">
            {currentDisplay ? (
              <motion.div 
                key={isSpinning ? `spin-${spinCount}` : `win-${currentDisplay.id}`}
                variants={rouletteVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ 
                  type: "spring", 
                  stiffness: 500, 
                  damping: 35,
                  mass: 0.8
                }}
                className="flex flex-col items-center z-10 w-full"
              >
                <div className="relative group">
                  <div className={`absolute inset-0 rounded-full blur-xl transition-all duration-500 ${winner ? 'bg-pink-400 opacity-60' : 'bg-pink-200 opacity-20'}`} />
                  <img 
                    src={currentDisplay.avatar} 
                    className={`w-48 h-48 rounded-full bg-white p-4 border-8 relative z-10 transition-all duration-500 ${winner ? 'border-pink-400 scale-110 rotate-6 shadow-[0_0_30px_rgba(233,30,99,0.5)]' : 'border-pink-100'}`}
                    alt="Avatar"
                  />
                  {winner && (
                    <motion.div 
                      initial={{ scale: 0, rotate: -45 }} 
                      animate={{ scale: 1, rotate: 0 }}
                      className="absolute -top-6 -right-6 bg-pink-500 text-white w-14 h-14 rounded-full flex items-center justify-center text-3xl border-4 border-white shadow-xl z-20 animate-bounce"
                    >
                      👓
                    </motion.div>
                  )}
                </div>
                <h2 className={`text-6xl font-black mt-10 anime-font tracking-widest transition-colors duration-500 ${winner ? 'text-pink-600 drop-shadow-[0_2px_2px_rgba(0,0,0,0.1)]' : 'text-gray-400 opacity-50'}`}>
                  {currentDisplay.name}
                </h2>
                {winner && (
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    className="mt-6 px-8 py-3 bg-pink-50 text-pink-600 rounded-2xl font-bold text-2xl anime-font shadow-inner border border-pink-100"
                  >
                    🌸 幸運召喚成功！
                  </motion.div>
                )}
              </motion.div>
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-pink-200 flex flex-col items-center z-10"
              >
                <div className="text-9xl mb-6 opacity-30 animate-pulse">👓</div>
                <p className="anime-font text-3xl font-bold tracking-widest text-pink-300">點擊按鈕開啟驚喜</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="relative group">
        <div className="absolute inset-0 bg-pink-400 rounded-[2.5rem] blur-xl opacity-20 group-hover:opacity-40 transition-opacity" />
        <button 
          onClick={startSpin}
          disabled={isSpinning || (pool.length === 0 && !allowRepeat)}
          className={`relative px-20 py-8 rounded-[2.5rem] shadow-[0_12px_0_rgb(219,39,119)] text-4xl font-black anime-font transition-all active:translate-y-2 active:shadow-[0_4px_0_rgb(219,39,119)] ${
            isSpinning ? 'bg-gray-200 text-gray-400 shadow-[0_12px_0_rgb(209,213,219)] pointer-events-none' : 'bg-pink-500 hover:bg-pink-600 text-white'
          }`}
        >
          {isSpinning ? '正在尋找未來...' : '開始抽籤！🍭'}
        </button>
      </div>
      
      {pool.length === 0 && !allowRepeat && (
        <p className="text-pink-300 anime-font font-bold text-lg bg-pink-50 px-6 py-2 rounded-full border border-pink-100">
          ✨ 本次課程名單已全數抽出 ✨
        </p>
      )}
    </div>
  );
};

export default NamePicker;
