import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

interface PomodoroTimerProps {
  taskId?: string;
  taskTitle?: string;
  onComplete?: () => void;
}

export default function PomodoroTimer({ taskId, taskTitle, onComplete }: PomodoroTimerProps) {
  const { toast } = useToast();
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes in seconds
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState<'work' | 'short' | 'long'>('work');
  const [session, setSession] = useState(1);
  const [customMinutes, setCustomMinutes] = useState('25');

  const durations = {
    work: 25 * 60,    // 25 minutes
    short: 5 * 60,    // 5 minutes
    long: 15 * 60,    // 15 minutes
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgress = () => {
    const total = mode === 'work' ? parseInt(customMinutes) * 60 : durations[mode];
    return ((total - timeLeft) / total) * 100;
  };

  const playNotificationSound = () => {
    // Create a simple notification sound
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
    oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.2);
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  };

  const handleTimerComplete = useCallback(() => {
    playNotificationSound();
    
    if (mode === 'work') {
      toast({
        title: "🎉 Pomodoro Complete!",
        description: `Great job! Time for a ${session % 4 === 0 ? 'long' : 'short'} break.`,
      });
      
      // Auto-switch to break mode
      const nextMode = session % 4 === 0 ? 'long' : 'short';
      setMode(nextMode);
      setTimeLeft(durations[nextMode]);
      setSession(prev => prev + 1);
      
      if (onComplete) onComplete();
    } else {
      toast({
        title: "⏰ Break Over!",
        description: "Ready to start your next Pomodoro session?",
      });
      
      // Auto-switch back to work mode
      setMode('work');
      setTimeLeft(parseInt(customMinutes) * 60);
    }
    
    setIsRunning(false);
  }, [mode, session, customMinutes, toast, onComplete]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    
    return () => clearInterval(interval);
  }, [isRunning, timeLeft, handleTimerComplete]);

  const startTimer = () => {
    setIsRunning(true);
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }
  };

  const pauseTimer = () => {
    setIsRunning(false);
  };

  const resetTimer = () => {
    setIsRunning(false);
    if (mode === 'work') {
      setTimeLeft(parseInt(customMinutes) * 60);
    } else {
      setTimeLeft(durations[mode]);
    }
  };

  const switchMode = (newMode: 'work' | 'short' | 'long') => {
    setMode(newMode);
    setIsRunning(false);
    if (newMode === 'work') {
      setTimeLeft(parseInt(customMinutes) * 60);
    } else {
      setTimeLeft(durations[newMode]);
    }
  };

  const getColorScheme = () => {
    switch (mode) {
      case 'work': return 'bg-red-500 text-white';
      case 'short': return 'bg-green-500 text-white';
      case 'long': return 'bg-blue-500 text-white';
    }
  };

  return (
    <Card className="p-6 border-2 border-dashed border-border hover:border-primary/50 transition-colors">
      <div className="text-center space-y-4">
        {/* Header */}
        <div className="flex items-center justify-center space-x-2 mb-4">
          <i className="fas fa-clock text-primary text-xl"></i>
          <h3 className="text-lg font-semibold">Pomodoro Timer</h3>
          {taskTitle && (
            <span className="text-sm text-muted-foreground">• {taskTitle}</span>
          )}
        </div>

        {/* Mode Selector */}
        <div className="flex justify-center space-x-2 mb-4">
          <Button
            variant={mode === 'work' ? 'default' : 'outline'}
            size="sm"
            onClick={() => switchMode('work')}
            className="text-xs"
            data-testid="button-work-mode"
          >
            Work
          </Button>
          <Button
            variant={mode === 'short' ? 'default' : 'outline'}
            size="sm"
            onClick={() => switchMode('short')}
            className="text-xs"
            data-testid="button-short-break"
          >
            Short Break
          </Button>
          <Button
            variant={mode === 'long' ? 'default' : 'outline'}
            size="sm"
            onClick={() => switchMode('long')}
            className="text-xs"
            data-testid="button-long-break"
          >
            Long Break
          </Button>
        </div>

        {/* Custom Work Duration */}
        {mode === 'work' && (
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Label className="text-sm text-muted-foreground">Work Duration:</Label>
            <Select value={customMinutes} onValueChange={setCustomMinutes}>
              <SelectTrigger className="w-20 h-8 text-xs" data-testid="select-pomodoro-duration">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="15">15m</SelectItem>
                <SelectItem value="25">25m</SelectItem>
                <SelectItem value="30">30m</SelectItem>
                <SelectItem value="45">45m</SelectItem>
                <SelectItem value="60">60m</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Timer Display */}
        <div className={`rounded-full w-32 h-32 mx-auto flex items-center justify-center ${getColorScheme()}`}>
          <div className="text-center">
            <div className="text-2xl font-mono font-bold" data-testid="text-timer-display">
              {formatTime(timeLeft)}
            </div>
            <div className="text-xs opacity-90 capitalize">
              {mode} {mode === 'work' ? 'Time' : 'Break'}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <Progress 
          value={getProgress()} 
          className="h-2"
          data-testid="progress-pomodoro"
        />

        {/* Controls */}
        <div className="flex justify-center space-x-3">
          {!isRunning ? (
            <Button
              onClick={startTimer}
              className="bg-green-500 hover:bg-green-600 text-white"
              data-testid="button-start-timer"
            >
              <i className="fas fa-play mr-2"></i>
              Start
            </Button>
          ) : (
            <Button
              onClick={pauseTimer}
              variant="outline"
              data-testid="button-pause-timer"
            >
              <i className="fas fa-pause mr-2"></i>
              Pause
            </Button>
          )}
          <Button
            onClick={resetTimer}
            variant="outline"
            data-testid="button-reset-timer"
          >
            <i className="fas fa-redo mr-2"></i>
            Reset
          </Button>
        </div>

        {/* Session Counter */}
        <div className="text-sm text-muted-foreground">
          Session {session} • {session % 4 === 0 ? 'Next: Long Break' : `${4 - (session % 4)} until Long Break`}
        </div>

        {/* Timer Stats */}
        <div className="flex justify-center space-x-4 text-xs text-muted-foreground pt-2 border-t border-border">
          <div className="flex items-center space-x-1">
            <i className="fas fa-fire text-red-500"></i>
            <span>Session {session}</span>
          </div>
          <div className="flex items-center space-x-1">
            <i className="fas fa-check-circle text-green-500"></i>
            <span>Today: {Math.floor(session / 2)} completed</span>
          </div>
        </div>
      </div>
    </Card>
  );
}