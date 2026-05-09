export const ScoreRules = {
  contribution: 10,
  review: 5,
  daily: 2,
  achievement: 20,
} as const

export async function addScore() {
  return { success: true }
}

export async function deductScore() {
  return { success: true }
}

export async function getScoreHistory() {
  return []
}

export function getLevelProgress(currentScore: number, maxScore = currentScore + 1000) {
  if (maxScore <= 0) {
    return 0
  }

  return Math.min(100, Math.max(0, (currentScore / maxScore) * 100))
}
