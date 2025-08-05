import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  NotebookPenIcon, 
  SaveIcon, 
  EyeIcon, 
  TrashIcon,
  ClockIcon,
  FocusIcon
} from 'lucide-react';

export interface SessionNote {
  id: string;
  sessionId: string;
  content: string;
  createdAt: Date;
  sessionType: 'focus' | 'shortBreak' | 'longBreak';
  duration: number;
}

interface SessionNotesProps {
  isSessionActive: boolean;
  currentSessionType: 'focus' | 'shortBreak' | 'longBreak';
  onNoteSaved?: (note: SessionNote) => void;
  notes: SessionNote[];
  className?: string;
}

export const SessionNotes: React.FC<SessionNotesProps> = ({
  isSessionActive,
  currentSessionType,
  onNoteSaved,
  notes,
  className = ""
}) => {
  const [currentNote, setCurrentNote] = useState('');
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [viewMode, setViewMode] = useState<'write' | 'review'>('write');

  // Auto-show note input during focus sessions
  useEffect(() => {
    if (isSessionActive && currentSessionType === 'focus') {
      setShowNoteInput(true);
      setViewMode('write');
    } else {
      setShowNoteInput(false);
    }
  }, [isSessionActive, currentSessionType]);

  const handleSaveNote = () => {
    if (currentNote.trim() && onNoteSaved) {
      const note: SessionNote = {
        id: crypto.randomUUID(),
        sessionId: crypto.randomUUID(), // In a real app, this would be the actual session ID
        content: currentNote.trim(),
        createdAt: new Date(),
        sessionType: currentSessionType,
        duration: currentSessionType === 'focus' ? 25 : currentSessionType === 'shortBreak' ? 5 : 15
      };
      
      onNoteSaved(note);
      setCurrentNote('');
      setShowNoteInput(false);
    }
  };

  const getTypeColor = (type: 'focus' | 'shortBreak' | 'longBreak') => {
    switch (type) {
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

  const getTypeLabel = (type: 'focus' | 'shortBreak' | 'longBreak') => {
    switch (type) {
      case 'focus':
        return 'Focus Session';
      case 'shortBreak':
        return 'Short Break';
      case 'longBreak':
        return 'Long Break';
      default:
        return 'Session';
    }
  };

  const recentNotes = notes.slice(-10).reverse(); // Show last 10 notes

  return (
    <Card className={`${className}`}>
      <CardHeader>
        <CardTitle className="text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <NotebookPenIcon className="w-5 h-5" />
            Session Notes
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={viewMode === 'write' ? "default" : "outline"}
              onClick={() => setViewMode('write')}
              className="animate-button-hover"
            >
              Write
            </Button>
            <Button
              size="sm"
              variant={viewMode === 'review' ? "default" : "outline"}
              onClick={() => setViewMode('review')}
              className="animate-button-hover"
            >
              Review
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {viewMode === 'write' && (
          <>
            {/* Current Session Note Input */}
            {showNoteInput && currentSessionType === 'focus' && (
              <div className="space-y-3 p-4 bg-blue-500/10 rounded-lg border border-blue-500/20 animate-slideIn">
                <div className="flex items-center gap-2 text-blue-400">
                  <FocusIcon className="w-4 h-4" />
                  <span className="text-sm font-medium">Focus Session Notes</span>
                </div>
                <Textarea
                  placeholder="What are you working on? Jot down key insights, progress, or ideas..."
                  value={currentNote}
                  onChange={(e) => setCurrentNote(e.target.value)}
                  className="bg-slate-700/50 border-slate-600 text-white placeholder-slate-400 resize-none"
                  rows={3}
                />
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={handleSaveNote}
                    disabled={!currentNote.trim()}
                    className="animate-button-hover"
                  >
                    <SaveIcon className="w-4 h-4 mr-1" />
                    Save Note
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setCurrentNote('')}
                    className="animate-button-hover"
                  >
                    Clear
                  </Button>
                </div>
              </div>
            )}

            {/* Note Taking Prompt */}
            {!showNoteInput && currentSessionType === 'focus' && (
              <div className="text-center py-6 text-slate-400">
                <NotebookPenIcon className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p>Start a focus session to take notes</p>
                <p className="text-sm">Notes help you track progress and insights</p>
              </div>
            )}

            {currentSessionType !== 'focus' && (
              <div className="text-center py-6 text-slate-400">
                <ClockIcon className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p>Note-taking is available during focus sessions</p>
                <p className="text-sm">Enjoy your break time!</p>
              </div>
            )}
          </>
        )}

        {viewMode === 'review' && (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {recentNotes.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <EyeIcon className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p>No session notes yet</p>
                <p className="text-sm">Complete focus sessions with notes to see them here</p>
              </div>
            ) : (
              recentNotes.map((note, index) => (
                <div
                  key={note.id}
                  className="p-4 bg-slate-700/30 rounded-lg animate-slideIn border border-slate-600/30"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Badge 
                        variant="outline"
                        className={getTypeColor(note.sessionType)}
                      >
                        {getTypeLabel(note.sessionType)}
                      </Badge>
                      <span className="text-xs text-slate-400">
                        {note.createdAt.toLocaleDateString()} at {note.createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                  <p className="text-white text-sm leading-relaxed whitespace-pre-wrap">
                    {note.content}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {/* Quick Stats */}
        <div className="pt-4 border-t border-slate-600">
          <div className="flex justify-between text-sm text-slate-400">
            <span>Total Notes: {notes.length}</span>
            <span>
              This Week: {notes.filter(note => {
                const weekStart = new Date();
                weekStart.setDate(weekStart.getDate() - weekStart.getDay());
                weekStart.setHours(0, 0, 0, 0);
                return new Date(note.createdAt) >= weekStart;
              }).length}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};