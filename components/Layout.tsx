
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  title: string;
  stickerImage?: string;
}

const Layout: React.FC<LayoutProps> = ({ children, title, stickerImage }) => {
  return (
    <div className="min-h-screen p-4 md:p-8 relative overflow-hidden bg-[#faf9f6] selection:bg-pink-100">
      {/* Ghibli-inspired Soft Background Elements */}
      <div className="fixed inset-0 pointer-events-none opacity-30">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="dotPattern" width="60" height="60" patternUnits="userSpaceOnUse">
              <circle cx="30" cy="30" r="1.5" fill="#f48fb1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dotPattern)" />
        </svg>
      </div>

      {/* Kuriyama Mirai Decorative Elements */}
      <div className="fixed top-24 left-4 p-4 opacity-30 pointer-events-none hidden xl:block animate-float">
        <div className="text-8xl">👓</div>
        <p className="text-pink-400 font-bold anime-font text-center mt-2">不愉快です</p>
      </div>
      
      {/* 使用者上傳的動漫貼紙 */}
      <div className="fixed bottom-24 right-4 p-4 opacity-30 pointer-events-none hidden xl:block animate-float" style={{ animationDelay: '2.5s' }}>
        <div className="w-48 h-48 rounded-full border-4 border-pink-200 bg-white p-2 shadow-xl flex items-center justify-center overflow-hidden">
          <img 
            src={stickerImage || "https://api.dicebear.com/7.x/adventurer/svg?seed=Kuriyama&backgroundColor=ffd5dc"} 
            className="w-full h-full object-contain" 
            alt="Theme Sticker" 
          />
        </div>
      </div>
      
      {/* Top Nature Banner */}
      <div className="fixed top-0 left-0 w-full h-2 bg-gradient-to-r from-pink-400 via-rose-300 to-pink-200 z-50"></div>

      {/* Soft Morning Light Ray */}
      <div className="fixed top-0 right-0 w-[800px] h-[800px] bg-gradient-to-br from-pink-100/20 to-transparent rounded-full blur-[100px] pointer-events-none -translate-y-1/2 translate-x-1/2" />

      <div className="max-w-6xl mx-auto relative z-10">
        <header className="mb-10 text-center">
          <div className="inline-block relative">
            <h1 className="text-5xl md:text-7xl font-bold anime-font text-pink-700/80 mb-2 drop-shadow-[0_4px_0_rgba(244,143,177,0.4)]">
              {title}
            </h1>
            {/* Soft Floating Elements */}
            <div className="absolute -top-10 -right-16 animate-pulse text-4xl">👓</div>
            <div className="absolute -bottom-4 -left-16 animate-bounce delay-300 text-3xl">🌸</div>
            <div className="absolute top-1/2 -right-28 text-pink-300/60 text-5xl hidden md:block">✨</div>
          </div>
          <div className="flex justify-center mt-6 items-center gap-4">
            <div className="h-1 w-40 bg-gradient-to-r from-transparent via-pink-200 to-transparent rounded-full"></div>
            <div className="w-4 h-4 bg-pink-300 rounded-full border-2 border-white shadow-sm"></div>
            <div className="h-1 w-40 bg-gradient-to-r from-transparent via-pink-200 to-transparent rounded-full"></div>
          </div>
        </header>

        <main className="bg-white/90 backdrop-blur-2xl p-6 md:p-10 rounded-[3.5rem] border-[10px] border-[#fce4ec] shadow-[25px_25px_0px_rgba(244,143,177,0.1)] relative">
          {/* Natural Frame Decorations */}
          <div className="absolute -top-6 -left-6 w-20 h-20 bg-no-repeat bg-contain opacity-40 pointer-events-none rotate-[-15deg]">🌸</div>
          <div className="absolute -bottom-6 -right-6 w-20 h-20 bg-no-repeat bg-contain opacity-40 pointer-events-none">🍁</div>
          
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
