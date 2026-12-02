import React from "react";

export const CyberBackground = () => {
    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
            {/* 1. Dərinlik verən tənəffüs edən neon dumanlar (Ambient Glows) */}
            <div className="absolute -top-32 -left-32 w-[480px] h-[480px] bg-soc-cyan/20 rounded-full blur-[140px] animate-pulse"></div>
            <div className="absolute top-1/3 -right-32 w-[520px] h-[520px] bg-soc-emerald/15 rounded-full blur-[150px] animate-[pulse_6s_ease-in-out_infinite]"></div>
            <div className="absolute -bottom-32 left-1/4 w-[480px] h-[480px] bg-soc-cyan/15 rounded-full blur-[140px] animate-[pulse_8s_ease-in-out_infinite]"></div>

            {/* 2. Canlı Kiber Tor (Cyber Grid Mesh) */}
            <div 
                className="absolute inset-0 opacity-[0.14]"
                style={{
                    backgroundImage: `
                        linear-gradient(to right, rgba(0, 242, 254, 0.5) 1px, transparent 1px),
                        linear-gradient(to bottom, rgba(0, 242, 254, 0.5) 1px, transparent 1px)
                    `,
                    backgroundSize: '48px 48px',
                }}
            ></div>

            {/* 3. Canlı Skaner Lazer Şüası (Radar Laser Scan Line) */}
            <div className="absolute inset-x-0 h-48 bg-gradient-to-b from-transparent via-soc-cyan/[0.06] to-soc-cyan/[0.18] border-b border-soc-cyan/40 animate-[scan_7s_linear_infinite]"></div>

            {/* 4. Arxa plan kiber zərrəcikləri (Subtle glowing nodes) */}
            <div className="absolute top-1/4 left-1/5 w-1.5 h-1.5 rounded-full bg-soc-cyan/60 shadow-[0_0_8px_#00F2FE] animate-ping"></div>
            <div className="absolute top-2/3 right-1/4 w-1.5 h-1.5 rounded-full bg-soc-emerald/60 shadow-[0_0_8px_#10B981] animate-pulse"></div>

            {/* Xüsusi Scan animasiyası üçün daxili CSS */}
            <style>{`
                @keyframes scan {
                    0% {
                        transform: translateY(-100%);
                    }
                    100% {
                        transform: translateY(800%);
                    }
                }
            `}</style>
        </div>
    );
};
