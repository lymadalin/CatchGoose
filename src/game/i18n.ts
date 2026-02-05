export const translations = {
  en: {
    title: 'Catch the Goose',
    subtitle: 'Can you catch them all?',
    grabGeese: 'Grab Geese',
    grabGeeseDesc: 'Use the Hand tool to drag geese into the basket (5 pts)',
    smashHats: 'Smash Hats',
    smashHatsDesc: 'Use the Hammer to break hats first (8 pts)',
    bestScore: 'Best Score',
    startGame: 'Start Game',
    score: 'Score',
    time: 'Time',
    grab: 'Grab',
    smash: 'Smash',
    timesUp: "Time's Up!",
    greatJob: 'Great job catching those geese!',
    finalScore: 'Final Score',
    playAgain: 'Play Again',
    best: 'Best',
    author: 'Created by Cherie'
  },
  zh: {
    title: '抓大鹅',
    subtitle: '你能抓到几只？',
    grabGeese: '抓大鹅',
    grabGeeseDesc: '使用“手”将大鹅拖进篮子里（5分）',
    smashHats: '在大鹅头上暴扣',
    smashHatsDesc: '使用“锤子”先打掉帽子（8分）',
    bestScore: '最高分',
    startGame: '开始游戏',
    score: '分数',
    time: '时间',
    grab: '抓取',
    smash: '锤击',
    timesUp: '时间到！',
    greatJob: '干得漂亮！',
    finalScore: '最终得分',
    playAgain: '再玩一次',
    best: '最高',
    author: '作者：千熠 (Cherie)'
  }
};

export type Language = keyof typeof translations;
