"use client";

import { useState } from "react";
import GlowingHeartCanvas from "../components/GlowingHeartCanvas";
import FallingEmblemsCanvas from "../components/FallingEmblemsCanvas";

export default function Home() {
  const [isRevealed, setIsRevealed] = useState(false);

  return (
    <main className="relative w-full h-screen overflow-hidden bg-black flex flex-col items-center justify-center">
      {!isRevealed ? (
        <button 
          onClick={() => setIsRevealed(true)}
          className="z-30 px-8 py-4 bg-[#ff0a32] text-white text-xl font-bold rounded-full shadow-[0_0_20px_rgba(255,10,50,0.6)] hover:bg-[#ff1a42] hover:scale-110 active:scale-95 transition-all duration-300 animate-pulse border-2 border-[#ffb6c1]/30 cursor-pointer"
        >
          Nhấn vào đây
        </button>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center">
          <FallingEmblemsCanvas />
          <GlowingHeartCanvas />
          <div className="absolute bottom-10 z-20 text-[#ff69b4]/50 text-sm tracking-widest font-light animate-pulse select-none">
            ♡
          </div>
        </div>
      )}
    </main>
  );
}
