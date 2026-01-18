
import React, { useState } from 'react';
import { CHIBI_AVATARS, getRandomAvatar } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

interface AvatarPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (avatarUrl: string) => void;
  currentAvatar: string;
}

const AvatarPickerModal: React.FC<AvatarPickerModalProps> = ({ isOpen, onClose, onSelect, currentAvatar }) => {
  const [customAvatars, setCustomAvatars] = useState<string[]>(CHIBI_AVATARS);

  const handleRandomize = () => {
    // 生成 18 個具備吉卜力自然美感的隨機角色
    const newOnes = Array.from({ length: 18 }, () => getRandomAvatar());
    setCustomAvatars(newOnes);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-[#2d3436]/50 backdrop-blur-lg"
      />
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 40 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="relative bg-[#fffdf0] rounded-[3rem] w-full max-w-3xl overflow-hidden shadow-[0_30px_60px_-12px_rgba(0,0,0,0.25)] border-[8px] border-[#f0f4c3]"
      >
        <div className="bg-gradient-to-r from-[#81c784] to-[#4fc3f7] p-8 text-white flex justify-between items-center relative overflow-hidden">
          {/* Subtle decoration in header */}
          <div className="absolute top-0 right-0 opacity-10 text-8xl -mr-8 -mt-8">🌿</div>
          
          <div className="relative z-10">
            <h3 className="anime-font text-3xl font-bold tracking-widest drop-shadow-md">🌿 森林中的夥伴</h3>
            <p className="text-white/80 text-sm mt-2 font-medium">為你的角色選擇一個充滿冒險感的形象</p>
          </div>
          <button onClick={onClose} className="relative z-10 text-4xl hover:scale-125 transition-transform p-2 bg-white/20 rounded-full w-12 h-12 flex items-center justify-center">✕</button>
        </div>
        
        <div className="p-8">
          <div className="flex justify-between items-center mb-8 px-2">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></span>
              <span className="text-green-800/60 font-bold anime-font tracking-wide">
                角色村莊載入中...
              </span>
            </div>
            <button 
              onClick={handleRandomize}
              className="bg-[#ffb74d] hover:bg-[#ffa726] text-white px-8 py-3 rounded-2xl font-bold shadow-[0_6px_0_rgb(230,126,34)] transition-all active:translate-y-1 active:shadow-none anime-font text-lg"
            >
              🪄 召喚新夥伴
            </button>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-6 max-h-[450px] overflow-y-auto p-4 custom-scrollbar">
            {customAvatars.map((url, i) => (
              <button 
                key={i}
                onClick={() => { onSelect(url); onClose(); }}
                className={`group relative p-1.5 rounded-[2rem] transition-all duration-300 ${
                  url === currentAvatar ? 'bg-[#c8e6c9] scale-110 shadow-lg' : 'hover:bg-[#f1f8e9] hover:scale-105'
                }`}
              >
                <div className="aspect-square bg-white rounded-[1.5rem] overflow-hidden shadow-inner border-2 border-transparent group-hover:border-green-200">
                  <img src={url} alt="Ghibli Character" className="w-full h-full object-cover" />
                </div>
                {url === currentAvatar && (
                  <div className="absolute -top-3 -right-3 bg-[#4caf50] text-white rounded-full w-9 h-9 flex items-center justify-center text-xl shadow-lg border-4 border-white animate-bounce">
                    ✨
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
        
        {/* Modal Footer Decoration */}
        <div className="h-4 bg-gradient-to-r from-[#a5d6a7] via-[#fff9c4] to-[#81c784]"></div>
      </motion.div>
    </div>
  );
};

export default AvatarPickerModal;
