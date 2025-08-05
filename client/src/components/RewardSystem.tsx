import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  StarIcon, 
  TrophyIcon, 
  AwardIcon, 
  FlameIcon,
  TargetIcon,
  CrownIcon,
  ZapIcon,
  TrendingUpIcon
} from 'lucide-react';

export interface UserReward {
  id: string;
  type: 'star' | 'trophy' | 'badge' | 'streak';
  title: string;
  description: string;
  icon: JSX.Element;
  earnedAt: Date;
  points: number;
}

export interface UserStats {
  totalSessions: number;
  focusSessions: number;
  currentStreak: number;
  longestStreak: number;
  totalFocusTime: number; // in minutes
  level: number;
  experience: number;
  nextLevelExp: number;
}

interface RewardSystemProps {
  stats: UserStats;
  rewards: UserReward[];
  onNewReward?: (reward: UserReward) => void;
  className?: string;
}

export const RewardSystem: React.FC<RewardSystemProps> = ({
  stats,
  rewards,
  onNewReward,
  className = ""
}) => {
  const [showNewReward, setShowNewReward] = useState<UserReward | null>(null);

  // Calculate level and experience
  const expProgress = (stats.experience / stats.nextLevelExp) * 100;

  // Check for new rewards when stats change
  useEffect(() => {
    checkForNewRewards();
  }, [stats.focusSessions, stats.currentStreak, stats.totalFocusTime]);

  const checkForNewRewards = () => {
    const newRewards: UserReward[] = [];

    // First session reward
    if (stats.focusSessions === 1 && !rewards.some(r => r.type === 'badge' && r.title === 'First Steps')) {
      newRewards.push({
        id: crypto.randomUUID(),
        type: 'badge',
        title: 'First Steps',
        description: 'Completed your first focus session!',
        icon: <StarIcon className="w-6 h-6 text-yellow-400" />,
        earnedAt: new Date(),
        points: 10
      });
    }

    // Session milestones
    const sessionMilestones = [5, 10, 25, 50, 100];
    sessionMilestones.forEach(milestone => {
      if (stats.focusSessions === milestone && !rewards.some(r => r.title === `${milestone} Sessions`)) {
        newRewards.push({
          id: crypto.randomUUID(),
          type: 'trophy',
          title: `${milestone} Sessions`,
          description: `Completed ${milestone} focus sessions!`,
          icon: <TrophyIcon className="w-6 h-6 text-gold-400" />,
          earnedAt: new Date(),
          points: milestone * 2
        });
      }
    });

    // Streak rewards
    const streakMilestones = [3, 7, 14, 30];
    streakMilestones.forEach(milestone => {
      if (stats.currentStreak === milestone && !rewards.some(r => r.title === `${milestone} Day Streak`)) {
        newRewards.push({
          id: crypto.randomUUID(),
          type: 'streak',
          title: `${milestone} Day Streak`,
          description: `Maintained focus for ${milestone} consecutive days!`,
          icon: <FlameIcon className="w-6 h-6 text-orange-400" />,
          earnedAt: new Date(),
          points: milestone * 5
        });
      }
    });

    // Time-based rewards (in hours)
    const timeMilestones = [60, 300, 600, 1200]; // 1h, 5h, 10h, 20h
    timeMilestones.forEach(milestone => {
      if (stats.totalFocusTime >= milestone && !rewards.some(r => r.title === `${milestone/60}h Focused`)) {
        newRewards.push({
          id: crypto.randomUUID(),
          type: 'badge',
          title: `${milestone/60}h Focused`,
          description: `Accumulated ${milestone/60} hours of focus time!`,
          icon: <ZapIcon className="w-6 h-6 text-blue-400" />,
          earnedAt: new Date(),
          points: Math.floor(milestone / 6)
        });
      }
    });

    // Level-based rewards
    if (stats.level > 1 && !rewards.some(r => r.title === `Level ${stats.level}`)) {
      newRewards.push({
        id: crypto.randomUUID(),
        type: 'badge',
        title: `Level ${stats.level}`,
        description: `Reached level ${stats.level}!`,
        icon: <CrownIcon className="w-6 h-6 text-purple-400" />,
        earnedAt: new Date(),
        points: stats.level * 10
      });
    }

    // Show first new reward
    if (newRewards.length > 0 && onNewReward) {
      const reward = newRewards[0];
      onNewReward(reward);
      setShowNewReward(reward);
      setTimeout(() => setShowNewReward(null), 5000);
    }
  };

  const getRewardTypeIcon = (type: string) => {
    switch (type) {
      case 'star': return <StarIcon className="w-4 h-4" />;
      case 'trophy': return <TrophyIcon className="w-4 h-4" />;
      case 'badge': return <AwardIcon className="w-4 h-4" />;
      case 'streak': return <FlameIcon className="w-4 h-4" />;
      default: return <StarIcon className="w-4 h-4" />;
    }
  };

  const getRewardColor = (type: string) => {
    switch (type) {
      case 'star': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'trophy': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'badge': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'streak': return 'bg-red-500/20 text-red-400 border-red-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const recentRewards = rewards.slice(-6).reverse();

  return (
    <>
      {/* New Reward Notification */}
      {showNewReward && (
        <div className="fixed top-4 right-4 z-50 animate-bounceIn">
          <Card className="bg-gradient-to-r from-purple-600 to-blue-600 border-purple-400 shadow-2xl">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                {showNewReward.icon}
                <div>
                  <div className="font-bold text-white">New Reward!</div>
                  <div className="text-sm text-purple-100">{showNewReward.title}</div>
                  <div className="text-xs text-purple-200">+{showNewReward.points} points</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Card className={`${className}`}>
        <CardHeader>
          <CardTitle className="text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrophyIcon className="w-5 h-5" />
              Profile & Rewards
            </div>
            <Badge variant="outline" className="bg-purple-500/20 text-purple-400 border-purple-500/30">
              Level {stats.level}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Experience Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-300">Experience</span>
              <span className="text-slate-300">{stats.experience}/{stats.nextLevelExp} XP</span>
            </div>
            <Progress 
              value={expProgress} 
              className="h-3 progress-glow"
            />
            <div className="text-xs text-slate-400 text-center">
              {stats.nextLevelExp - stats.experience} XP to next level
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-blue-500/10 rounded-lg">
              <div className="text-2xl font-bold text-blue-400">{stats.focusSessions}</div>
              <div className="text-xs text-blue-300">Focus Sessions</div>
            </div>
            <div className="text-center p-3 bg-orange-500/10 rounded-lg">
              <div className="text-2xl font-bold text-orange-400">{stats.currentStreak}</div>
              <div className="text-xs text-orange-300">Day Streak</div>
            </div>
          </div>

          {/* Recent Rewards */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-white">Recent Rewards</h4>
              <span className="text-xs text-slate-400">{rewards.length} total</span>
            </div>
            
            {recentRewards.length === 0 ? (
              <div className="text-center py-6 text-slate-400">
                <TargetIcon className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p>Complete sessions to earn rewards!</p>
                <p className="text-sm">Your first badge is waiting</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {recentRewards.map((reward, index) => (
                  <div
                    key={reward.id}
                    className="flex items-center gap-3 p-2 bg-slate-700/30 rounded-lg animate-slideIn"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex-shrink-0">
                      {reward.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-white truncate">
                          {reward.title}
                        </span>
                        <Badge 
                          variant="outline" 
                          className={`text-xs ${getRewardColor(reward.type)}`}
                        >
                          +{reward.points}
                        </Badge>
                      </div>
                      <div className="text-xs text-slate-400 truncate">
                        {reward.description}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Achievement Progress */}
          <div className="space-y-2 pt-4 border-t border-slate-600">
            <h4 className="font-medium text-white text-sm">Next Achievements</h4>
            <div className="space-y-2">
              {/* Next session milestone */}
              {stats.focusSessions < 100 && (
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">
                    {[5, 10, 25, 50, 100].find(m => m > stats.focusSessions)} Sessions
                  </span>
                  <span className="text-slate-300">
                    {[5, 10, 25, 50, 100].find(m => m > stats.focusSessions)! - stats.focusSessions} to go
                  </span>
                </div>
              )}
              
              {/* Next streak milestone */}
              {stats.currentStreak < 30 && (
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">
                    {[3, 7, 14, 30].find(m => m > stats.currentStreak)} Day Streak
                  </span>
                  <span className="text-slate-300">
                    {[3, 7, 14, 30].find(m => m > stats.currentStreak)! - stats.currentStreak} days to go
                  </span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
};