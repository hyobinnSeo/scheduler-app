import { TrendingUp, Target, Clock, CheckCircle } from 'lucide-react'

const DAYS = ['일', '월', '화', '수', '목', '금', '토']

const SUBJECT_COLORS = {
  yellow: { bg: 'bg-yellow-400', label: '노랑' },
  pink: { bg: 'bg-pink-400', label: '분홍' },
  blue: { bg: 'bg-blue-400', label: '파랑' },
  green: { bg: 'bg-green-500', label: '초록' },
  purple: { bg: 'bg-purple-400', label: '보라' },
  orange: { bg: 'bg-orange-400', label: '주황' },
  teal: { bg: 'bg-teal-400', label: '청록' },
  indigo: { bg: 'bg-indigo-400', label: '남색' },
  gray: { bg: 'bg-gray-400', label: '회색' },
}

const AnalyticsDashboard = ({ weekDates, weekSchedules }) => {
  // 총 계획/실행 시간 계산
  const calculateTotals = () => {
    let totalPlan = 0
    let totalExecution = 0

    weekSchedules.forEach(day => {
      day.schedules.plan?.forEach(s => {
        totalPlan += s.displayDuration || s.duration || 1
      })
      day.schedules.execution?.forEach(s => {
        totalExecution += s.displayDuration || s.duration || 1
      })
    })

    return { totalPlan, totalExecution }
  }

  // 요일별 시간 계산
  const getDailyHours = () => {
    return weekSchedules.map(day => {
      let planHours = 0
      let execHours = 0
      
      day.schedules.plan?.forEach(s => {
        planHours += s.displayDuration || s.duration || 1
      })
      day.schedules.execution?.forEach(s => {
        execHours += s.displayDuration || s.duration || 1
      })

      return { planHours, execHours, date: day.date }
    })
  }

  // 과목별 시간 계산 (색상 기준)
  const getSubjectDistribution = () => {
    const distribution = {}

    weekSchedules.forEach(day => {
      day.schedules.execution?.forEach(s => {
        const color = s.color || 'blue'
        const title = s.title || '기타'
        const key = `${color}-${title}`
        
        if (!distribution[key]) {
          distribution[key] = { color, title, hours: 0 }
        }
        distribution[key].hours += s.displayDuration || s.duration || 1
      })
    })

    return Object.values(distribution).sort((a, b) => b.hours - a.hours)
  }

  const { totalPlan, totalExecution } = calculateTotals()
  const dailyHours = getDailyHours()
  const subjectDist = getSubjectDistribution()
  const achievementRate = totalPlan > 0 ? Math.round((totalExecution / totalPlan) * 100) : 0
  const maxDailyHours = Math.max(...dailyHours.map(d => Math.max(d.planHours, d.execHours)), 1)

  return (
    <div className="p-4 space-y-6 bg-gray-50 min-h-full">
      {/* 요약 카드들 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 text-google-blue mb-2">
            <Target className="w-5 h-5" />
            <span className="text-sm font-medium">계획</span>
          </div>
          <div className="text-2xl font-bold text-gray-800">{totalPlan.toFixed(1)}h</div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 text-google-green mb-2">
            <CheckCircle className="w-5 h-5" />
            <span className="text-sm font-medium">실행</span>
          </div>
          <div className="text-2xl font-bold text-gray-800">{totalExecution.toFixed(1)}h</div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 text-google-yellow mb-2">
            <TrendingUp className="w-5 h-5" />
            <span className="text-sm font-medium">달성률</span>
          </div>
          <div className={`text-2xl font-bold ${achievementRate >= 80 ? 'text-google-green' : achievementRate >= 50 ? 'text-google-yellow' : 'text-google-red'}`}>
            {achievementRate}%
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 text-purple-500 mb-2">
            <Clock className="w-5 h-5" />
            <span className="text-sm font-medium">일평균</span>
          </div>
          <div className="text-2xl font-bold text-gray-800">{(totalExecution / 7).toFixed(1)}h</div>
        </div>
      </div>

      {/* 요일별 공부시간 막대그래프 */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4">📊 요일별 공부시간</h3>
        <div className="space-y-3">
          {dailyHours.map((day, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <div className={`w-8 text-sm font-medium ${idx === 0 ? 'text-red-500' : idx === 6 ? 'text-blue-500' : 'text-gray-600'}`}>
                {DAYS[idx]}
              </div>
              <div className="flex-1 h-6 bg-gray-100 rounded-full overflow-hidden relative">
                {/* 계획 막대 */}
                <div
                  className="absolute inset-y-0 left-0 bg-google-blue-light border-r-2 border-google-blue transition-all duration-500"
                  style={{ width: `${(day.planHours / maxDailyHours) * 100}%` }}
                />
                {/* 실행 막대 */}
                <div
                  className="absolute inset-y-0 left-0 bg-google-green/30 transition-all duration-500"
                  style={{ width: `${(day.execHours / maxDailyHours) * 100}%` }}
                />
              </div>
              <div className="w-20 text-right">
                <span className="text-sm text-google-blue">{day.planHours.toFixed(1)}h</span>
                <span className="text-gray-400 mx-1">/</span>
                <span className="text-sm text-google-green">{day.execHours.toFixed(1)}h</span>
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-center gap-6 mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center gap-2 text-sm">
            <div className="w-4 h-4 bg-google-blue-light border border-google-blue rounded" />
            <span className="text-gray-600">계획</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <div className="w-4 h-4 bg-google-green/30 rounded" />
            <span className="text-gray-600">실행</span>
          </div>
        </div>
      </div>

      {/* 과목별 분포 */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4">🎯 과목별 실행 시간</h3>
        {subjectDist.length > 0 ? (
          <div className="space-y-3">
            {subjectDist.slice(0, 6).map((subject, idx) => {
              const percentage = totalExecution > 0 ? (subject.hours / totalExecution) * 100 : 0
              const colorClass = SUBJECT_COLORS[subject.color]?.bg || 'bg-gray-400'
              
              return (
                <div key={idx} className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${colorClass}`} />
                  <div className="w-24 text-sm font-medium text-gray-700 truncate">
                    {subject.title}
                  </div>
                  <div className="flex-1 h-4 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${colorClass} opacity-70 transition-all duration-500`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <div className="w-16 text-right text-sm text-gray-600">
                    {subject.hours.toFixed(1)}h
                  </div>
                  <div className="w-12 text-right text-xs text-gray-400">
                    {percentage.toFixed(0)}%
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-400">
            이번 주 실행한 일정이 없습니다
          </div>
        )}
      </div>

      {/* 성취 메시지 */}
      <div className={`rounded-xl p-5 text-center ${
        achievementRate >= 80 ? 'bg-green-50 border border-green-200' :
        achievementRate >= 50 ? 'bg-yellow-50 border border-yellow-200' :
        'bg-red-50 border border-red-200'
      }`}>
        <div className="text-4xl mb-2">
          {achievementRate >= 80 ? '🎉' : achievementRate >= 50 ? '💪' : '📚'}
        </div>
        <div className={`font-bold text-lg ${
          achievementRate >= 80 ? 'text-green-700' :
          achievementRate >= 50 ? 'text-yellow-700' :
          'text-red-700'
        }`}>
          {achievementRate >= 80 ? '훌륭해요! 목표를 잘 달성하고 있어요!' :
           achievementRate >= 50 ? '좋아요! 조금만 더 힘내봐요!' :
           '아직 기회가 있어요! 오늘부터 시작해봐요!'}
        </div>
      </div>
    </div>
  )
}

export default AnalyticsDashboard

