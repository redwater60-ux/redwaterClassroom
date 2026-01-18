
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Student, ClassData, CHIBI_AVATARS, getRandomAvatar } from '../types';
import { sounds } from '../utils/audio';
import AvatarPickerModal from './AvatarPickerModal';
import { motion, AnimatePresence } from 'framer-motion';

interface ClassSetupProps {
  allClasses: ClassData[];
  selectedClassId: string | null;
  onClassesUpdate: (classes: ClassData[]) => void;
  onSelectClass: (id: string) => void;
  stickerImage: string;
  onStickerUpdate: (url: string) => void;
}

const ClassSetup: React.FC<ClassSetupProps> = ({ 
  allClasses, 
  selectedClassId, 
  onClassesUpdate, 
  onSelectClass,
  stickerImage,
  onStickerUpdate
}) => {
  const currentClass = useMemo(() => allClasses.find(c => c.id === selectedClassId) || null, [allClasses, selectedClassId]);
  
  const [editName, setEditName] = useState('');
  const [namesText, setNamesText] = useState('');
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  
  const stickerInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (selectedClassId === 'new') {
      setEditName('');
      setNamesText('');
    } else if (currentClass) {
      setEditName(currentClass.name);
      setNamesText(currentClass.students.map(s => s.name).join('\n'));
    }
  }, [selectedClassId]);

  const previewStudents = useMemo(() => {
    const names = namesText.split(/[\n,]+/).map(n => n.trim()).filter(n => n !== '');
    return names.map((name, index) => {
      const existing = currentClass?.students.find(s => s.name === name);
      return {
        id: existing?.id || `preview-${index}-${name}`,
        name,
        avatar: existing?.avatar || (index < CHIBI_AVATARS.length ? CHIBI_AVATARS[index] : getRandomAvatar())
      };
    });
  }, [namesText, currentClass]);

  const handleSaveClass = () => {
    if (!editName.trim()) {
      alert("請輸入班級名稱！");
      return;
    }
    sounds.click();

    const newStudents: Student[] = previewStudents.map(s => ({
      ...s,
      id: s.id.startsWith('preview-') ? Math.random().toString(36).substr(2, 9) : s.id
    }));

    if (currentClass) {
      onClassesUpdate(allClasses.map(c => c.id === currentClass.id ? { ...c, name: editName, students: newStudents } : c));
    } else {
      const newId = Date.now().toString();
      onClassesUpdate([...allClasses, { id: newId, name: editName, students: newStudents }]);
      onSelectClass(newId);
    }
    alert("班級設定已儲存！✨");
  };

  const updateStudentAvatar = (avatarUrl: string) => {
    if (!editingStudent || !currentClass) return;
    const updatedStudents = currentClass.students.map(s => 
      s.id === editingStudent.id ? { ...s, avatar: avatarUrl } : s
    );
    onClassesUpdate(allClasses.map(c => c.id === currentClass.id ? { ...c, students: updatedStudents } : c));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setNamesText(text);
      sounds.tick();
    };
    reader.readAsText(file);
  };

  const handleStickerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      onStickerUpdate(base64);
      sounds.win();
    };
    reader.readAsDataURL(file);
  };

  const resetSticker = () => {
    const defaultUrl = "https://api.dicebear.com/7.x/adventurer/svg?seed=Kuriyama&backgroundColor=ffd5dc";
    onStickerUpdate(defaultUrl);
    sounds.click();
  };

  return (
    <div className="space-y-8 pb-10">
      {/* Class List Selector */}
      <div className="flex flex-wrap gap-4 items-center p-5 bg-gradient-to-r from-pink-50 to-white rounded-[2rem] border-2 border-pink-100 shadow-sm">
        <h3 className="anime-font text-pink-500 font-bold mr-2 text-lg flex items-center gap-2">
          <span>🏫</span> 教室列表：
        </h3>
        {allClasses.map(c => (
          <motion.div 
            key={c.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ y: -2 }}
            onClick={() => onSelectClass(c.id)}
            className={`group relative cursor-pointer px-5 py-2.5 rounded-2xl border-2 transition-all flex items-center gap-3 shadow-sm active:scale-95 ${
              selectedClassId === c.id ? 'bg-pink-500 border-pink-600 text-white shadow-pink-200 shadow-lg' : 'bg-white border-pink-100 text-pink-400 hover:border-pink-300'
            }`}
          >
            <span className="font-bold anime-font text-lg">{c.name}</span>
            <span className="text-xs opacity-80 bg-white/20 px-2 py-0.5 rounded-full">{c.students.length}人</span>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                if (confirm(`確定要刪除「${c.name}」嗎？`)) {
                  sounds.click();
                  const updated = allClasses.filter(item => item.id !== c.id);
                  onClassesUpdate(updated);
                  if (selectedClassId === c.id) onSelectClass(updated.length > 0 ? updated[0].id : 'new');
                }
              }}
              className="ml-1 w-6 h-6 flex items-center justify-center bg-red-400 text-white rounded-full text-[10px] opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
            >
              ✕
            </button>
          </motion.div>
        ))}
        <button 
          onClick={() => { sounds.click(); onSelectClass('new'); }}
          className={`px-5 py-2.5 rounded-2xl border-2 border-dashed border-pink-300 text-pink-400 hover:bg-pink-100 hover:border-pink-400 transition-all font-bold anime-font flex items-center gap-2 ${selectedClassId === 'new' ? 'bg-pink-50 border-pink-400' : ''}`}
        >
          <span>✨</span> 新增班級
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left Column: List Editor */}
        <div className="lg:col-span-2 space-y-6">
          <h4 className="text-2xl font-bold text-pink-600 anime-font flex items-center gap-3">
            {selectedClassId === 'new' ? '🌟 建立班級名單' : '✏️ 編輯班級資料'}
          </h4>
          
          <div className="bg-pink-50/50 p-6 rounded-3xl border-2 border-pink-100/50 shadow-inner">
            <div className="mb-4">
              <label className="block text-pink-500 font-bold mb-2 anime-font ml-2">班級名稱 (例如：1年A班)</label>
              <input 
                type="text" 
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="請輸入班級名稱..."
                className="w-full p-4 rounded-2xl border-2 border-white focus:border-pink-400 outline-none transition-all shadow-sm bg-white/80 text-pink-700 font-bold"
              />
            </div>

            <div className="mb-6">
              <label className="block text-pink-500 font-bold mb-2 anime-font ml-2">學生姓名列表 (每行一個姓名)</label>
              <textarea 
                rows={8}
                value={namesText}
                onChange={(e) => setNamesText(e.target.value)}
                placeholder="王小明&#10;李大華&#10;張三..."
                className="w-full p-4 rounded-2xl border-2 border-white focus:border-pink-400 outline-none transition-all shadow-sm bg-white/80 custom-scrollbar text-pink-700 font-medium"
              />
            </div>

            <div className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[150px]">
                 <input 
                  type="file" 
                  id="csv-upload"
                  accept=".csv,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <label 
                  htmlFor="csv-upload"
                  className="w-full inline-block text-center cursor-pointer bg-blue-100/50 text-blue-500 font-bold py-4 rounded-2xl border-2 border-blue-100 hover:bg-blue-100 transition-colors anime-font"
                >
                  📂 匯入名單
                </label>
              </div>
              <button 
                onClick={handleSaveClass}
                className="flex-[2] min-w-[200px] bg-pink-500 hover:bg-pink-600 text-white font-bold py-4 rounded-2xl shadow-[0_6px_0_rgba(219,39,119,0.3)] transition-all active:translate-y-1 active:shadow-none anime-font text-xl"
              >
                🍭 儲存班級設定
              </button>
            </div>
          </div>

          {/* Theme Sticker Customization Section */}
          <div className="bg-white p-6 rounded-3xl border-4 border-pink-50 shadow-sm">
            <h4 className="text-xl font-bold text-pink-600 anime-font mb-4 flex items-center gap-2">
              🎨 主題背景貼紙設定
            </h4>
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="w-32 h-32 rounded-full border-4 border-pink-100 bg-pink-50 overflow-hidden flex-shrink-0 animate-float">
                <img src={stickerImage} alt="Preview" className="w-full h-full object-contain" />
              </div>
              <div className="space-y-3 flex-1">
                <p className="text-sm text-pink-400 font-medium leading-relaxed">
                  您可以上傳喜歡的動漫角色立繪（建議去背 PNG），這張貼紙將會懸浮在網頁右下角陪伴您！
                </p>
                <div className="flex gap-3">
                  <input 
                    type="file" 
                    ref={stickerInputRef}
                    accept="image/*"
                    onChange={handleStickerUpload}
                    className="hidden"
                  />
                  <button 
                    onClick={() => stickerInputRef.current?.click()}
                    className="bg-pink-100 text-pink-600 px-6 py-2 rounded-xl font-bold hover:bg-pink-200 transition-colors text-sm"
                  >
                    📸 上傳新貼紙
                  </button>
                  <button 
                    onClick={resetSticker}
                    className="text-pink-300 px-6 py-2 rounded-xl font-bold hover:text-pink-500 transition-colors text-sm border border-pink-50"
                  >
                    重置為未來 👓
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Avatar Preview */}
        <div className="bg-white p-6 rounded-[2.5rem] border-4 border-pink-100 flex flex-col h-[750px] shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
            <span className="text-9xl">🌸</span>
          </div>
          
          <h3 className="text-xl font-bold text-pink-500 anime-font mb-4 flex items-center justify-between px-2">
            <span className="flex items-center gap-2">🖼️ 即時預覽 ({previewStudents.length})</span>
            <span className="text-xs text-pink-300 font-normal">點擊頭像可更換 (僅限已儲存後)</span>
          </h3>
          
          <div className="flex-1 grid grid-cols-3 sm:grid-cols-4 content-start gap-4 overflow-y-auto pr-2 custom-scrollbar">
            <AnimatePresence>
              {previewStudents.map((student, index) => (
                <motion.div 
                  layout
                  key={student.id} 
                  initial={{ opacity: 0, scale: 0.5, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
                  transition={{ 
                    type: "spring", 
                    stiffness: 300, 
                    damping: 20, 
                    delay: Math.min(index * 0.03, 1)
                  }}
                  className={`text-center group ${!student.id.startsWith('preview-') ? 'cursor-pointer' : 'opacity-70 cursor-not-allowed'}`}
                  onClick={() => {
                    if (!student.id.startsWith('preview-')) {
                      setEditingStudent(student);
                    }
                  }}
                >
                  <div className="relative inline-block">
                    <motion.div 
                      whileHover={{ scale: 1.1 }}
                      className="absolute inset-0 bg-pink-100 rounded-full scale-0 group-hover:scale-110 transition-transform duration-300 -z-1" 
                    />
                    <img 
                      src={student.avatar} 
                      alt={student.name} 
                      className="w-16 h-16 mx-auto rounded-full bg-white border-2 border-pink-200 group-hover:-rotate-6 transition-transform shadow-sm"
                    />
                    {!student.id.startsWith('preview-') && (
                      <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-1 border border-pink-100 shadow-sm scale-0 group-hover:scale-100 transition-transform">
                        ✏️
                      </div>
                    )}
                  </div>
                  <p className="text-xs mt-2 text-pink-700 font-bold truncate group-hover:text-pink-500">{student.name || '姓名中...'}</p>
                </motion.div>
              ))}
            </AnimatePresence>
            {previewStudents.length === 0 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="col-span-full flex flex-col items-center justify-center h-full text-pink-100 py-20"
              >
                <span className="text-6xl mb-4">🏮</span>
                <p className="anime-font text-lg text-center">在此輸入姓名或貼上名單<br/>系統會為每位學生分配專屬頭像</p>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      <AvatarPickerModal 
        isOpen={!!editingStudent}
        onClose={() => setEditingStudent(null)}
        onSelect={updateStudentAvatar}
        currentAvatar={editingStudent?.avatar || ''}
      />
    </div>
  );
};

export default ClassSetup;
