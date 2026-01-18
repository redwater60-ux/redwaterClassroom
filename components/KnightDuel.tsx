
import React, { useState, useEffect, useRef } from 'react';
import { Student } from '../types';
import { sounds } from '../utils/audio';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';

interface KnightDuelProps {
  students: Student[];
}

const KnightDuel: React.FC<KnightDuelProps> = ({ students }) => {
  const [questions, setQuestions] = useState<string[]>([]);
  const [p1, setP1] = useState<Student | null>(null);
  const [p2, setP2] = useState<Student | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<string | null>(null);
  const [isDueling, setIsDueling] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [editText, setEditText] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('knight_duel_questions');
    if (saved) {
      const parsed = JSON.parse(saved);
      setQuestions(parsed);
    } else {
      const defaultQ = ["這題是什麼？", "誰是今天的幸運兒？", "1+1等於多少？"];
      setQuestions(defaultQ);
      localStorage.setItem('knight_duel_questions', JSON.stringify(defaultQ));
    }
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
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

  const handleSaveQuestions = () => {
    const lines = editText.split('\n').map(l => l.trim()).filter(l => l !== '');
    if (lines.length === 0) {
      alert("題庫內容不可為空！");
      return;
    }
    setQuestions(lines);
    localStorage.setItem('knight_duel_questions', JSON.stringify(lines));
    setIsCustomizing(false);
    sounds.win();
    alert(`成功更新題庫！目前共有 ${lines.length} 個題目。`);
  };

  const openCustomizer = () => {
    setEditText(questions.join('\n'));
    setIsCustomizing(true);
    sounds.click();
  };

  const startDuel = () => {
    if (students.length < 2) {
      alert("班級人數不足兩人，無法決鬥！");
      return;
    }
    if (questions.length === 0) {
      alert("請先設定題庫！");
      return;
    }

    setIsDueling(true);
    setShowResult(false);
    setP1(null);
    setP2(null);
    setCurrentQuestion(null);
    sounds.click();

    let count = 0;
    const maxSteps = 20;
    
    const interval = setInterval(() => {
      const rand1 = students[Math.floor(Math.random() * students.length)];
      let rand2 = students[Math.floor(Math.random() * students.length)];
      while (rand1.id === rand2.id) {
        rand2 = students[Math.floor(Math.random() * students.length)];
      }
      setP1(rand1);
      setP2(rand2);
      sounds.tick();
      
      count++;
      if (count >= maxSteps) {
        clearInterval(interval);
        finishDuelPick();
      }
    }, 100);
  };

  const finishDuelPick = () => {
    const shuffledStudents = [...students].sort(() => 0.5 - Math.random());
    const finalP1 = shuffledStudents[0];
    const finalP2 = shuffledStudents[1];
    const finalQ = questions[Math.floor(Math.random() * questions.length)];

    setP1(finalP1);
    setP2(finalP2);
    setCurrentQuestion(finalQ);
    setIsDueling(false);
    setShowResult(true);
    sounds.win();
    
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#ffd700', '#c0c0c0', '#cd7f32'] 
    });
  };

  return (
    <div className="space-y-10 py-6 min-h-[600px] flex flex-col items-center">
      {/* Western Knight Header */}
      <div className="text-center space-y-4">
        <h2 className="text-5xl font-black text-slate-800 anime-font drop-shadow-lg flex items-center justify-center gap-4">
          <span className="text-6xl">🛡️</span> 
          西洋騎士大決鬥
          <span className="text-6xl">⚔️</span>
        </h2>
        <div className="flex items-center justify-center gap-4">
          <button 
            onClick={openCustomizer}
            className="bg-white border-2 border-slate-200 text-slate-600 px-6 py-2 rounded-full font-bold hover:bg-slate-50 transition-all shadow-sm flex items-center gap-2 anime-font"
          >
            📜 管理決鬥題庫
          </button>
          <span className="bg-slate-800 text-white px-4 py-2 rounded-full text-sm font-bold">
            題庫數量：{questions.length}
          </span>
        </div>
      </div>

      {/* Duel Arena */}
      <div className="w-full max-w-5xl bg-slate-100/50 rounded-[4rem] border-[12px] border-slate-300 shadow-2xl p-12 relative overflow-hidden flex flex-col items-center gap-12">
        <div className="absolute inset-0 opacity-5 pointer-events-none flex items-center justify-center">
          <div className="text-[20rem]">🏰</div>
        </div>

        <div className="flex items-center justify-between w-full relative z-10">
          {/* Player 1 */}
          <motion.div 
            animate={showResult ? { x: [0, 50, 0], scale: [1, 1.1, 1] } : {}}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center gap-4 w-1/3"
          >
            <div className={`relative p-2 rounded-full border-8 transition-all ${showResult ? 'border-yellow-400 bg-yellow-50 shadow-2xl' : 'border-slate-300 bg-white'}`}>
              <div className="w-48 h-48 rounded-full overflow-hidden">
                {p1 ? <img src={p1.avatar} className="w-full h-full object-cover" alt="Knight 1" /> : <div className="w-full h-full bg-slate-200 flex items-center justify-center text-5xl">❔</div>}
              </div>
              <div className="absolute -top-4 -left-4 bg-slate-800 text-white w-12 h-12 rounded-full flex items-center justify-center font-bold border-4 border-white">1</div>
            </div>
            <h3 className={`text-4xl font-black anime-font truncate w-full text-center ${showResult ? 'text-slate-800' : 'text-slate-400'}`}>
              {p1?.name || "挑戰者 A"}
            </h3>
          </motion.div>

          {/* VS Divider */}
          <div className="flex flex-col items-center gap-4">
             <motion.div 
                animate={isDueling ? { rotate: [0, 10, -10, 0], scale: [1, 1.2, 1] } : {}}
                transition={{ repeat: Infinity, duration: 0.5 }}
                className="text-8xl font-black text-red-600 italic drop-shadow-lg"
             >
               VS
             </motion.div>
             {showResult && (
               <div className="bg-white/80 backdrop-blur-sm px-6 py-2 rounded-full border-2 border-slate-200 text-slate-500 font-bold anime-font">
                 READY?
               </div>
             )}
          </div>

          {/* Player 2 */}
          <motion.div 
            animate={showResult ? { x: [0, -50, 0], scale: [1, 1.1, 1] } : {}}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center gap-4 w-1/3"
          >
            <div className={`relative p-2 rounded-full border-8 transition-all ${showResult ? 'border-yellow-400 bg-yellow-50 shadow-2xl' : 'border-slate-300 bg-white'}`}>
              <div className="w-48 h-48 rounded-full overflow-hidden">
                {p2 ? <img src={p2.avatar} className="w-full h-full object-cover" alt="Knight 2" /> : <div className="w-full h-full bg-slate-200 flex items-center justify-center text-5xl">❔</div>}
              </div>
              <div className="absolute -top-4 -right-4 bg-slate-800 text-white w-12 h-12 rounded-full flex items-center justify-center font-bold border-4 border-white">2</div>
            </div>
            <h3 className={`text-4xl font-black anime-font truncate w-full text-center ${showResult ? 'text-slate-800' : 'text-slate-400'}`}>
              {p2?.name || "挑戰者 B"}
            </h3>
          </motion.div>
        </div>

        {/* Question Display */}
        <AnimatePresence>
          {showResult && currentQuestion && (
            <motion.div 
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="bg-white border-4 border-slate-800 p-8 rounded-[2rem] w-full max-w-3xl shadow-xl relative"
            >
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-red-600 text-white px-8 py-2 rounded-full font-black anime-font text-2xl shadow-md">
                搶答對決題目
              </div>
              <p className="text-3xl md:text-5xl text-center text-slate-900 font-black leading-tight py-4">
                {currentQuestion}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Control Button */}
      <div className="relative group">
        <div className="absolute inset-0 bg-slate-400 rounded-3xl blur-xl opacity-20 group-hover:opacity-40 transition-opacity" />
        <button 
          onClick={startDuel}
          disabled={isDueling}
          className={`relative px-20 py-8 rounded-3xl shadow-[0_12px_0_rgb(30,41,59)] text-4xl font-black anime-font transition-all active:translate-y-2 active:shadow-[0_4px_0_rgb(30,41,59)] ${
            isDueling ? 'bg-gray-200 text-gray-400 shadow-[0_12px_0_rgb(209,213,219)] pointer-events-none' : 'bg-slate-700 hover:bg-slate-800 text-white'
          }`}
        >
          {isDueling ? '正在召喚騎士...' : '開始騎士對決！🗡️'}
        </button>
      </div>

      {/* Customizer Modal */}
      <AnimatePresence>
        {isCustomizing && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsCustomizing(false)}
              className="absolute inset-0 bg-slate-900/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, y: 50 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 50 }}
              className="relative bg-white rounded-[3rem] w-full max-w-2xl p-10 shadow-2xl border-[10px] border-slate-200"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-3xl font-black anime-font text-slate-800 flex items-center gap-3">
                  🖋️ 編輯決鬥題庫
                </h3>
                <div className="flex items-center gap-2">
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileUpload} 
                    className="hidden" 
                    accept=".txt,.csv" 
                  />
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="text-sm bg-slate-100 text-slate-600 px-4 py-2 rounded-xl font-bold hover:bg-slate-200 transition-colors"
                  >
                    📂 匯入檔案
                  </button>
                </div>
              </div>
              
              <p className="text-slate-500 font-bold mb-4 bg-slate-50 p-4 rounded-2xl border-2 border-slate-100">
                每行輸入一個題目，決鬥時系統將隨機抽取。您可以直接從 Excel 或文字檔貼上內容。
              </p>

              <textarea 
                rows={12}
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="w-full p-6 rounded-3xl border-4 border-slate-50 focus:border-slate-300 outline-none transition-all shadow-inner bg-slate-50 custom-scrollbar text-slate-800 font-bold text-lg"
                placeholder="在此貼上題目，例如：&#10;誰是三國演義的作者？&#10;1+1等於多少？&#10;太陽從哪邊升起？"
              />

              <div className="flex gap-4 mt-8">
                <button 
                  onClick={() => setIsCustomizing(false)}
                  className="flex-1 py-4 rounded-2xl border-4 border-slate-100 text-slate-400 font-black anime-font hover:bg-slate-50 transition-colors"
                >
                  取消返回
                </button>
                <button 
                  onClick={handleSaveQuestions}
                  className="flex-1 py-4 rounded-2xl bg-slate-800 text-white font-black anime-font hover:bg-slate-900 shadow-[0_6px_0_rgb(30,41,59)] active:translate-y-1 active:shadow-none transition-all text-xl"
                >
                  儲存題庫 ✨
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default KnightDuel;
