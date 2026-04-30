import { useState, useEffect } from 'react';

export interface QuestStats {
  xp: number;
  level: number;
  coins: number;
  gems: number;
  energy: number;
  streak: number;
  lastMarkedDate: string | null;
  badges: string[];
}

const INITIAL_STATS: QuestStats = {
  xp: 0,
  level: 1,
  coins: 100,
  gems: 5,
  energy: 100,
  streak: 0,
  lastMarkedDate: null,
  badges: []
};

const LEVEL_XP = 1000;

export function useChallenges() {
  const [stats, setStats] = useState<QuestStats>(() => {
    const saved = localStorage.getItem('challenges_stats');
    return saved ? JSON.parse(saved) : INITIAL_STATS;
  });

  useEffect(() => {
    localStorage.setItem('focus_quest_stats', JSON.stringify(stats));
  }, [stats]);

  const addXP = (amount: number) => {
    setStats(prev => {
      const newXP = prev.xp + amount;
      const newLevel = Math.floor(newXP / LEVEL_XP) + 1;
      return {
        ...prev,
        xp: newXP,
        level: newLevel,
        coins: prev.coins + Math.floor(amount / 10)
      };
    });
  };

  const addBadge = (badgeId: string) => {
    setStats(prev => {
      if (prev.badges.includes(badgeId)) return prev;
      return {
        ...prev,
        badges: [...prev.badges, badgeId],
        gems: prev.gems + 2
      };
    });
  };

  const markDayComplete = () => {
    const today = new Date().toISOString().split('T')[0];
    if (stats.lastMarkedDate === today) return false;

    setStats(prev => {
      let newStreak = prev.streak + 1;
      // Simple validation: if last marked was more than 1 day ago (not counting today), streak might reset
      // For this demo, let's keep it simple.
      return {
        ...prev,
        streak: newStreak,
        lastMarkedDate: today,
        coins: prev.coins + 50,
        xp: prev.xp + 100
      };
    });
    return true;
  };

  const getLevelName = (level: number) => {
    if (level < 5) return "Beginner";
    if (level < 10) return "Learner";
    if (level < 20) return "Explorer";
    if (level < 40) return "Scholar";
    if (level < 80) return "Master";
    return "Focus Champion";
  };

  return {
    stats,
    addXP,
    addBadge,
    markDayComplete,
    getLevelName,
    xpProgress: (stats.xp % LEVEL_XP) / LEVEL_XP * 100
  };
}
