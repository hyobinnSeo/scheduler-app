const DAYS = ['일', '월', '화', '수', '목', '금', '토']

// 3시간 단위 시간대
const TIME_SLOTS = [
  { label: '새벽', start: 0, end: 6 },
  { label: '오전', start: 6, end: 9 },
  { label: '오전중', start: 9, end: 12 },
  { label: '점심', start: 12, end: 15 },
  { label: '오후', start: 15, end: 18 },
  { label: '저녁', start: 18, end: 21 },
  { label: '밤', start: 21, end: 24 },
]

const HeatmapView = ({ weekDates, weekSchedules }) => {
  // 특정 시간대의 공부 시간 계산
  const getHoursInSlot = (daySchedules, slot, type = 'execution') => {
    const list = type === 'plan' ? daySchedules.plan : daySchedules.execution
    if (!list) return 0

    let total = 0
    list.forEach(schedule => {
      const startTime = schedule.displayStartTime || schedule.startTime
      const endTime = schedule.displayEndTime || schedule.endTime
      const [startH] = startTime.split(':').map(Number)
      const [endH] = endTime.split(':').map(Number)

      // 슬롯과 겹치는 시간 계산
      const overlapStart = Math.max(startH, slot.start)
      const overlapEnd = Math.min(endH, slot.end)
      
      if (overlapEnd > overlapStart) {
        total += overlapEnd - overlapStart
      }
    })

    return total
  }

  // 최대 시간 계산 (색상 스케일용)
  const getMaxHours = () => {
    let max = 0
    weekSchedules.forEach(day => {
      TIME_SLOTS.forEach(slot => {
        const hours = getHoursInSlot(day.schedules, slot)
        if (hours > max) max = hours
      })
    })
    return Math.max(max, 1)
  }

  const maxHours = getMaxHours()

  // 색상 강도 계산 (GitHub 잔디 스타일)
  const getHeatColor = (hours) => {
    if (hours === 0) return 'bg-gray-100'
    const intensity = hours / maxHours
    if (intensity < 0.25) return 'bg-green-200'
    if (intensity < 0.5) return 'bg-green-400'
    if (intensity < 0.75) return 'bg-green-500'
    return 'bg-green-600'
  }

  const isToday = (date) => {
    const today = new Date()
    return date.toDateString() === today.toDateString()
  }

  // 총 시간 계산
  const getTotalHours = (type = 'execution') => {
    let total = 0
    weekSchedules.forEach(day => {
      const list = type === 'plan' ? day.schedules.plan : day.schedules.execution
      list?.forEach(s => {
        total += s.displayDuration || s.duration || 1
      })
    })
    return total
  }

  const totalExecution = getTotalHours('execution')

  return (
    <div className="p-4 bg-gray-50 min-h-full">
      {/* 히트맵 */}
      <div className="bg-white rounded-xl p-5 shadow-sm">
        <h3 className="text-lg font-bold text-gray-800 mb-4">🔥 주간 공부 히트맵</h3>
        
        <div className="overflow-x-auto">
          <div className="min-w-[500px]">
            {/* 헤더 - 요일 */}
            <div className="flex mb-2">
              <div className="w-16 flex-shrink-0" />
              {weekDates.map((date, idx) => (
                <div 
                  key={idx} 
                  className={`flex-1 text-center text-sm font-medium ${
                    idx === 0 ? 'text-red-500' : idx === 6 ? 'text-blue-500' : 'text-gray-600'
                  }`}
                >
                  <div>{DAYS[idx]}</div>
                  <div className={`text-xs mt-1 ${isToday(date) ? 'bg-google-blue text-white rounded-full w-6 h-6 flex items-center justify-center mx-auto' : ''}`}>
                    {date.getDate()}
                  </div>
                </div>
              ))}
            </div>

            {/* 히트맵 그리드 */}
            {TIME_SLOTS.map((slot, slotIdx) => (
              <div key={slotIdx} className="flex items-center mb-1">
                <div className="w-16 flex-shrink-0 text-xs text-gray-500 text-right pr-2">
                  {slot.start}:00
                </div>
                {weekSchedules.map((day, dayIdx) => {
                  const hours = getHoursInSlot(day.schedules, slot)
                  return (
                    <div key={dayIdx} className="flex-1 px-0.5">
                      <div 
                        className={`h-10 rounded-md ${getHeatColor(hours)} transition-colors duration-200 flex items-center justify-center`}
                        title={`${DAYS[dayIdx]} ${slot.label}: ${hours.toFixed(1)}시간`}
                      >
                        {hours > 0 && (
                          <span className="text-xs font-medium text-white/90">
                            {hours.toFixed(1)}
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>

        {/* 범례 */}
        <div className="flex items-center justify-center gap-2 mt-6 pt-4 border-t border-gray-100">
          <span className="text-xs text-gray-500">적음</span>
          <div className="flex gap-1">
            <div className="w-6 h-6 rounded bg-gray-100" />
            <div className="w-6 h-6 rounded bg-green-200" />
            <div className="w-6 h-6 rounded bg-green-400" />
            <div className="w-6 h-6 rounded bg-green-500" />
            <div className="w-6 h-6 rounded bg-green-600" />
          </div>
          <span className="text-xs text-gray-500">많음</span>
        </div>
      </div>

      {/* 통계 */}
      <div className="grid grid-cols-2 gap-4 mt-6">
        <div className="bg-white rounded-xl p-5 shadow-sm text-center">
          <div className="text-3xl font-bold text-google-green">{totalExecution.toFixed(1)}h</div>
          <div className="text-sm text-gray-500 mt-1">이번 주 총 공부시간</div>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm text-center">
          <div className="text-3xl font-bold text-google-blue">{(totalExecution / 7).toFixed(1)}h</div>
          <div className="text-sm text-gray-500 mt-1">하루 평균</div>
        </div>
      </div>

      {/* 시간대별 분석 */}
      <div className="bg-white rounded-xl p-5 shadow-sm mt-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">⏰ 시간대별 분석</h3>
        <div className="space-y-3">
          {TIME_SLOTS.map((slot, idx) => {
            let slotTotal = 0
            weekSchedules.forEach(day => {
              slotTotal += getHoursInSlot(day.schedules, slot)
            })
            const percentage = totalExecution > 0 ? (slotTotal / totalExecution) * 100 : 0

            return (
              <div key={idx} className="flex items-center gap-3">
                <div className="w-20 text-sm text-gray-600">
                  {slot.start}:00-{slot.end}:00
                </div>
                <div className="flex-1 h-4 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-green-400 to-green-600 transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <div className="w-16 text-right text-sm text-gray-600">
                  {slotTotal.toFixed(1)}h
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* 연속 학습 기록 */}
      <div className="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-xl p-5 shadow-sm mt-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm opacity-80">이번 주 공부한 날</div>
            <div className="text-3xl font-bold mt-1">
              {weekSchedules.filter(d => {
                const execHours = d.schedules.execution?.reduce((sum, s) => 
                  sum + (s.displayDuration || s.duration || 1), 0
                ) || 0
                return execHours > 0
              }).length}일
            </div>
          </div>
          <div className="text-6xl">🔥</div>
        </div>
      </div>
    </div>
  )
}

export default HeatmapView

