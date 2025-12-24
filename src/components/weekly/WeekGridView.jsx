const PASTEL_COLORS = {
  yellow: 'bg-pastel-yellow border-yellow-400',
  pink: 'bg-pastel-pink border-pink-400',
  blue: 'bg-pastel-blue border-blue-400',
  green: 'bg-pastel-green border-green-500',
  purple: 'bg-pastel-purple border-purple-400',
  orange: 'bg-pastel-orange border-orange-400',
  teal: 'bg-pastel-teal border-teal-400',
  indigo: 'bg-pastel-indigo border-indigo-400',
  gray: 'bg-pastel-gray border-gray-400',
}

const DAYS = ['일', '월', '화', '수', '목', '금', '토']

const WeekGridView = ({ weekDates, weekSchedules, selectedDate, setSelectedDate, getDateKey }) => {
  // 시간대 (6시~23시만 표시)
  const hours = Array.from({ length: 18 }, (_, i) => i + 6)

  // 해당 시간대에 시작하는 일정 찾기
  const getScheduleAt = (daySchedules, hour, type) => {
    const scheduleList = type === 'plan' ? daySchedules.plan : daySchedules.execution
    if (!scheduleList) return null
    
    return scheduleList.find(schedule => {
      const startTime = schedule.displayStartTime || schedule.startTime
      const startHour = parseInt(startTime.split(':')[0])
      return startHour === hour
    })
  }

  // 일정 높이 계산 (시간 단위)
  const getScheduleSpan = (schedule) => {
    const duration = schedule.displayDuration || schedule.duration || 1
    return Math.max(1, Math.round(duration))
  }

  const isToday = (date) => {
    const today = new Date()
    return date.toDateString() === today.toDateString()
  }

  const isSelected = (date) => {
    return date.toDateString() === selectedDate.toDateString()
  }

  return (
    <div className="h-full overflow-auto bg-white">
      <div className="min-w-[800px]">
        {/* 헤더 - 요일 */}
        <div className="sticky top-0 z-20 flex bg-white border-b-2 border-gray-200">
          <div className="w-16 flex-shrink-0 border-r border-gray-200" />
          {weekDates.map((date, idx) => (
            <div
              key={idx}
              onClick={() => setSelectedDate(date)}
              className={`flex-1 py-3 text-center border-r border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors ${
                isSelected(date) ? 'bg-google-blue-light' : ''
              }`}
            >
              <div className={`text-xs font-medium ${idx === 0 ? 'text-red-500' : idx === 6 ? 'text-blue-500' : 'text-gray-500'}`}>
                {DAYS[idx]}
              </div>
              <div className={`text-lg font-bold mt-1 ${
                isToday(date) 
                  ? 'bg-google-blue text-white w-8 h-8 rounded-full flex items-center justify-center mx-auto' 
                  : isSelected(date) 
                    ? 'text-google-blue' 
                    : 'text-gray-800'
              }`}>
                {date.getDate()}
              </div>
            </div>
          ))}
        </div>

        {/* 시간표 그리드 */}
        <div className="relative">
          {hours.map((hour) => (
            <div key={hour} className="flex border-b border-gray-100" style={{ height: '48px' }}>
              {/* 시간 표시 */}
              <div className="w-16 flex-shrink-0 flex items-start justify-end pr-2 pt-1 border-r border-gray-200">
                <span className="text-xs text-gray-400">{String(hour).padStart(2, '0')}:00</span>
              </div>

              {/* 각 요일 셀 */}
              {weekSchedules.map((dayData, dayIdx) => {
                const planSchedule = getScheduleAt(dayData.schedules, hour, 'plan')
                const execSchedule = getScheduleAt(dayData.schedules, hour, 'execution')

                return (
                  <div 
                    key={dayIdx} 
                    className="flex-1 border-r border-gray-100 relative flex"
                  >
                    {/* 계획 영역 (왼쪽 절반) */}
                    <div className="w-1/2 relative">
                      {planSchedule && (
                        <div
                          className={`absolute inset-x-0.5 top-0.5 rounded text-[10px] p-1 overflow-hidden z-10 border-l-2 ${
                            PASTEL_COLORS[planSchedule.color] || PASTEL_COLORS.blue
                          }`}
                          style={{ height: `${getScheduleSpan(planSchedule) * 48 - 4}px` }}
                          title={planSchedule.title}
                        >
                          <div className="font-medium truncate">{planSchedule.title}</div>
                        </div>
                      )}
                    </div>

                    {/* 실행 영역 (오른쪽 절반) */}
                    <div className="w-1/2 relative border-l border-dashed border-gray-200">
                      {execSchedule && (
                        <div
                          className={`absolute inset-x-0.5 top-0.5 rounded text-[10px] p-1 overflow-hidden z-10 border-l-2 ${
                            PASTEL_COLORS[execSchedule.color] || PASTEL_COLORS.blue
                          }`}
                          style={{ height: `${getScheduleSpan(execSchedule) * 48 - 4}px` }}
                          title={execSchedule.title}
                        >
                          <div className="font-medium truncate">{execSchedule.title}</div>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          ))}
        </div>

        {/* 범례 */}
        <div className="sticky bottom-0 flex justify-center gap-6 py-3 bg-white border-t border-gray-200">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <div className="w-3 h-3 bg-google-blue-light border border-google-blue rounded" />
            <span>계획</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <div className="w-3 h-3 bg-green-100 border border-green-500 rounded" />
            <span>실행</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default WeekGridView

