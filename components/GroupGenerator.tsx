
import React, { useState } from 'react';
import { Student } from '../types';
import { sounds } from '../utils/audio';
import { motion, AnimatePresence } from 'framer-motion';

interface GroupGeneratorProps {
  students: Student[];
}

const GroupGenerator: React.FC<GroupGeneratorProps> = ({ students }) => {
  const [groupSize, setGroupSize] = useState(4);
  const [groups, setGroups] = useState<Student[][]>([]);

  const generateGroups = () => {
    if (students.length === 0) return;
    sounds.group();
    
    const shuffled = [...students].sort(() => Math.random() - 0.5);
    const result: Student[][] = [];
    
    for (let i = 0; i < shuffled.length; i += groupSize) {
      result.push(shuffled.slice(i, i + groupSize));
    }
    
    setGroups(result);
  };

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col md:flex-row items-center justify-center gap-6 bg-blue-50 p-8 rounded-[2.5rem] border-2 border-blue-100 shadow-inner">
        <div className="flex items-center gap-4">
          <label className="font-bold text-blue-600 anime-font text-2xl">每組人數：</label>
          <div className="relative">
            <input 
              type="number" 
              min={1} 
              max={students.length}
              value={groupSize}
              onChange={(e) => setGroupSize(parseInt(e.target.value) || 1)}
              className="w-24 p-3 rounded-2xl border-4 border-white focus:border-blue-300 outline-none text-center font-bold text-blue-700 text-xl shadow-sm"
            />
            <div className="absolute -top-2 -right-2 bg-yellow-400 text-[10px] px-2 py-0.5 rounded-full font-bold text-white shadow-sm">人</div>
          </div>
        </div>
        <button 
          onClick={generateGroups}
          className="bg-gradient-to-br from-blue-400 to-blue-600 hover:from-blue-500 hover:to-blue-700 text-white px-10 py-4 rounded-2xl shadow-[0_6px_0_rgb(30,136,229)] font-bold anime-font text-xl transition-all active:translate-y-1 active:shadow-none"
        >
          開始自動分組 🤝
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <AnimatePresence>
          {groups.map((group, idx) => (
            <motion.div 
              key={`group-${idx}`}
              initial={{ opacity: 0, scale: 0.8, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ 
                delay: idx * 0.1, 
                type: "spring", 
                stiffness: 200,
                damping: 15
              }}
              className="bg-white p-6 rounded-[3rem] border-4 border-blue-100 shadow-sm relative overflow-hidden flex flex-col items-center"
            >
              {/* Group Label */}
              <div className="absolute top-0 left-0 px-6 py-2 bg-blue-500 text-white font-bold anime-font rounded-br-[1.5rem] text-lg shadow-sm z-10">
                第 {idx + 1} 組
              </div>

              {/* Visual Avatar Cluster */}
              <div className="mt-8 mb-6 relative h-24 w-full flex justify-center items-center">
                <div className="absolute inset-0 bg-blue-50/50 rounded-full blur-2xl -z-1" />
                {group.map((student, sIdx) => {
                  const angle = (sIdx / group.length) * Math.PI * 2;
                  const radius = group.length > 1 ? 25 : 0;
                  const x = Math.cos(angle) * radius;
                  const y = Math.sin(angle) * radius;
                  
                  return (
                    <motion.div
                      key={student.id + '-cluster'}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: idx * 0.1 + sIdx * 0.05 + 0.3 }}
                      className="absolute"
                      style={{ 
                        transform: `translate(${x}px, ${y}px)`,
                        zIndex: group.length - sIdx
                      }}
                    >
                      <div className="w-16 h-16 rounded-full border-4 border-white bg-white shadow-md overflow-hidden hover:scale-110 transition-transform">
                        <img src={student.avatar} className="w-full h-full object-cover" alt="Cluster Avatar" />
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Separator Line */}
              <div className="w-full flex items-center gap-2 mb-4">
                <div className="h-px flex-1 bg-blue-50"></div>
                <span className="text-xs text-blue-200 font-bold tracking-widest uppercase">Member List</span>
                <div className="h-px flex-1 bg-blue-50"></div>
              </div>

              {/* Name List */}
              <div className="w-full space-y-2">
                {group.map((student, sIdx) => (
                  <motion.div 
                    key={student.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 + sIdx * 0.05 + 0.5 }}
                    className="flex items-center gap-3 bg-blue-50/50 hover:bg-blue-50 p-2.5 rounded-2xl border border-transparent hover:border-blue-100 transition-colors group cursor-default"
                  >
                    <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center font-bold text-blue-300 group-hover:text-blue-500 transition-colors">
                      {sIdx + 1}
                    </div>
                    <span className="text-blue-800 font-bold anime-font text-lg truncate flex-1">{student.name}</span>
                    <div className="w-2 h-2 rounded-full bg-blue-200 group-hover:bg-blue-400 group-hover:scale-125 transition-all"></div>
                  </motion.div>
                ))}
              </div>
              
              {/* Card Footer Decoration */}
              <div className="mt-6 text-[10px] text-blue-200 anime-font font-bold">
                SAKURA CLASSROOM TEAM {idx + 1}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {groups.length === 0 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="col-span-full py-32 text-center flex flex-col items-center justify-center bg-blue-50/30 rounded-[3rem] border-4 border-dashed border-blue-100"
          >
            <span className="text-8xl mb-6 grayscale opacity-30">👣</span>
            <p className="anime-font text-2xl text-blue-300 font-bold">小組名單尚未生成<br/><span className="text-lg font-normal">點擊上方按鈕開始魔法分組</span></p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default GroupGenerator;
