import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useState, useEffect } from "react";

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  unlocked: boolean;
  progress?: number;
  target?: number;
}

export default function ProductivityStreaks() {
  const [currentStreak, setCurrentStreak] = useState(7);
  const [longestStreak, setLongestStreak] = useState(15);
  const [todayTasks, setTodayTasks] = useState(4);
  const [todayGoal, setTodayGoal] = useState(6);
  const [weeklyScore, setWeeklyScore] = useState(85);

  const achievements: Achievement[] = [
    {
      id: 'first-task',
      title: 'Getting Started',
      description: 'Complete your first task',
      icon: 'fas fa-check',
      color: 'bg-green-500',
      unlocked: true,
    },
    {
      id: 'streak-3',
      title: 'On Fire',
      description: '3-day streak',
      icon: 'fas fa-fire',
      color: 'bg-orange-500',
      unlocked: true,
    },
    {
      id: 'streak-7',
      title: 'Week Warrior',
      description: '7-day streak',
      icon: 'fas fa-crown',
      color: 'bg-yellow-500',
      unlocked: true,
    },
    {
      id: 'streak-30',
      title: 'Consistency Master',
      description: '30-day streak',
      icon: 'fas fa-trophy',
      color: 'bg-purple-500',
      unlocked: false,
      progress: currentStreak,
      target: 30,
    },
    {
      id: 'early-bird',
      title: 'Early Bird',
      description: 'Complete task before 9 AM',
      icon: 'fas fa-sun',
      color: 'bg-blue-500',
      unlocked: true,
    },
    {
      id: 'meeting-master',
      title: 'Meeting Master',
      description: 'Schedule 10 meetings',
      icon: 'fas fa-video',
      color: 'bg-indigo-500',
      unlocked: false,
      progress: 6,
      target: 10,
    },
  ];

  const getStreakEmoji = (streak: number) => {
    if (streak >= 30) return '🏆';
    if (streak >= 14) return '👑';
    if (streak >= 7) return '🔥';
    if (streak >= 3) return '⭐';
    return '🌟';
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-blue-600';
    if (score >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Streak Stats */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold flex items-center">
            <i className="fas fa-chart-line mr-2 text-purple-500"></i>
            Productivity Stats
          </h3>
          <Badge className={`${getScoreColor(weeklyScore)} bg-transparent border`}>
            {weeklyScore}% Weekly Score
          </Badge>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Current Streak */}
          <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950/20 dark:to-red-950/20 rounded-lg">
            <div className="text-3xl mb-2">{getStreakEmoji(currentStreak)}</div>
            <div className="text-2xl font-bold text-orange-600">{currentStreak}</div>
            <div className="text-xs text-muted-foreground">Current Streak</div>
          </div>

          {/* Longest Streak */}
          <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-950/20 dark:to-blue-950/20 rounded-lg">
            <div className="text-3xl mb-2">🏆</div>
            <div className="text-2xl font-bold text-purple-600">{longestStreak}</div>
            <div className="text-xs text-muted-foreground">Best Streak</div>
          </div>

          {/* Today's Progress */}
          <div className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 rounded-lg">
            <div className="text-3xl mb-2">📋</div>
            <div className="text-2xl font-bold text-green-600">{todayTasks}/{todayGoal}</div>
            <div className="text-xs text-muted-foreground">Today's Tasks</div>
          </div>

          {/* Weekly Score */}
          <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 rounded-lg">
            <div className="text-3xl mb-2">⚡</div>
            <div className={`text-2xl font-bold ${getScoreColor(weeklyScore)}`}>{weeklyScore}%</div>
            <div className="text-xs text-muted-foreground">Productivity</div>
          </div>
        </div>

        {/* Daily Goal Progress */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Today's Goal Progress</span>
            <span className="text-sm font-medium">{Math.round((todayTasks / todayGoal) * 100)}%</span>
          </div>
          <Progress value={(todayTasks / todayGoal) * 100} className="h-3" />
        </div>
      </Card>

      {/* Achievements */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold flex items-center">
            <i className="fas fa-trophy mr-2 text-yellow-500"></i>
            Achievements
          </h3>
          <Badge variant="outline" className="text-muted-foreground">
            {achievements.filter(a => a.unlocked).length}/{achievements.length} Unlocked
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {achievements.map((achievement) => (
            <div 
              key={achievement.id}
              className={`p-4 rounded-lg border transition-all ${
                achievement.unlocked 
                  ? 'bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-950/20 dark:to-orange-950/20 border-yellow-200 dark:border-yellow-800' 
                  : 'bg-muted/30 border-muted'
              }`}
              data-testid={`achievement-${achievement.id}`}
            >
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 ${achievement.unlocked ? achievement.color : 'bg-muted'} rounded-lg flex items-center justify-center text-white`}>
                  <i className={achievement.icon}></i>
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <h4 className={`font-medium ${achievement.unlocked ? 'text-foreground' : 'text-muted-foreground'}`}>
                      {achievement.title}
                    </h4>
                    {achievement.unlocked && (
                      <i className="fas fa-check-circle text-green-500 text-sm"></i>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{achievement.description}</p>
                  {!achievement.unlocked && achievement.progress !== undefined && achievement.target && (
                    <div className="mt-2">
                      <div className="flex justify-between text-xs text-muted-foreground mb-1">
                        <span>Progress</span>
                        <span>{achievement.progress}/{achievement.target}</span>
                      </div>
                      <Progress 
                        value={(achievement.progress / achievement.target) * 100} 
                        className="h-2"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Motivational Messages */}
      <Card className="p-4 bg-gradient-to-r from-purple-500/10 to-blue-500/10 border-purple-200 dark:border-purple-800">
        <div className="flex items-center space-x-3">
          <i className="fas fa-lightbulb text-purple-500 text-xl"></i>
          <div>
            <p className="font-medium text-purple-700 dark:text-purple-300">
              {currentStreak >= 7 ? "Amazing consistency! " : "Keep it up! "}
              You're building great productivity habits.
            </p>
            <p className="text-sm text-purple-600 dark:text-purple-400 mt-1">
              {currentStreak < 3 && "Complete 3 tasks in a row to start your streak! 🚀"}
              {currentStreak >= 3 && currentStreak < 7 && "Just a few more days to reach a week streak! 🔥"}
              {currentStreak >= 7 && currentStreak < 14 && "Halfway to the two-week milestone! 💪"}
              {currentStreak >= 14 && "You're a productivity champion! 👑"}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}