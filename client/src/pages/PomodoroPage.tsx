import React, { useState } from 'react';
import { PomodoroTimer, TimerMode } from '@/components/PomodoroTimer';
import { SessionHistory, SessionRecord } from '@/components/SessionHistory';
import { CalendarView } from '@/components/CalendarView';
import { PDFExport } from '@/components/PDFExport';
import { AnimatedBackground } from '@/components/AnimatedBackground';
import { SessionNotes, SessionNote } from '@/components/SessionNotes';
import { BackgroundMusic } from '@/components/BackgroundMusic';
import { RewardSystem, UserReward, UserStats } from '@/components/RewardSystem';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  HomeIcon, 
  HistoryIcon, 
  TrendingUpIcon,
  CalendarIcon,
  FileTextIcon,
  NotebookPenIcon,
  TrophyIcon
} from 'lucide-react';

export const PomodoroPage = (): JSX.Element => {
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [notes, setNotes] = useState<SessionNote[]>([]);
  const [rewards, setRewards] = useState<UserReward[]>([]);
  const [currentView, setCurrentView] = useState<'timer' | 'history' | 'stats' | 'calendar' | 'export' | 'notes' | 'profile'>('timer');
  const [currentMode, setCurrentMode] = useState<TimerMode>('focus');
  const [isSessionActive, setIsSessionActive] = useState(false);

  const handleSessionComplete = (mode: TimerMode, duration: number) => {
    const newSession: SessionRecord = {
      id: crypto.randomUUID(),
      mode,
      duration,
      completedAt: new Date(),
    };
    
    setSessions(prev => [...prev, newSession]);
    setIsSessionActive(false);
  };

  const handleModeChange = (mode: TimerMode) => {
    setCurrentMode(mode);
    console.log('Timer mode changed to:', mode);
  };

  const handleSessionStateChange = (isActive: boolean) => {
    setIsSessionActive(isActive);
  };

  const handleNoteSaved = (note: SessionNote) => {
    setNotes(prev => [...prev, note]);
  };

  const handleNewReward = (reward: UserReward) => {
    setRewards(prev => [...prev, reward]);
  };

  // Navigation items
  const navItems = [
    {
      label: "Timer",
      icon: <HomeIcon className="w-5 h-5" />,
      active: currentView === 'timer',
      view: 'timer' as const,
    },
    {
      label: "History",
      icon: <HistoryIcon className="w-5 h-5" />,
      active: currentView === 'history',
      view: 'history' as const,
    },
    {
      label: "Calendar",
      icon: <CalendarIcon className="w-5 h-5" />,
      active: currentView === 'calendar',
      view: 'calendar' as const,
    },
    {
      label: "Stats",
      icon: <TrendingUpIcon className="w-5 h-5" />,
      active: currentView === 'stats',
      view: 'stats' as const,
    },
    {
      label: "Export",
      icon: <FileTextIcon className="w-5 h-5" />,
      active: currentView === 'export',
      view: 'export' as const,
    },
    {
      label: "Notes",
      icon: <NotebookPenIcon className="w-5 h-5" />,
      active: currentView === 'notes',
      view: 'notes' as const,
    },
    {
      label: "Profile",
      icon: <TrophyIcon className="w-5 h-5" />,
      active: currentView === 'profile',
      view: 'profile' as const,
    },
  ];

  const getStats = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todaySessions = sessions.filter(session => {
      const sessionDate = new Date(session.completedAt);
      sessionDate.setHours(0, 0, 0, 0);
      return sessionDate.getTime() === today.getTime();
    });

    const focusSessions = todaySessions.filter(s => s.mode === 'focus');
    const breakSessions = todaySessions.filter(s => s.mode !== 'focus');
    const totalFocusTime = focusSessions.reduce((acc, s) => acc + s.duration, 0);
    const totalBreakTime = breakSessions.reduce((acc, s) => acc + s.duration, 0);

    return {
      focusSessions: focusSessions.length,
      breakSessions: breakSessions.length,
      totalFocusTime: Math.floor(totalFocusTime / 60), // in minutes
      totalBreakTime: Math.floor(totalBreakTime / 60), // in minutes
      totalSessions: todaySessions.length,
      efficiency: todaySessions.length > 0 ? Math.round((focusSessions.length / todaySessions.length) * 100) : 0
    };
  };

  const stats = getStats();

  // Calculate user stats for reward system
  const userStats: UserStats = {
    totalSessions: sessions.length,
    focusSessions: sessions.filter(s => s.mode === 'focus').length,
    currentStreak: 7, // This would be calculated based on daily session data
    longestStreak: 14, // This would be stored and updated
    totalFocusTime: Math.floor(sessions.filter(s => s.mode === 'focus').reduce((acc, s) => acc + s.duration, 0) / 60),
    level: Math.floor(sessions.filter(s => s.mode === 'focus').length / 5) + 1,
    experience: sessions.filter(s => s.mode === 'focus').length * 25,
    nextLevelExp: (Math.floor(sessions.filter(s => s.mode === 'focus').length / 5) + 1) * 5 * 25
  };

  // Get theme colors based on current mode
  const getBackgroundTheme = () => {
    switch (currentMode) {
      case 'focus':
        return 'from-blue-900 via-slate-900 to-blue-900';
      case 'shortBreak':
        return 'from-green-900 via-slate-900 to-green-900';
      case 'longBreak':
        return 'from-purple-900 via-slate-900 to-purple-900';
      default:
        return 'from-slate-900 via-purple-900 to-slate-900';
    }
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br ${getBackgroundTheme()} relative transition-all duration-1000`}>
      <AnimatedBackground />
      <div className="container mx-auto px-4 py-8 relative z-10">
        {/* Header */}
        <div className="text-center mb-8 animate-bounceIn">
          <h1 className="text-5xl font-bold text-white mb-2 text-glow">Pomodoro Timer</h1>
          <p className="text-slate-300 text-lg">Stay focused and productive with the Pomodoro Technique</p>
        </div>

        {/* Navigation */}
        <div className="flex justify-center mb-8">
          <div className="bg-slate-800/50 backdrop-blur-lg rounded-2xl p-2 flex gap-2">
            {navItems.map((item, index) => (
              <Button
                key={index}
                variant={item.active ? "default" : "ghost"}
                onClick={() => setCurrentView(item.view)}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl transition-all animate-button-hover animate-button-press ${
                  item.active 
                    ? "bg-purple-600 hover:bg-purple-700 text-white shadow-lg animate-pulse-ring" 
                    : "text-slate-300 hover:text-white hover:bg-slate-600/50 glass"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto">
          {currentView === 'timer' && (
            <div className="grid lg:grid-cols-4 gap-6">
              {/* Timer Section */}
              <div className="lg:col-span-2">
                <div className="animate-slideIn space-y-6">
                  <PomodoroTimer
                    onSessionComplete={handleSessionComplete}
                    onModeChange={handleModeChange}
                    isSessionActive={isSessionActive}
                  />
                  
                  {/* Session Notes */}
                  <SessionNotes
                    isSessionActive={isSessionActive}
                    currentSessionType={currentMode}
                    onNoteSaved={handleNoteSaved}
                    notes={notes}
                    className="bg-slate-800/50 backdrop-blur-lg border-slate-700"
                  />
                </div>
              </div>
              
              {/* Sidebar */}
              <div className="lg:col-span-2 space-y-6">
                <Card className="bg-slate-800/50 backdrop-blur-lg border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <CalendarIcon className="w-5 h-5" />
                      Today's Progress
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-3 bg-blue-500/20 rounded-lg border border-blue-500/30">
                        <div className="text-2xl font-bold text-blue-400">{stats.focusSessions}</div>
                        <div className="text-xs text-blue-300">Focus Sessions</div>
                      </div>
                      <div className="text-center p-3 bg-green-500/20 rounded-lg border border-green-500/30">
                        <div className="text-2xl font-bold text-green-400">{stats.breakSessions}</div>
                        <div className="text-xs text-green-300">Break Sessions</div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-300">Focus Time</span>
                        <span className="text-white font-medium">{stats.totalFocusTime}m</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-300">Break Time</span>
                        <span className="text-white font-medium">{stats.totalBreakTime}m</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-300">Efficiency</span>
                        <span className="text-white font-medium">{stats.efficiency}%</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Background Music */}
                <BackgroundMusic
                  sessionType={currentMode}
                  isSessionActive={isSessionActive}
                  className="bg-slate-800/50 backdrop-blur-lg border-slate-700"
                />

                {/* Audio Help */}
                <Card className="bg-slate-800/50 backdrop-blur-lg border-slate-700">
                  <CardContent className="p-4">
                    <div className="text-sm text-slate-300">
                      <div className="font-medium mb-2">🎵 Music Tips:</div>
                      <ul className="text-xs text-slate-400 space-y-1">
                        <li>• Music plays automatically during break sessions</li>
                        <li>• Click the play button if you don't hear audio</li>
                        <li>• Adjust volume using the slider</li>
                        <li>• Browser may require interaction before playing audio</li>
                      </ul>
                    </div>
                  </CardContent>
                </Card>

                {/* Recent Sessions */}
                <SessionHistory 
                  sessions={sessions} 
                  className="bg-slate-800/50 backdrop-blur-lg border-slate-700" 
                />
              </div>
            </div>
          )}

          {currentView === 'notes' && (
            <div className="max-w-4xl mx-auto animate-slideIn">
              <SessionNotes
                isSessionActive={isSessionActive}
                currentSessionType={currentMode}
                onNoteSaved={handleNoteSaved}
                notes={notes}
                className="bg-slate-800/50 backdrop-blur-lg border-slate-700"
              />
            </div>
          )}

          {currentView === 'profile' && (
            <div className="max-w-4xl mx-auto animate-slideIn">
              <RewardSystem
                stats={userStats}
                rewards={rewards}
                onNewReward={handleNewReward}
                className="bg-slate-800/50 backdrop-blur-lg border-slate-700"
              />
            </div>
          )}

          {currentView === 'history' && (
            <div className="max-w-4xl mx-auto animate-slideIn">
              <SessionHistory 
                sessions={sessions} 
                className="bg-slate-800/50 backdrop-blur-lg border-slate-700" 
              />
            </div>
          )}

          {currentView === 'calendar' && (
            <div className="animate-slideIn">
              <CalendarView sessions={sessions} />
            </div>
          )}

          {currentView === 'export' && (
            <div className="max-w-2xl mx-auto animate-slideIn">
              <PDFExport sessions={sessions} />
            </div>
          )}

          {currentView === 'stats' && (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 animate-slideIn">
              <Card className="bg-slate-800/50 backdrop-blur-lg border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white text-lg">Total Sessions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-purple-400">{sessions.length}</div>
                  <p className="text-slate-400 text-sm">All time</p>
                </CardContent>
              </Card>

              <Card className="bg-slate-800/50 backdrop-blur-lg border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white text-lg">Focus Sessions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-blue-400">
                    {sessions.filter(s => s.mode === 'focus').length}
                  </div>
                  <p className="text-slate-400 text-sm">Total completed</p>
                </CardContent>
              </Card>

              <Card className="bg-slate-800/50 backdrop-blur-lg border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white text-lg">Total Focus Time</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-400">
                    {Math.floor(sessions.filter(s => s.mode === 'focus').reduce((acc, s) => acc + s.duration, 0) / 3600)}h
                  </div>
                  <p className="text-slate-400 text-sm">Hours focused</p>
                </CardContent>
              </Card>

              <Card className="bg-slate-800/50 backdrop-blur-lg border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white text-lg">Today's Focus</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-orange-400">{stats.totalFocusTime}m</div>
                  <p className="text-slate-400 text-sm">Minutes today</p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};