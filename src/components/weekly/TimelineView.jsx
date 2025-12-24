import { CheckCircle, Circle, Clock } from 'lucide-react'

const DAYS = ['일', '월', '화', '수', '목', '금', '토']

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

const TimelineView = ({ weekDates, weekSchedules }) => {
  const isToday = (date) => {
    const today = new Date()
    return date.toDateString() === today.toDateString()
  }

  const isPast = (date) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return date < today
  }

  // 계획과 실행 매칭
  const matchPlanExecution = (daySchedules) => {
    const plan = daySchedules.plan || []
    const execution = daySchedules.execution || []

    // 계획 기준으로 실행 여부 체크
    const matched = plan.map(p => {
      const matchedExec = execution.find(e => 
        e.title === p.title || 
        (e.displayStartTime || e.startTime) === (p.displayStartTime || p.startTime)
      )
      return {
        ...p,
        type: 'plan',
        executed: !!matchedExec,
        executedData: matchedExec,
      }
    })

    // 계획에 없는 실행 추가
    const unplannedExec = execution.filter(e => 
      !plan.some(p => 
        p.title === e.title || 
        (p.displayStartTime || p.startTime) === (e.displayStartTime || e.startTime)
      )
    ).map(e => ({
      ...e,
      type: 'execution',
      unplanned: true,
    }))

    return [...matched, ...unplannedExec].sort((a, b) => {
      const timeA = a.displayStartTime || a.startTime
      const timeB = b.displayStartTime || b.startTime
      return timeA.localeCompare(timeB)
    })
  }

  // 총 시간 계산
  const getTotalHours = (daySchedules, type) => {
    const list = type === 'plan' ? daySchedules.plan : daySchedules.execution
    if (!list) return 0
    return list.reduce((sum, s) => sum + (s.displayDuration || s.duration || 1), 0)
  }

  return (
    <div className="p-4 bg-gray-50 min-h-full">
      <div className="max-w-2xl mx-auto">
        {weekSchedules.map((dayData, dayIdx) => {
          const planHours = getTotalHours(dayData.schedules, 'plan')
          const execHours = getTotalHours(dayData.schedules, 'execution')
          const matched = matchPlanExecution(dayData.schedules)
          const today = isToday(dayData.date)
          const past = isPast(dayData.date)

          return (
            <div key={dayIdx} className="mb-6">
              {/* 날짜 헤더 */}
              <div className={`flex items-center gap-4 mb-3 ${
                today ? 'bg-google-blue text-white rounded-xl px-4 py-3' : ''
              }`}>
                <div className={`text-center ${today ? '' : 'px-4 py-2'}`}>
                  <div className={`text-sm font-medium ${
                    today ? 'text-white/80' : 
                    dayIdx === 0 ? 'text-red-500' : 
                    dayIdx === 6 ? 'text-blue-500' : 'text-gray-500'
                  }`}>
                    {DAYS[dayIdx]}
                  </div>
                  <div className={`text-2xl font-bold ${today ? 'text-white' : 'text-gray-800'}`}>
                    {dayData.date.getDate()}
                  </div>
                </div>
                
                <div className={`flex-1 h-px ${today ? 'bg-white/30' : 'bg-gray-300'}`} />
                
                <div className={`text-sm ${today ? 'text-white/80' : 'text-gray-500'}`}>
                  계획 <span className="font-bold text-google-blue">{planHours.toFixed(1)}h</span>
                  {' / '}
                  실행 <span className="font-bold text-google-green">{execHours.toFixed(1)}h</span>
                </div>
              </div>

              {/* 타임라인 */}
              {matched.length > 0 ? (
                <div className="ml-8 border-l-2 border-gray-200 pl-6 space-y-3">
                  {matched.map((item, idx) => {
                    const colorClass = PASTEL_COLORS[item.color] || PASTEL_COLORS.blue
                    const startTime = item.displayStartTime || item.startTime
                    const endTime = item.displayEndTime || item.endTime
                    
                    return (
                      <div key={idx} className="relative">
                        {/* 타임라인 노드 */}
                        <div className={`absolute -left-[31px] w-4 h-4 rounded-full flex items-center justify-center ${
                          item.executed || item.type === 'execution'
                            ? 'bg-google-green' 
                            : past 
                              ? 'bg-google-red'
                              : 'bg-gray-300'
                        }`}>
                          {item.executed || item.type === 'execution' ? (
                            <CheckCircle className="w-3 h-3 text-white" />
                          ) : (
                            <Circle className="w-3 h-3 text-white" />
                          )}
                        </div>

                        {/* 일정 카드 */}
                        <div className={`rounded-lg p-3 border-l-4 ${colorClass}`}>
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="font-medium text-gray-800">{item.title}</div>
                              {item.content && (
                                <div className="text-sm text-gray-600 mt-0.5">{item.content}</div>
                              )}
                            </div>
                            
                            <div className="flex flex-col items-end gap-1">
                              <div className="flex items-center gap-1 text-xs text-gray-500">
                                <Clock className="w-3 h-3" />
                                {startTime} - {endTime}
                              </div>
                              
                              {/* 상태 뱃지 */}
                              {item.type === 'plan' && (
                                <span className={`text-xs px-2 py-0.5 rounded-full ${
                                  item.executed 
                                    ? 'bg-google-green text-white' 
                                    : past
                                      ? 'bg-google-red text-white'
                                      : 'bg-gray-200 text-gray-600'
                                }`}>
                                  {item.executed ? '완료 ✓' : past ? '미완료' : '예정'}
                                </span>
                              )}
                              
                              {item.unplanned && (
                                <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-600">
                                  추가 학습
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="ml-8 pl-6 py-4 text-gray-400 text-sm">
                  일정이 없습니다
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* 주간 요약 */}
      <div className="max-w-2xl mx-auto mt-8 bg-white rounded-xl p-5 shadow-sm">
        <h3 className="text-lg font-bold text-gray-800 mb-4">📋 주간 요약</h3>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="p-4 bg-google-blue-light rounded-xl">
            <div className="text-2xl font-bold text-google-blue">
              {weekSchedules.reduce((sum, d) => 
                sum + (d.schedules.plan?.length || 0), 0
              )}
            </div>
            <div className="text-sm text-gray-600 mt-1">계획한 일정</div>
          </div>
          <div className="p-4 bg-green-50 rounded-xl">
            <div className="text-2xl font-bold text-google-green">
              {weekSchedules.reduce((sum, d) => 
                sum + (d.schedules.execution?.length || 0), 0
              )}
            </div>
            <div className="text-sm text-gray-600 mt-1">실행한 일정</div>
          </div>
          <div className="p-4 bg-purple-50 rounded-xl">
            <div className="text-2xl font-bold text-purple-600">
              {(() => {
                let completed = 0
                let total = 0
                weekSchedules.forEach(d => {
                  const matched = matchPlanExecution(d.schedules)
                  matched.forEach(m => {
                    if (m.type === 'plan') {
                      total++
                      if (m.executed) completed++
                    }
                  })
                })
                return total > 0 ? Math.round((completed / total) * 100) : 0
              })()}%
            </div>
            <div className="text-sm text-gray-600 mt-1">완료율</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TimelineView

