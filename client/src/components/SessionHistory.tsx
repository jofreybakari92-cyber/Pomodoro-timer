import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TimerIcon, Coffee, Focus } from 'lucide-react';
import { TimerMode } from './PomodoroTimer';

export interface SessionRecord {
  id: string;
  mode: TimerMode;
  duration: number; // in seconds
  completedAt: Date;
  interrupted?: boolean;
}

interface SessionHistoryProps {
  sessions: SessionRecord[];
  className?: string;
}

export const SessionHistory: React.FC<SessionHistoryProps> = ({ 
  sessions, 
  className = "" 
}) => {
  const getModeIcon = (mode: TimerMode) => {
    switch (mode) {
      case 'focus':
        return <Focus className="w-4 h-4" />;
      case 'shortBreak':
      case 'longBreak':
        return <Coffee className="w-4 h-4" />;
      default:
        return <TimerIcon className="w-4 h-4" />;
    }
  };

  const getModeLabel = (mode: TimerMode) => {
    switch (mode) {
      case 'focus':
        return 'Focus';
      case 'shortBreak':
        return 'Short Break';
      case 'longBreak':
        return 'Long Break';
      default:
        return 'Unknown';
    }
  };

  const getModeColor = (mode: TimerMode) => {
    switch (mode) {
      case 'focus':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'shortBreak':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'longBreak':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    return `${mins}m`;
  };

  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getTodaySessions = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return sessions.filter(session => {
      const sessionDate = new Date(session.completedAt);
      sessionDate.setHours(0, 0, 0, 0);
      return sessionDate.getTime() === today.getTime();
    });
  };

  const getStats = () => {
    const todaySessions = getTodaySessions();
    const focusSessions = todaySessions.filter(s => s.mode === 'focus').length;
    const totalFocusTime = todaySessions
      .filter(s => s.mode === 'focus')
      .reduce((acc, s) => acc + s.duration, 0);
    
    return {
      focusSessions,
      totalFocusTime: Math.floor(totalFocusTime / 60), // in minutes
      totalSessions: todaySessions.length
    };
  };

  const stats = getStats();
  const todaySessions = getTodaySessions().slice(-8); // Show last 8 sessions

  return (
    <Card className={`${className}`}>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <TimerIcon className="w-5 h-5" />
          Today's Sessions
        </CardTitle>
        <div className="flex gap-4 text-sm text-muted-foreground">
          <span>{stats.focusSessions} focus sessions</span>
          <span>{stats.totalFocusTime} minutes focused</span>
          <span>{stats.totalSessions} total sessions</span>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {todaySessions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <TimerIcon className="w-12 h-12 mx-auto mb-2 opacity-30" />
            <p>No sessions completed yet today</p>
            <p className="text-sm">Start your first Pomodoro session!</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {todaySessions.map((session) => (
              <div
                key={session.id}
                className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    {getModeIcon(session.mode)}
                    <span className="font-medium">
                      {getModeLabel(session.mode)}
                    </span>
                  </div>
                  <Badge 
                    variant="outline" 
                    className={`text-xs ${getModeColor(session.mode)}`}
                  >
                    {formatDuration(session.duration)}
                  </Badge>
                  {session.interrupted && (
                    <Badge variant="destructive" className="text-xs">
                      Interrupted
                    </Badge>
                  )}
                </div>
                <span className="text-sm text-muted-foreground">
                  {formatTime(session.completedAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};