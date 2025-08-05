import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SessionRecord } from './SessionHistory';
import { DownloadIcon, FileTextIcon } from 'lucide-react';
import jsPDF from 'jspdf';

interface PDFExportProps {
  sessions: SessionRecord[];
}

export const PDFExport: React.FC<PDFExportProps> = ({ sessions }) => {
  const generatePDF = (dateRange: 'today' | 'week' | 'month' | 'all') => {
    const pdf = new jsPDF();
    const now = new Date();
    
    // Filter sessions based on date range
    let filteredSessions = sessions;
    let title = 'Pomodoro Session Report';
    
    switch (dateRange) {
      case 'today':
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        filteredSessions = sessions.filter(session => {
          const sessionDate = new Date(session.completedAt);
          sessionDate.setHours(0, 0, 0, 0);
          return sessionDate.getTime() === today.getTime();
        });
        title = `Today's Pomodoro Sessions - ${today.toLocaleDateString()}`;
        break;
        
      case 'week':
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        weekStart.setHours(0, 0, 0, 0);
        filteredSessions = sessions.filter(session => 
          new Date(session.completedAt) >= weekStart
        );
        title = `Weekly Pomodoro Report - Week of ${weekStart.toLocaleDateString()}`;
        break;
        
      case 'month':
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        filteredSessions = sessions.filter(session => 
          new Date(session.completedAt) >= monthStart
        );
        title = `Monthly Pomodoro Report - ${now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`;
        break;
        
      default:
        title = 'Complete Pomodoro Session History';
    }

    // Calculate statistics
    const focusSessions = filteredSessions.filter(s => s.mode === 'focus');
    const breakSessions = filteredSessions.filter(s => s.mode !== 'focus');
    const totalFocusTime = focusSessions.reduce((acc, s) => acc + s.duration, 0);
    const totalBreakTime = breakSessions.reduce((acc, s) => acc + s.duration, 0);
    
    // PDF Styling
    const pageWidth = pdf.internal.pageSize.getWidth();
    const margin = 20;
    let yPosition = margin;
    
    // Header
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    pdf.text(title, margin, yPosition);
    yPosition += 15;
    
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Generated on: ${now.toLocaleDateString()} at ${now.toLocaleTimeString()}`, margin, yPosition);
    yPosition += 20;
    
    // Summary Statistics
    pdf.setFontSize(16);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Summary Statistics', margin, yPosition);
    yPosition += 15;
    
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    const stats = [
      `Total Sessions: ${filteredSessions.length}`,
      `Focus Sessions: ${focusSessions.length}`,
      `Break Sessions: ${breakSessions.length}`,
      `Total Focus Time: ${Math.floor(totalFocusTime / 3600)}h ${Math.floor((totalFocusTime % 3600) / 60)}m`,
      `Total Break Time: ${Math.floor(totalBreakTime / 3600)}h ${Math.floor((totalBreakTime % 3600) / 60)}m`,
      `Average Focus Session: ${focusSessions.length > 0 ? Math.floor((totalFocusTime / focusSessions.length) / 60) : 0}m`,
      `Productivity Score: ${filteredSessions.length > 0 ? Math.round((focusSessions.length / filteredSessions.length) * 100) : 0}%`
    ];
    
    stats.forEach(stat => {
      pdf.text(stat, margin, yPosition);
      yPosition += 8;
    });
    
    yPosition += 10;
    
    // Session Details
    if (filteredSessions.length > 0) {
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Session Details', margin, yPosition);
      yPosition += 15;
      
      // Table headers
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Date', margin, yPosition);
      pdf.text('Time', margin + 40, yPosition);
      pdf.text('Type', margin + 80, yPosition);
      pdf.text('Duration', margin + 120, yPosition);
      pdf.text('Status', margin + 160, yPosition);
      yPosition += 8;
      
      // Draw line under headers
      pdf.line(margin, yPosition, pageWidth - margin, yPosition);
      yPosition += 5;
      
      // Session data
      pdf.setFont('helvetica', 'normal');
      filteredSessions
        .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
        .forEach(session => {
          if (yPosition > 270) { // Start new page if needed
            pdf.addPage();
            yPosition = margin;
          }
          
          const date = new Date(session.completedAt);
          const sessionType = session.mode === 'focus' ? 'Focus' : 
                             session.mode === 'shortBreak' ? 'Short Break' : 'Long Break';
          const duration = `${Math.floor(session.duration / 60)}m`;
          const status = session.interrupted ? 'Interrupted' : 'Completed';
          
          pdf.text(date.toLocaleDateString(), margin, yPosition);
          pdf.text(date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), margin + 40, yPosition);
          pdf.text(sessionType, margin + 80, yPosition);
          pdf.text(duration, margin + 120, yPosition);
          pdf.text(status, margin + 160, yPosition);
          yPosition += 6;
        });
    }
    
    // Daily Breakdown (for week/month reports)
    if (dateRange === 'week' || dateRange === 'month') {
      if (yPosition > 200) {
        pdf.addPage();
        yPosition = margin;
      }
      
      yPosition += 10;
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Daily Breakdown', margin, yPosition);
      yPosition += 15;
      
      const dailyStats = new Map<string, { focus: number, break: number, total: number }>();
      
      filteredSessions.forEach(session => {
        const dateKey = new Date(session.completedAt).toLocaleDateString();
        if (!dailyStats.has(dateKey)) {
          dailyStats.set(dateKey, { focus: 0, break: 0, total: 0 });
        }
        const stats = dailyStats.get(dateKey)!;
        if (session.mode === 'focus') {
          stats.focus += session.duration;
        } else {
          stats.break += session.duration;
        }
        stats.total += session.duration;
      });
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Date', margin, yPosition);
      pdf.text('Focus Time', margin + 60, yPosition);
      pdf.text('Break Time', margin + 120, yPosition);
      pdf.text('Total Time', margin + 180, yPosition);
      yPosition += 8;
      
      pdf.line(margin, yPosition, pageWidth - margin, yPosition);
      yPosition += 5;
      
      pdf.setFont('helvetica', 'normal');
      Array.from(dailyStats.entries())
        .sort((a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime())
        .forEach(([date, stats]) => {
          if (yPosition > 270) {
            pdf.addPage();
            yPosition = margin;
          }
          
          pdf.text(date, margin, yPosition);
          pdf.text(`${Math.floor(stats.focus / 60)}m`, margin + 60, yPosition);
          pdf.text(`${Math.floor(stats.break / 60)}m`, margin + 120, yPosition);
          pdf.text(`${Math.floor(stats.total / 60)}m`, margin + 180, yPosition);
          yPosition += 6;
        });
    }
    
    // Footer
    const totalPages = pdf.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      pdf.setPage(i);
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'normal');
      pdf.text(
        `Page ${i} of ${totalPages} | Generated by Pomodoro Timer App`, 
        pageWidth / 2, 
        pdf.internal.pageSize.getHeight() - 10, 
        { align: 'center' }
      );
    }
    
    // Save the PDF
    const fileName = `pomodoro-report-${dateRange}-${now.toISOString().split('T')[0]}.pdf`;
    pdf.save(fileName);
  };

  const getSessionCount = (dateRange: 'today' | 'week' | 'month' | 'all') => {
    const now = new Date();
    
    switch (dateRange) {
      case 'today':
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return sessions.filter(session => {
          const sessionDate = new Date(session.completedAt);
          sessionDate.setHours(0, 0, 0, 0);
          return sessionDate.getTime() === today.getTime();
        }).length;
        
      case 'week':
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        weekStart.setHours(0, 0, 0, 0);
        return sessions.filter(session => 
          new Date(session.completedAt) >= weekStart
        ).length;
        
      case 'month':
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        return sessions.filter(session => 
          new Date(session.completedAt) >= monthStart
        ).length;
        
      default:
        return sessions.length;
    }
  };

  const exportOptions = [
    { key: 'today', label: 'Today\'s Sessions', count: getSessionCount('today') },
    { key: 'week', label: 'This Week', count: getSessionCount('week') },
    { key: 'month', label: 'This Month', count: getSessionCount('month') },
    { key: 'all', label: 'All Sessions', count: getSessionCount('all') },
  ] as const;

  return (
    <Card className="bg-slate-800/50 backdrop-blur-lg border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <FileTextIcon className="w-5 h-5" />
          Export Session Reports
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-slate-300 text-sm">
          Download detailed PDF reports of your Pomodoro sessions with statistics and insights.
        </p>
        
        <div className="grid gap-3">
          {exportOptions.map(option => (
            <Button
              key={option.key}
              onClick={() => generatePDF(option.key)}
              disabled={option.count === 0}
              className="flex items-center justify-between p-4 h-auto bg-slate-700/50 hover:bg-slate-600/50 border border-slate-600 hover:border-slate-500 transition-all duration-200 group"
              variant="outline"
            >
              <div className="flex items-center gap-3">
                <DownloadIcon className="w-4 h-4 group-hover:animate-bounce" />
                <div className="text-left">
                  <div className="font-medium text-white">{option.label}</div>
                  <div className="text-sm text-slate-400">
                    {option.count} session{option.count !== 1 ? 's' : ''}
                  </div>
                </div>
              </div>
              {option.count > 0 && (
                <div className="text-xs px-2 py-1 bg-blue-500/20 text-blue-400 rounded-full">
                  Ready
                </div>
              )}
            </Button>
          ))}
        </div>
        
        {sessions.length === 0 && (
          <div className="text-center py-8 text-slate-400">
            <FileTextIcon className="w-12 h-12 mx-auto mb-2 opacity-30" />
            <p>No sessions to export yet</p>
            <p className="text-sm">Complete some Pomodoro sessions to generate reports!</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};