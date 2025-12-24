import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import AnalyticsDashboard from './weekly/AnalyticsDashboard'
import DayCardsView from './weekly/DayCardsView'
import HeatmapView from './weekly/HeatmapView'
import TimelineView from './weekly/TimelineView'

const VIEW_OPTIONS = [
  { id: 'analytics', label: '통계 대시보드', icon: '📊' },
  { id: 'cards', label: '요일별 카드', icon: '🃏' },
  { id: 'heatmap', label: '히트맵', icon: '🔥' },
  { id: 'timeline', label: '타임라인', icon: '📋' },
]

const WeeklyView = ({ schedules, selectedDate, setSelectedDate }) => {
  const [currentView, setCurrentView] = useState('analytics')
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)

  const currentOption = VIEW_OPTIONS.find(opt => opt.id === currentView)

  // 주의 시작일 (일요일) 계산
  const getWeekStart = (date) => {
    const d = new Date(date)
    const day = d.getDay()
    d.setDate(d.getDate() - day)
    d.setHours(0, 0, 0, 0)
    return d
  }

  // 주의 날짜들 계산
  const getWeekDates = (date) => {
    const weekStart = getWeekStart(date)
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(weekStart)
      d.setDate(weekStart.getDate() + i)
      return d
    })
  }

  const weekDates = getWeekDates(selectedDate)

  // 날짜 키 생성 함수
  const getDateKey = (date) => {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  }

  // 특정 날짜의 일정 가져오기
  const getSchedulesForDate = (date) => {
    const dateKey = getDateKey(date)
    
    const filterSchedulesForDate = (scheduleList) => {
      if (!scheduleList) return []
      
      return scheduleList.filter(schedule => {
        const startDateKey = schedule.startDate
        const endDateKey = schedule.endDate
        return dateKey >= startDateKey && dateKey <= endDateKey
      }).map(schedule => {
        const startDateKey = schedule.startDate
        const endDateKey = schedule.endDate
        
        let displayStartTime = schedule.startTime
        let displayEndTime = schedule.endTime
        
        if (dateKey > startDateKey) displayStartTime = '00:00'
        if (dateKey < endDateKey) displayEndTime = '23:59'
        
        const [startH, startM] = displayStartTime.split(':').map(Number)
        const [endH, endM] = displayEndTime.split(':').map(Number)
        const displayDuration = (endH * 60 + endM - startH * 60 - startM) / 60
        
        return {
          ...schedule,
          displayStartTime,
          displayEndTime,
          displayDuration,
        }
      })
    }
    
    return {
      plan: filterSchedulesForDate(schedules.plan),
      execution: filterSchedulesForDate(schedules.execution)
    }
  }

  // 주간 일정 데이터
  const weekSchedules = weekDates.map(date => ({
    date,
    dateKey: getDateKey(date),
    schedules: getSchedulesForDate(date)
  }))

  const renderView = () => {
    const viewProps = {
      weekDates,
      weekSchedules,
      selectedDate,
      setSelectedDate,
      getDateKey,
    }

    switch (currentView) {
      case 'analytics':
        return <AnalyticsDashboard {...viewProps} />
      case 'cards':
        return <DayCardsView {...viewProps} />
      case 'heatmap':
        return <HeatmapView {...viewProps} />
      case 'timeline':
        return <TimelineView {...viewProps} />
      default:
        return <AnalyticsDashboard {...viewProps} />
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* 뷰 선택 드롭다운 */}
      <div className="p-4 border-b border-gray-200 bg-white relative z-30">
        <div className="relative inline-block">
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-2 px-4 py-2.5 bg-google-blue text-white rounded-lg shadow-md hover:bg-blue-600 transition-colors"
          >
            <span className="text-lg">{currentOption?.icon}</span>
            <span className="font-medium">{currentOption?.label}</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {isDropdownOpen && (
            <>
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setIsDropdownOpen(false)} 
              />
              <div className="absolute top-full left-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50">
                {VIEW_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => {
                      setCurrentView(option.id)
                      setIsDropdownOpen(false)
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-gray-50 transition-colors ${
                      currentView === option.id ? 'bg-google-blue-light text-google-blue' : 'text-gray-700'
                    }`}
                  >
                    <span className="text-lg">{option.icon}</span>
                    <span className="font-medium">{option.label}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* 주간 날짜 표시 */}
        <div className="mt-3 text-sm text-gray-600">
          {weekDates[0].toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })} ~ {weekDates[6].toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })}
        </div>
      </div>

      {/* 선택된 뷰 렌더링 */}
      <div className="flex-1 overflow-auto">
        {renderView()}
      </div>
    </div>
  )
}

export default WeeklyView

