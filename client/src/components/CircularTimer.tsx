import React from 'react';

interface CircularTimerProps {
  timeLeft: number;
  initialTime: number;
  mode: 'focus' | 'shortBreak' | 'longBreak';
  size?: number;
}

export const CircularTimer: React.FC<CircularTimerProps> = ({
  timeLeft,
  initialTime,
  mode,
  size = 300,
}) => {
  const progress = ((initialTime - timeLeft) / initialTime) * 100;
  const circumference = 2 * Math.PI * (size / 2 - 20);
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const getModeColor = () => {
    switch (mode) {
      case 'focus':
        return { primary: '#3B82F6', secondary: '#1E40AF', glow: '#60A5FA' };
      case 'shortBreak':
        return { primary: '#10B981', secondary: '#047857', glow: '#34D399' };
      case 'longBreak':
        return { primary: '#8B5CF6', secondary: '#5B21B6', glow: '#A78BFA' };
      default:
        return { primary: '#6B7280', secondary: '#374151', glow: '#9CA3AF' };
    }
  };

  const colors = getModeColor();
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative flex items-center justify-center">
      {/* Glow effect */}
      <div 
        className="absolute rounded-full animate-pulse"
        style={{
          width: size + 40,
          height: size + 40,
          background: `radial-gradient(circle, ${colors.glow}20 0%, transparent 70%)`,
        }}
      />
      
      {/* SVG Circle */}
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={size / 2 - 20}
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="8"
          fill="none"
        />
        
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={size / 2 - 20}
          stroke={colors.primary}
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-1000 ease-in-out"
          style={{
            filter: `drop-shadow(0 0 10px ${colors.glow})`,
          }}
        />
        
        {/* Inner glow circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={size / 2 - 40}
          stroke={colors.glow}
          strokeWidth="2"
          fill="none"
          opacity="0.5"
          className="animate-pulse"
        />
      </svg>
      
      {/* Time display */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <div 
            className="font-mono font-bold text-white"
            style={{ fontSize: size * 0.15 }}
          >
            {formatTime(timeLeft)}
          </div>
          <div 
            className="text-white/60 mt-2 capitalize"
            style={{ fontSize: size * 0.06 }}
          >
            {mode === 'shortBreak' ? 'Short Break' : mode === 'longBreak' ? 'Long Break' : 'Focus'}
          </div>
        </div>
      </div>
      
      {/* Pulse ring animation when active */}
      {timeLeft > 0 && timeLeft < initialTime && (
        <div 
          className="absolute rounded-full border-2 animate-ping"
          style={{
            width: size + 20,
            height: size + 20,
            borderColor: colors.glow,
            opacity: 0.3,
          }}
        />
      )}
    </div>
  );
};