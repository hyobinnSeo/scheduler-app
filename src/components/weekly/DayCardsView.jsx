import { ChevronLeft, ChevronRight } from 'lucide-react'

const DAYS = ['일', '월', '화', '수', '목', '금', '토']

const PASTEL_COLORS = {
  yellow: 'bg-pastel-yellow',
  pink: 'bg-pastel-pink',
  blue: 'bg-pastel-blue',
  green: 'bg-pastel-green',
  purple: 'bg-pastel-purple',
  orange: 'bg-pastel-orange',
  teal: 'bg-pastel-teal',
  indigo: 'bg-pastel-indigo',
  gray: 'bg-pastel-gray',
}

const DayCardsView = ({ weekDates, weekSchedules, selectedDate, setSelectedDate }) => {
  const isToday = (date) => {
    const today = new Date()
    return date.toDateString() === today.toDateString()
  }

  const isSelected = (date) => {
    return date.toDateString() === selectedDate.toDateString()
  }

  // 일정 시간 합계 계산
  const getTotalHours = (schedules, type) => {
    const list = type === 'plan' ? schedules.plan : schedules.execution
    if (!list) return 0
    return list.reduce((sum, s) => sum + (s.displayDuration || s.duration || 1), 0)
  }

  // 상위 일정 목록 (최대 3개)
  const getTopSchedules = (schedules, type) => {
    const list = type === 'plan' ? schedules.plan : schedules.execution
    if (!list) return []
    return list.slice(0, 3)
  }

  return (
    <div className="p-4 bg-gray-50 min-h-full">
      {/* 스와이프 힌트 */}
      <div className="flex items-center justify-center gap-2 mb-4 text-sm text-gray-400">
        <ChevronLeft className="w-4 h-4" />
        <span>좌우로 스크롤하세요</span>
        <ChevronRight className="w-4 h-4" />
      </div>

      {/* 카드 그리드 */}
      <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory">
        {weekSchedules.map((dayData, idx) => {
          const planHours = getTotalHours(dayData.schedules, 'plan')
          const execHours = getTotalHours(dayData.schedules, 'execution')
          const topPlan = getTopSchedules(dayData.schedules, 'plan')
          const topExec = getTopSchedules(dayData.schedules, 'execution')
          const achievement = planHours > 0 ? Math.round((execHours / planHours) * 100) : 0

          return (
            <div
              key={idx}
              onClick={() => setSelectedDate(dayData.date)}
              className={`flex-shrink-0 w-44 snap-center rounded-2xl shadow-md cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-[1.02] ${
                isSelected(dayData.date) 
                  ? 'ring-2 ring-google-blue bg-white' 
                  : 'bg-white'
              }`}
            >
              {/* 카드 헤더 */}
              <div className={`px-4 py-3 rounded-t-2xl ${
                isToday(dayData.date) 
                  ? 'bg-google-blue text-white' 
                  : idx === 0 
                    ? 'bg-red-50 text-red-600' 
                    : idx === 6 
                      ? 'bg-blue-50 text-blue-600' 
                      : 'bg-gray-50 text-gray-700'
              }`}>
                <div className="text-sm font-medium">{DAYS[idx]}요일</div>
                <div className="text-2xl font-bold">
                  {dayData.date.getMonth() + 1}/{dayData.date.getDate()}
                </div>
              </div>

              {/* 시간 요약 */}
              <div className="px-4 py-3 border-b border-gray-100">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs text-gray-500">계획</span>
                  <span className="text-sm font-bold text-google-blue">{planHours.toFixed(1)}h</span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs text-gray-500">실행</span>
                  <span className="text-sm font-bold text-google-green">{execHours.toFixed(1)}h</span>
                </div>
                {planHours > 0 && (
                  <div className="mt-2">
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          achievement >= 80 ? 'bg-google-green' :
                          achievement >= 50 ? 'bg-google-yellow' :
                          'bg-google-red'
                        }`}
                        style={{ width: `${Math.min(achievement, 100)}%` }}
                      />
                    </div>
                    <div className="text-xs text-center mt-1 text-gray-500">
                      {achievement}% 달성
                    </div>
                  </div>
                )}
              </div>

              {/* 일정 목록 */}
              <div className="px-4 py-3 space-y-2 min-h-[100px]">
                {topExec.length > 0 ? (
                  topExec.map((schedule, sIdx) => (
                    <div 
                      key={sIdx}
                      className={`text-xs px-2 py-1.5 rounded-lg truncate ${
                        PASTEL_COLORS[schedule.color] || PASTEL_COLORS.blue
                      }`}
                    >
                      {schedule.title}
                    </div>
                  ))
                ) : topPlan.length > 0 ? (
                  topPlan.map((schedule, sIdx) => (
                    <div 
                      key={sIdx}
                      className={`text-xs px-2 py-1.5 rounded-lg truncate opacity-60 ${
                        PASTEL_COLORS[schedule.color] || PASTEL_COLORS.blue
                      }`}
                    >
                      {schedule.title}
                    </div>
                  ))
                ) : (
                  <div className="text-xs text-gray-300 text-center py-4">
                    일정 없음
                  </div>
                )}

                {/* 더보기 표시 */}
                {(topExec.length > 3 || topPlan.length > 3) && (
                  <div className="text-xs text-gray-400 text-center">
                    +{Math.max(topExec.length, topPlan.length) - 3}개 더
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* 선택된 날짜 상세 */}
      <div className="mt-6 bg-white rounded-xl p-5 shadow-sm">
        <h3 className="text-lg font-bold text-gray-800 mb-4">
          📌 {selectedDate.getMonth() + 1}월 {selectedDate.getDate()}일 상세
        </h3>
        
        {(() => {
          const selectedDay = weekSchedules.find(d => 
            d.date.toDateString() === selectedDate.toDateString()
          )
          
          if (!selectedDay) return null
          
          const allSchedules = [
            ...(selectedDay.schedules.plan || []).map(s => ({ ...s, type: '계획' })),
            ...(selectedDay.schedules.execution || []).map(s => ({ ...s, type: '실행' }))
          ].sort((a, b) => {
            const timeA = a.displayStartTime || a.startTime
            const timeB = b.displayStartTime || b.startTime
            return timeA.localeCompare(timeB)
          })

          if (allSchedules.length === 0) {
            return (
              <div className="text-center py-8 text-gray-400">
                이 날의 일정이 없습니다
              </div>
            )
          }

          return (
            <div className="space-y-2">
              {allSchedules.map((schedule, idx) => (
                <div 
                  key={idx}
                  className={`flex items-center gap-3 p-3 rounded-lg ${
                    PASTEL_COLORS[schedule.color] || PASTEL_COLORS.blue
                  }`}
                >
                  <div className={`px-2 py-0.5 rounded text-xs font-medium ${
                    schedule.type === '실행' ? 'bg-google-green text-white' : 'bg-google-blue text-white'
                  }`}>
                    {schedule.type}
                  </div>
                  <div className="text-sm text-gray-600">
                    {schedule.displayStartTime || schedule.startTime} - {schedule.displayEndTime || schedule.endTime}
                  </div>
                  <div className="font-medium text-gray-800">{schedule.title}</div>
                </div>
              ))}
            </div>
          )
        })()}
      </div>
    </div>
  )
}

export default DayCardsView

