
import React, { useState, useEffect } from 'react';
import { ClassData, ViewMode } from './types';
import Layout from './components/Layout';
import ClassSetup from './components/ClassSetup';
import NamePicker from './components/NamePicker';
import GroupGenerator from './components/GroupGenerator';
import TruthOrDare from './components/TruthOrDare';
import KnightDuel from './components/KnightDuel';
import { sounds } from './utils/audio';

const DEFAULT_STICKER = "https://api.dicebear.com/7.x/adventurer/svg?seed=Kuriyama&backgroundColor=ffd5dc";

const App: React.FC = () => {
  const [classes, setClasses] = useState<ClassData[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [view, setView] = useState<ViewMode>('setup');
  const [stickerImage, setStickerImage] = useState<string>(DEFAULT_STICKER);

  const selectedClass = classes.find(c => c.id === selectedClassId) || null;

  useEffect(() => {
    // 讀取班級名單
    const savedClasses = localStorage.getItem('sakura_classroom_all_classes');
    if (savedClasses) {
      try {
        const parsed = JSON.parse(savedClasses);
        setClasses(parsed);
        if (parsed.length > 0) {
          setSelectedClassId(parsed[0].id);
        } else {
          setSelectedClassId('new');
        }
      } catch (e) {
        console.error("Failed to load classes", e);
        setSelectedClassId('new');
      }
    } else {
      setSelectedClassId('new');
    }

    // 讀取自訂貼紙
    const savedSticker = localStorage.getItem('sakura_theme_sticker');
    if (savedSticker) {
      setStickerImage(savedSticker);
    }
  }, []);

  const handleClassesUpdate = (updatedClasses: ClassData[]) => {
    setClasses(updatedClasses);
    localStorage.setItem('sakura_classroom_all_classes', JSON.stringify(updatedClasses));
  };

  const handleStickerUpdate = (newSticker: string) => {
    setStickerImage(newSticker);
    localStorage.setItem('sakura_theme_sticker', newSticker);
  };

  const handleNav = (newView: ViewMode) => {
    if ((!selectedClass || selectedClassId === 'new') && newView !== 'setup') {
      alert("不愉快です！請先完成並儲存班級名單！");
      return;
    }
    sounds.click();
    setView(newView);
  };

  return (
    <Layout title="栗山未來教室抽籤趣 👓" stickerImage={stickerImage}>
      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 mb-8 justify-center">
        <button 
          onClick={() => handleNav('setup')}
          className={`px-6 py-3 rounded-full font-bold anime-font transition-all flex items-center gap-2 ${
            view === 'setup' ? 'bg-pink-600 text-white shadow-[0_4px_0_rgb(190,24,93)] translate-y-[-2px]' : 'bg-pink-50 text-pink-600 hover:bg-pink-100'
          }`}
        >
          <span>📝</span> 班級管理
        </button>
        <button 
          onClick={() => handleNav('pick')}
          className={`px-6 py-3 rounded-full font-bold anime-font transition-all flex items-center gap-2 ${
            view === 'pick' ? 'bg-pink-600 text-white shadow-[0_4px_0_rgb(190,24,93)] translate-y-[-2px]' : 'bg-pink-50 text-pink-600 hover:bg-pink-100'
          }`}
        >
          <span>🎯</span> 隨機抽人
        </button>
        <button 
          onClick={() => handleNav('group')}
          className={`px-6 py-3 rounded-full font-bold anime-font transition-all flex items-center gap-2 ${
            view === 'group' ? 'bg-pink-600 text-white shadow-[0_4px_0_rgb(190,24,93)] translate-y-[-2px]' : 'bg-pink-50 text-pink-600 hover:bg-pink-100'
          }`}
        >
          <span>🤝</span> 自動分組
        </button>
        <button 
          onClick={() => handleNav('duel')}
          className={`px-6 py-3 rounded-full font-bold anime-font transition-all flex items-center gap-2 ${
            view === 'duel' ? 'bg-slate-700 text-white shadow-[0_4px_0_rgb(30,41,59)] translate-y-[-2px]' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          <span>⚔️</span> 騎士決鬥
        </button>
        <button 
          onClick={() => handleNav('game')}
          className={`px-6 py-3 rounded-full font-bold anime-font transition-all flex items-center gap-2 ${
            view === 'game' ? 'bg-yellow-500 text-white shadow-[0_4px_0_rgb(180,83,9)] translate-y-[-2px]' : 'bg-yellow-50 text-yellow-600 hover:bg-yellow-100'
          }`}
        >
          <span>🎮</span> 遊戲時間
        </button>
      </div>

      {/* Class Indicator Bar */}
      {selectedClass && selectedClassId !== 'new' && view !== 'setup' && (
        <div className="mb-6 flex justify-center">
          <div className="bg-pink-100 border-2 border-pink-200 px-6 py-2 rounded-full flex items-center gap-3 animate-float">
            <span className="text-lg">🏫</span>
            <span className="font-bold text-pink-800 anime-font">
              正在使用：{selectedClass.name} ({selectedClass.students.length} 人)
            </span>
            <button 
              onClick={() => { setView('setup'); sounds.click(); }}
              className="text-xs underline text-pink-600 hover:text-pink-800"
            >
              切換班級
            </button>
          </div>
        </div>
      )}

      {/* Content Rendering */}
      <div className="mt-4">
        {view === 'setup' && (
          <ClassSetup 
            allClasses={classes}
            selectedClassId={selectedClassId}
            onClassesUpdate={handleClassesUpdate}
            onSelectClass={setSelectedClassId}
            stickerImage={stickerImage}
            onStickerUpdate={handleStickerUpdate}
          />
        )}
        {view === 'pick' && selectedClass && (
          <NamePicker students={selectedClass.students} />
        )}
        {view === 'group' && selectedClass && (
          <GroupGenerator students={selectedClass.students} />
        )}
        {view === 'duel' && selectedClass && (
          <KnightDuel students={selectedClass.students} />
        )}
        {view === 'game' && selectedClass && (
          <TruthOrDare students={selectedClass.students} />
        )}
      </div>

      <footer className="mt-12 pt-6 border-t border-pink-100 text-center text-pink-300 text-sm anime-font">
        &copy; 2025 栗山未來教室抽籤趣 - 讓教學變得不愉快（才怪）✨
      </footer>
    </Layout>
  );
};

export default App;
