import { useCallback, useEffect, useState } from 'react'
import { fetchLearningDashboard, fetchStats, fetchWeeklyReview, upsertWeeklyReview } from '../services/api'
import type { Stats, WeeklyReview, WeeklyReviewDraft } from '../types'

function getCurrentWeekKey(): string {
  const now = new Date()
  const year = now.getFullYear()
  const startOfYear = new Date(year, 0, 1)
  const diffDays = Math.floor((now.getTime() - startOfYear.getTime()) / (24 * 60 * 60 * 1000))
  const week = Math.ceil((diffDays + startOfYear.getDay() + 1) / 7)
  return `${year}-W${String(week).padStart(2, '0')}`
}

export function useStats() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [dashboard, setDashboard] = useState<{ recentSessions: any[]; recentReviews: WeeklyReview[] }>({
    recentSessions: [],
    recentReviews: [],
  })
  const [weeklyReview, setWeeklyReview] = useState<WeeklyReview | null>(null)
  const [loading, setLoading] = useState(true)
  const [savingReview, setSavingReview] = useState(false)
  const weekKey = getCurrentWeekKey()

  const loadStats = useCallback(async () => {
    setLoading(true)
    try {
      const [statsData, dashboardData, reviewData] = await Promise.all([
        fetchStats(),
        fetchLearningDashboard(),
        fetchWeeklyReview(weekKey),
      ])
      setStats(statsData)
      setDashboard(dashboardData)
      setWeeklyReview(
        reviewData || {
          week_key: weekKey,
          summary_md: '',
          wins: '',
          blockers: '',
          next_focus: '',
        },
      )
    } finally {
      setLoading(false)
    }
  }, [weekKey])

  useEffect(() => {
    loadStats()
  }, [loadStats])

  return {
    stats,
    dashboard,
    weeklyReview,
    weekKey,
    loading,
    reload: loadStats,
    savingReview,
    saveWeeklyReview: async (payload: WeeklyReviewDraft) => {
      setSavingReview(true)
      try {
        const saved = await upsertWeeklyReview({
          week_key: weekKey,
          ...payload,
        })
        setWeeklyReview(saved)
        await loadStats()
      } finally {
        setSavingReview(false)
      }
    },
  }
}
