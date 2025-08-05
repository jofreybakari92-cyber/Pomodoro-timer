import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { CircularTimer } from './CircularTimer';
import { 
  PlayIcon, 
  PauseIcon, 
  StopCircleIcon, 
  TimerIcon,
  Volume2Icon,
  VolumeXIcon,
  CircleIcon,
  SquareIcon 
} from 'lucide-react';

export type TimerMode = 'focus' | 'shortBreak' | 'longBreak';

interface TimerPreset {
  mode: TimerMode;
  duration: number; // in seconds
  label: string;
}

interface PomodoroTimerProps {
  onSessionComplete?: (mode: TimerMode, duration: number) => void;
  onModeChange?: (mode: TimerMode) => void;
  isSessionActive?: boolean;
}

const TIMER_PRESETS: TimerPreset[] = [
  { mode: 'focus', duration: 25 * 60, label: 'Focus Time' },
  { mode: 'shortBreak', duration: 5 * 60, label: 'Short Break' },
  { mode: 'longBreak', duration: 15 * 60, label: 'Long Break' },
];

export const PomodoroTimer: React.FC<PomodoroTimerProps> = ({
  onSessionComplete,
  onModeChange,
  isSessionActive,
}) => {
  const [currentMode, setCurrentMode] = useState<TimerMode>('focus');
  const [timeLeft, setTimeLeft] = useState(TIMER_PRESETS[0].duration);
  const [isRunning, setIsRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [initialTime, setInitialTime] = useState(TIMER_PRESETS[0].duration);
  const [timerView, setTimerView] = useState<'circular' | 'digital'>('circular');
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize audio for notifications
  useEffect(() => {
    // Create a simple beep sound using Web Audio API
    const createBeepSound = () => {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    };

    audioRef.current = { play: createBeepSound } as any;
  }, []);

  // Timer countdown effect
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeLeft]);

  const handleTimerComplete = () => {
    setIsRunning(false);
    
    if (soundEnabled && audioRef.current) {
      audioRef.current.play();
    }

    onSessionComplete?.(currentMode, initialTime);
    
    if (currentMode === 'focus') {
      setCompletedSessions((prev) => prev + 1);
      // Auto-switch to break after focus session
      const nextMode = completedSessions > 0 && (completedSessions + 1) % 4 === 0 
        ? 'longBreak' 
        : 'shortBreak';
      switchMode(nextMode);
    } else {
      // Auto-switch to focus after break
      switchMode('focus');
    }
  };

  const switchMode = (mode: TimerMode) => {
    const preset = TIMER_PRESETS.find(p => p.mode === mode) || TIMER_PRESETS[0];
    setCurrentMode(mode);
    setTimeLeft(preset.duration);
    setInitialTime(preset.duration);
    setIsRunning(false);
    onModeChange?.(mode);
  };

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    const preset = TIMER_PRESETS.find(p => p.mode === currentMode) || TIMER_PRESETS[0];
    setTimeLeft(preset.duration);
    setInitialTime(preset.duration);
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgress = (): number => {
    return ((initialTime - timeLeft) / initialTime) * 100;
  };

  const getCurrentPreset = () => {
    return TIMER_PRESETS.find(p => p.mode === currentMode) || TIMER_PRESETS[0];
  };

  const getThemeColors = () => {
    switch (currentMode) {
      case 'focus':
        return {
          primary: 'from-blue-900 via-blue-700 to-blue-900',
          secondary: 'bg-blue-500/20',
          accent: 'text-blue-400',
          border: 'border-blue-500/30',
          glow: 'shadow-blue-500/20'
        };
      case 'shortBreak':
        return {
          primary: 'from-green-900 via-green-700 to-green-900',
          secondary: 'bg-green-500/20',
          accent: 'text-green-400',
          border: 'border-green-500/30',
          glow: 'shadow-green-500/20'
        };
      case 'longBreak':
        return {
          primary: 'from-purple-900 via-purple-700 to-purple-900',
          secondary: 'bg-purple-500/20',
          accent: 'text-purple-400',
          border: 'border-purple-500/30',
          glow: 'shadow-purple-500/20'
        };
      default:
        return {
          primary: 'from-slate-900 via-slate-700 to-slate-900',
          secondary: 'bg-slate-500/20',
          accent: 'text-slate-400',
          border: 'border-slate-500/30',
          glow: 'shadow-slate-500/20'
        };
    }
  };

  const themeColors = getThemeColors();

  // Sync session state with parent
  useEffect(() => {
    // Notify parent about session state changes
    if (onModeChange) {
      onModeChange(currentMode);
    }
  }, [isRunning, currentMode, onModeChange]);

  return (
    <div className={`w-full max-w-md mx-auto space-y-6 transition-all duration-1000 ${isRunning ? `bg-gradient-to-br ${themeColors.primary} p-6 rounded-2xl ${themeColors.glow} shadow-2xl` : ''}`}>
      {/* Timer Mode Selection */}
      <div className="flex gap-2">
        {TIMER_PRESETS.map((preset) => (
          <Button
            key={preset.mode}
            variant={currentMode === preset.mode ? "default" : "outline"}
            size="sm"
            onClick={() => switchMode(preset.mode)}
            disabled={isRunning}
            className={`flex-1 text-xs animate-button-hover transition-all duration-300 ${
              currentMode === preset.mode 
                ? `${themeColors.secondary} ${themeColors.accent} ${themeColors.border} shadow-lg` 
                : 'hover:bg-slate-600/50'
            }`}
          >
            {preset.label}
          </Button>
        ))}
      </div>

      {/* Timer View Toggle */}
      <div className="flex justify-center mb-4">
        <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-1 flex">
          <Button
            size="sm"
            variant={timerView === 'circular' ? "default" : "ghost"}
            onClick={() => setTimerView('circular')}
            className="animate-button-hover animate-button-press"
          >
            <CircleIcon className="w-4 h-4 mr-2" />
            Circular
          </Button>
          <Button
            size="sm"
            variant={timerView === 'digital' ? "default" : "ghost"}
            onClick={() => setTimerView('digital')}
            className="animate-button-hover animate-button-press"
          >
            <SquareIcon className="w-4 h-4 mr-2" />
            Digital
          </Button>
        </div>
      </div>

      {/* Main Timer Display */}
      <Card className={`relative overflow-hidden glass animate-bounceIn transition-all duration-500 ${isRunning ? `${themeColors.secondary} ${themeColors.border}` : ''}`}>
        <CardContent className="p-8 text-center">
          {timerView === 'circular' ? (
            <div className="flex justify-center">
              <CircularTimer
                timeLeft={timeLeft}
                initialTime={initialTime}
                mode={currentMode}
                size={280}
              />
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <TimerIcon className="w-4 h-4" />
                <span>{getCurrentPreset().label}</span>
              </div>
              
              <div className={`text-8xl font-bold font-mono text-glow animate-pulse transition-colors duration-500 ${isRunning ? themeColors.accent : 'text-white'}`}>
                {formatTime(timeLeft)}
              </div>
              
              <Progress 
                value={getProgress()} 
                className="w-full h-3 progress-glow animate-shimmer" 
              />
              
              <div className="text-sm text-muted-foreground">
                Sessions completed: {completedSessions}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Control Buttons */}
      <div className="flex justify-center gap-4">
        <Button
          size="lg"
          variant={isRunning ? "secondary" : "default"}
          onClick={toggleTimer}
          className={`w-16 h-16 rounded-full p-0 animate-button-hover animate-button-press animate-bounceIn shadow-lg transition-all duration-300 ${
            isRunning ? `${themeColors.secondary} ${themeColors.accent} ${themeColors.glow}` : ''
          }`}
        >
          {isRunning ? (
            <PauseIcon className="w-8 h-8" />
          ) : (
            <PlayIcon className="w-8 h-8" />
          )}
        </Button>
        
        <Button
          size="lg"
          variant="outline"
          onClick={resetTimer}
          className="w-16 h-16 rounded-full p-0 animate-button-hover animate-button-press glass"
        >
          <StopCircleIcon className="w-8 h-8" />
        </Button>
        
        <Button
          size="lg"
          variant="outline"
          onClick={() => setSoundEnabled(!soundEnabled)}
          className="w-16 h-16 rounded-full p-0 animate-button-hover animate-button-press glass"
        >
          {soundEnabled ? (
            <Volume2Icon className="w-8 h-8 text-green-400" />
          ) : (
            <VolumeXIcon className="w-8 h-8 text-red-400" />
          )}
        </Button>
      </div>

      {/* Status Display */}
      <div className="text-center space-y-2">
        <div className="text-sm text-muted-foreground">
          {isRunning ? (
            <span className="text-green-600 font-medium">Timer Running</span>
          ) : timeLeft === 0 ? (
            <span className="text-blue-600 font-medium">Session Complete!</span>
          ) : (
            <span>Ready to Start</span>
          )}
        </div>
        
        {currentMode === 'focus' && (
          <div className="text-xs text-muted-foreground">
            Next break in {Math.floor((4 - (completedSessions % 4)) - (currentMode === 'focus' && isRunning ? 0 : 1))} sessions
          </div>
        )}
      </div>
    </div>
  );
};