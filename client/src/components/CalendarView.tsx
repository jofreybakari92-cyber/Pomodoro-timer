import React, { useState } from 'react';
import Calendar from 'react-calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { SessionRecord } from './SessionHistory';
import { CalendarIcon, TrendingUpIcon } from 'lucide-react';
// @ts-ignore
import 'react-calendar/dist/Calendar.css';

interface CalendarViewProps {
  sessions: SessionRecord[];
}

type ValuePiece = Date | null;
type Value = ValuePiece | [ValuePiece, ValuePiece];

export const CalendarView: React.FC<CalendarViewProps> = ({ sessions }) => {
  const [selectedDate, setSelectedDate] = useState<Value>(new Date());

  const getSessionsForDate = (date: Date) => {
    return sessions.filter(session => {
      const sessionDate = new Date(session.completedAt);
      return (
        sessionDate.getDate() === date.getDate() &&
        sessionDate.getMonth() === date.getMonth() &&
        sessionDate.getFullYear() === date.getFullYear()
      );
    });
  };

  const getDateStats = (date: Date) => {
    const dateSessions = getSessionsForDate(date);
    const focusSessions = dateSessions.filter(s => s.mode === 'focus');
    const totalFocusTime = focusSessions.reduce((acc, s) => acc + s.duration, 0);
    
    return {
      totalSessions: dateSessions.length,
      focusSessions: focusSessions.length,
      focusMinutes: Math.floor(totalFocusTime / 60),
    };
  };

  const tileContent = ({ date, view }: { date: Date; view: string }) => {
    if (view === 'month') {
      const stats = getDateStats(date);
      if (stats.totalSessions > 0) {
        return (
          <div className="flex justify-center mt-1">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
          </div>
        );
      }
    }
    return null;
  };

  const tileClassName = ({ date, view }: { date: Date; view: string }) => {
    if (view === 'month') {
      const stats = getDateStats(date);
      if (stats.focusSessions >= 4) {
        return 'bg-green-500/20 hover:bg-green-500/30 text-green-400';
      } else if (stats.focusSessions >= 2) {
        return 'bg-blue-500/20 hover:bg-blue-500/30 text-blue-400';
      } else if (stats.totalSessions > 0) {
        return 'bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-400';
      }
    }
    return 'hover:bg-slate-600/50';
  };

  const selectedDateSessions = selectedDate instanceof Date 
    ? getSessionsForDate(selectedDate) 
    : [];

  const selectedDateStats = selectedDate instanceof Date 
    ? getDateStats(selectedDate) 
    : { totalSessions: 0, focusSessions: 0, focusMinutes: 0 };

  return (
    <div className="space-y-6">
      <Card className="bg-slate-800/50 backdrop-blur-lg border-slate-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <CalendarIcon className="w-5 h-5" />
            Session Calendar
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Calendar */}
            <div className="space-y-4">
              <div className="calendar-container">
                <style dangerouslySetInnerHTML={{
                  __html: `
                  .calendar-container .react-calendar {
                    background: rgba(30, 41, 59, 0.5);
                    border: 1px solid rgba(71, 85, 105, 0.5);
                    border-radius: 12px;
                    color: white;
                    font-family: inherit;
                    width: 100%;
                  }
                  .calendar-container .react-calendar__navigation {
                    background: rgba(15, 23, 42, 0.8);
                    border-radius: 12px 12px 0 0;
                  }
                  .calendar-container .react-calendar__navigation button {
                    color: white;
                    font-size: 16px;
                    font-weight: 500;
                  }
                  .calendar-container .react-calendar__navigation button:hover {
                    background: rgba(71, 85, 105, 0.5);
                  }
                  .calendar-container .react-calendar__month-view__weekdays {
                    background: rgba(15, 23, 42, 0.6);
                  }
                  .calendar-container .react-calendar__month-view__weekdays__weekday {
                    color: #94a3b8;
                    font-weight: 500;
                    padding: 8px;
                  }
                  .calendar-container .react-calendar__tile {
                    background: none;
                    border: none;
                    color: white;
                    padding: 12px 8px;
                    transition: all 0.2s ease;
                    position: relative;
                  }
                  .calendar-container .react-calendar__tile:hover {
                    background: rgba(71, 85, 105, 0.3);
                    border-radius: 8px;
                  }
                  .calendar-container .react-calendar__tile--active {
                    background: rgba(59, 130, 246, 0.3) !important;
                    border-radius: 8px;
                    color: #60a5fa;
                  }
                  .calendar-container .react-calendar__tile--now {
                    background: rgba(139, 92, 246, 0.2);
                    border-radius: 8px;
                    color: #a78bfa;
                  }
                `}} />
                <style>{`
                  @media (prefers-reduced-motion: no-preference) {
                    .calendar-container .react-calendar__tile {
                      transition: all 0.2s ease;
                    }
                  }
                `}</style>
                <Calendar
                  onChange={setSelectedDate}
                  value={selectedDate}
                  tileContent={tileContent}
                  tileClassName={tileClassName}
                  className="w-full"
                />
              </div>
              
              {/* Legend */}
              <div className="flex flex-wrap gap-2 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-slate-300">4+ Focus Sessions</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="text-slate-300">2-3 Focus Sessions</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <span className="text-slate-300">1 Focus Session</span>
                </div>
              </div>
            </div>

            {/* Selected Date Details */}
            <div className="space-y-4">
              <div className="text-center p-4 bg-slate-700/50 rounded-lg">
                <h3 className="text-lg font-semibold text-white mb-2">
                  {selectedDate instanceof Date 
                    ? selectedDate.toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })
                    : 'Select a date'
                  }
                </h3>
                <div className="flex justify-center gap-4 text-sm">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-400">
                      {selectedDateStats.focusSessions}
                    </div>
                    <div className="text-slate-400">Focus Sessions</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-400">
                      {selectedDateStats.focusMinutes}
                    </div>
                    <div className="text-slate-400">Focus Minutes</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-400">
                      {selectedDateStats.totalSessions}
                    </div>
                    <div className="text-slate-400">Total Sessions</div>
                  </div>
                </div>
              </div>

              {/* Session List for Selected Date */}
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {selectedDateSessions.length === 0 ? (
                  <div className="text-center py-8 text-slate-400">
                    <TrendingUpIcon className="w-12 h-12 mx-auto mb-2 opacity-30" />
                    <p>No sessions on this date</p>
                  </div>
                ) : (
                  selectedDateSessions.map((session, index) => (
                    <div
                      key={session.id}
                      className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg animate-slideIn"
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      <div className="flex items-center gap-3">
                        <Badge 
                          variant="outline"
                          className={
                            session.mode === 'focus' 
                              ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                              : session.mode === 'shortBreak'
                              ? 'bg-green-500/20 text-green-400 border-green-500/30'
                              : 'bg-purple-500/20 text-purple-400 border-purple-500/30'
                          }
                        >
                          {session.mode === 'focus' ? 'Focus' : 
                           session.mode === 'shortBreak' ? 'Short Break' : 'Long Break'}
                        </Badge>
                        <span className="text-sm text-slate-300">
                          {Math.floor(session.duration / 60)}m
                        </span>
                      </div>
                      <span className="text-sm text-slate-400">
                        {new Date(session.completedAt).toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};