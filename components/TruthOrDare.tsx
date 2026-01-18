
import React, { useState, useEffect, useRef } from 'react';
import { Student, GameTask } from '../types';
import { sounds } from '../utils/audio';
import { getInitialTasks } from '../utils/gameData';
import GameCard from './GameCard';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';

interface TruthOrDareProps {
  students: Student[];
}

// Fixed the TypeScript error: Added React.FC type to handle the reserved 'key' prop correctly in JSX.
const SakuraPetal: React.FC<{ index: number }> = ({ index }) => {
  const duration = 10 + Math.random() * 20;
  const delay = Math.random() * 10;
  const left = Math.random() * 100;
  
  return (
    <motion.div
      initial={{ y: -50, x: `${left}%`, rotate: 0, opacity: 0 }}
      animate={{ 
        y: '110vh', 
        x: [`${left}%`, `${left + (Math.random() * 10 - 5)}%`, `${left}%`],
        rotate: 360,
        opacity: [0, 0.6, 0.6, 0]
      }}
      transition={{ 
        duration: duration, 
        repeat: Infinity, 
        delay: delay,
        ease: "linear"
      }}
      className="fixed pointer-events-none text-pink-200/40 text-2xl z-0"
    >
      🌸
    </motion.div>
  );
};

const TruthOrDare: React.FC<TruthOrDareProps> = ({ students }) => {
  const [tasks, setTasks] = useState<GameTask[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [currentTask, setCurrentTask] = useState<GameTask | null>(null);
  const [isFlipping, setIsFlipping] = useState(false);
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [editType, setEditType] = useState<'truth' | 'dare'>('truth');
  const [editText, setEditText] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('sakura_game_tasks');
    if (saved) {
      setTasks(JSON.parse(saved));
    } else {
      const initial = getInitialTasks();
      setTasks(initial);
      localStorage.setItem('sakura_game_tasks', JSON.stringify(initial));
    }
  }, []);

  const handleDraw = (type: 'truth' | 'dare') => {
    if (students.length === 0) {
      alert("請先在班級管理中加入學生！");
      return;
    }
    sounds.click();
    
    // Pick random student
    const randStudent = students[Math.floor(Math.random() * students.length)];
    setSelectedStudent(randStudent);

    // Pick random task
    const filteredTasks = tasks.filter(t => t.type === type);
    if (filteredTasks.length === 0) return;
    const randTask = filteredTasks[Math.floor(Math.random() * filteredTasks.length)];
    
    setCurrentTask(randTask);
    setIsFlipping(false);

    // Animation trigger
    setTimeout(() => {
      setIsFlipping(true);
      sounds.win();
      confetti({
        particleCount: 100,
        spread: 60,
        origin: { y: 0.7 },
        colors: type === 'truth' ? ['#64b5f6', '#fff'] : ['#e57373', '#fff']
      });
    }, 100);
  };

  const handleSaveCustom = () => {
    const lines = editText.split('\n').filter(l => l.trim() !== '');
    if (lines.length === 0) return;

    const newTasks: GameTask[] = lines.map((content, i) => ({
      id: `${editType}-${Date.now()}-${i}`,
      type: editType,
      content,
      level: Math.floor(Math.random() * 8) + 3
    }));

    const updatedTasks = [...tasks.filter(t => t.type !== editType), ...newTasks];
    setTasks(updatedTasks);
    localStorage.setItem('sakura_game_tasks', JSON.stringify(updatedTasks));
    setIsCustomizing(false);
    alert(`${editType === 'truth' ? '真心話' : '大冒險'}題庫已更新！`);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setEditText(text);
      sounds.tick();
    };
    reader.readAsText(file);
  };

  const openCustomizer = (type: 'truth' | 'dare') => {
    setEditType(type);
    setEditText(tasks.filter(t => t.type === type).map(t => t.content).join('\n'));
    setIsCustomizing(true);
    sounds.click();
  };

  return (
    <div className="space-y-12 pb-20 relative min-h-[800px]">
      {/* 櫻花飄落背景 */}
      {[...Array(12)].map((_, i) => <SakuraPetal key={i} index={i} />)}

      <div className="text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-block"
        >
          <h2 className="text-4xl md:text-5xl font-black text-green-800 anime-font mb-4 drop-shadow-md">
            ⚔️ 課間大冒險 ⚔️
          </h2>
          <div className="bg-white/60 backdrop-blur-md px-8 py-3 rounded-full border-2 border-green-100 shadow-sm">
            <p className="text-green-600 font-bold">抽取一名挑戰者，接受神秘的櫻花挑戰！</p>
          </div>
        </motion.div>
      </div>

      <div className="flex flex-col lg:flex-row gap-12 items-center justify-center relative z-10">
        
        {/* 真心話按鈕區塊 */}
        <div className="flex flex-col gap-8 w-full lg:w-72">
          <motion.div 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="relative group"
          >
            <div className="absolute inset-0 bg-blue-400 rounded-[2.5rem] blur-xl opacity-20 group-hover:opacity-40 transition-opacity" />
            <button 
              onClick={() => handleDraw('truth')}
              className="w-full relative overflow-hidden bg-gradient-to-br from-blue-400 via-blue-500 to-indigo-600 p-8 rounded-[2.5rem] text-white shadow-[0_12px_0_rgb(30,136,229)] transition-all active:translate-y-2 active:shadow-[0_4px_0_rgb(30,136,229)] border-4 border-blue-200/30"
            >
              <div className="absolute -top-4 -right-4 p-4 opacity-20 text-7xl group-hover:rotate-12 transition-transform duration-500">💡</div>
              <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-tr from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              <span className="relative z-10 text-3xl font-black anime-font block mb-1">召喚：真心話</span>
              <span className="relative z-10 text-sm text-blue-100/80 font-bold block">誠實是唯一的防禦...</span>
              <motion.div 
                animate={{ opacity: [0.4, 0.8, 0.4] }} 
                transition={{ repeat: Infinity, duration: 2 }}
                className="mt-4 text-xs bg-white/20 inline-block px-3 py-1 rounded-full font-bold"
              >
                PULSE ACTIVE 🌀
              </motion.div>
            </button>
            <button 
              onClick={() => openCustomizer('truth')} 
              className="absolute -bottom-4 right-8 bg-white text-blue-500 text-xs px-4 py-1.5 rounded-full border-2 border-blue-100 font-bold hover:bg-blue-50 transition-colors shadow-sm"
            >
              ⚙️ 自訂
            </button>
          </motion.div>

          <motion.div 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="relative group"
          >
            <div className="absolute inset-0 bg-red-400 rounded-[2.5rem] blur-xl opacity-20 group-hover:opacity-40 transition-opacity" />
            <button 
              onClick={() => handleDraw('dare')}
              className="w-full relative overflow-hidden bg-gradient-to-br from-red-400 via-rose-500 to-red-700 p-8 rounded-[2.5rem] text-white shadow-[0_12px_0_rgb(185,28,28)] transition-all active:translate-y-2 active:shadow-[0_4px_0_rgb(185,28,28)] border-4 border-red-200/30"
            >
              <div className="absolute -top-4 -right-4 p-4 opacity-20 text-7xl group-hover:-rotate-12 transition-transform duration-500">⚡</div>
              <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-tr from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              <span className="relative z-10 text-3xl font-black anime-font block mb-1">召喚：大冒險</span>
              <span className="relative z-10 text-sm text-red-100/80 font-bold block">挑戰靈魂的限界！</span>
              <motion.div 
                animate={{ opacity: [0.4, 0.8, 0.4] }} 
                transition={{ repeat: Infinity, duration: 2, delay: 0.5 }}
                className="mt-4 text-xs bg-white/20 inline-block px-3 py-1 rounded-full font-bold"
              >
                LEVEL: EXTREME 🔥
              </motion.div>
            </button>
            <button 
              onClick={() => openCustomizer('dare')} 
              className="absolute -bottom-4 right-8 bg-white text-red-500 text-xs px-4 py-1.5 rounded-full border-2 border-red-100 font-bold hover:bg-red-50 transition-colors shadow-sm"
            >
              ⚙️ 自訂
            </button>
          </motion.div>
        </div>

        {/* 卡片顯示區塊 */}
        <div className="relative">
          <AnimatePresence mode="wait">
            {currentTask ? (
              <motion.div 
                key={currentTask.id}
                initial={{ opacity: 0, scale: 0.5, y: 100, rotate: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
                exit={{ opacity: 0, scale: 1.5, rotate: 15, filter: 'blur(10px)' }}
                transition={{ type: "spring", stiffness: 200, damping: 20 }}
                className="relative z-20"
              >
                <GameCard task={currentTask} student={selectedStudent} isFlipped={isFlipping} />
              </motion.div>
            ) : (
              <div className="w-[320px] h-[480px] bg-white/40 backdrop-blur-md border-4 border-dashed border-green-200 rounded-[2.5rem] flex items-center justify-center text-green-200 text-center p-8 shadow-inner">
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ repeat: Infinity, duration: 4 }}
                >
                  <div className="text-8xl mb-6 grayscale opacity-40">🃏</div>
                  <p className="anime-font text-2xl font-bold tracking-widest text-green-700/30">選擇你的戰場<br/><span className="text-lg">READY TO DUEL?</span></p>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* 背景光暈效果 */}
          {currentTask && (
            <motion.div 
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 0.4 }}
              className={`absolute inset-0 blur-[120px] -z-10 rounded-full ${currentTask.type === 'truth' ? 'bg-blue-400' : 'bg-red-500'}`} 
            />
          )}
        </div>

        {/* 備戰名單區塊 */}
        <div className="w-full lg:w-72 bg-white/70 backdrop-blur-xl p-6 rounded-[3rem] border-4 border-green-50 shadow-xl max-h-[500px] flex flex-col overflow-hidden group">
          <h4 className="anime-font text-green-800 font-black text-xl mb-4 pb-3 border-b-4 border-green-100/50 flex items-center justify-between">
            <span className="flex items-center gap-2">🥋 挑戰者候選</span>
            <span className="bg-green-100 text-green-700 text-xs px-3 py-1 rounded-full">{students.length}</span>
          </h4>
          <div className="grid grid-cols-3 gap-3 overflow-y-auto pr-2 custom-scrollbar flex-1 pb-4">
            {students.map(s => (
              <motion.div 
                key={s.id} 
                whileHover={{ scale: 1.1, rotate: 5 }}
                className={`relative p-1.5 rounded-2xl transition-all border-2 ${selectedStudent?.id === s.id ? 'bg-yellow-100 border-yellow-400 shadow-md ring-4 ring-yellow-100' : 'bg-white border-transparent opacity-60 hover:opacity-100'}`}
              >
                <img src={s.avatar} alt={s.name} className="w-full aspect-square rounded-xl object-cover bg-gray-50" />
                <p className={`text-[10px] text-center mt-1.5 truncate font-black ${selectedStudent?.id === s.id ? 'text-yellow-700' : 'text-green-800'}`}>
                  {s.name}
                </p>
                {selectedStudent?.id === s.id && (
                  <div className="absolute -top-1 -right-1 bg-yellow-400 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px] shadow-sm">
                    ⭐
                  </div>
                )}
              </motion.div>
            ))}
          </div>
          {/* 裝飾底部 */}
          <div className="pt-2 text-center">
            <div className="h-1.5 w-12 bg-green-100 rounded-full mx-auto" />
          </div>
        </div>
      </div>

      {/* 自訂 Modal */}
      <AnimatePresence>
        {isCustomizing && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsCustomizing(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, y: 50, rotate: -2 }} animate={{ scale: 1, y: 0, rotate: 0 }} exit={{ scale: 0.9, y: 50, rotate: 2 }}
              className="relative bg-[#fffdf0] rounded-[4rem] w-full max-w-xl p-10 shadow-2xl border-[10px] border-[#f0f4c3]"
            >
              <div className="absolute -top-12 -left-12 text-8xl opacity-10 pointer-events-none">📜</div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-3xl font-black anime-font text-green-800 flex items-center gap-3">
                  🖋️ 修改{editType === 'truth' ? '真心話' : '大冒險'}題庫
                </h3>
                <div className="flex items-center gap-3">
                   <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileImport} 
                    className="hidden" 
                    accept=".txt,.csv" 
                  />
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="text-sm bg-blue-100 text-blue-600 px-4 py-2 rounded-xl font-bold hover:bg-blue-200 transition-colors"
                  >
                    📂 匯入檔案
                  </button>
                </div>
              </div>
              <p className="text-green-600/80 font-bold mb-6 bg-green-50 p-4 rounded-2xl border-2 border-green-100">
                每行輸入一個題目，這些將成為學院的傳說...
              </p>
              <textarea 
                rows={10}
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="w-full p-6 rounded-3xl border-4 border-white focus:border-green-300 outline-none transition-all shadow-inner bg-white/80 custom-scrollbar text-green-900 font-bold text-lg"
                placeholder="在此輸入新的內容..."
              />
              <div className="flex gap-4 mt-8">
                <button 
                  onClick={() => setIsCustomizing(false)}
                  className="flex-1 py-4 rounded-2xl border-4 border-green-100 text-green-500 font-black anime-font hover:bg-green-50 transition-colors"
                >
                  放棄修改
                </button>
                <button 
                  onClick={handleSaveCustom}
                  className="flex-1 py-4 rounded-2xl bg-green-500 text-white font-black anime-font hover:bg-green-600 shadow-[0_6px_0_rgb(21,128,61)] active:translate-y-1 active:shadow-none transition-all text-xl"
                >
                  確認更新 ✨
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TruthOrDare;
