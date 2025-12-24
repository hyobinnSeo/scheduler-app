import { useState, useRef, useEffect, useCallback } from 'react'
import { ChevronRight, ChevronLeft } from 'lucide-react'
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, addMonths, subMonths, isSameMonth, isSameDay } from 'date-fns'
import { ko } from 'date-fns/locale'

const WheelColumn = ({ items, selectedIndex, onSelect, itemHeight = 44, circular = false }) => {
  const containerRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)
  const startYRef = useRef(0)
  const currentIndexRef = useRef(selectedIndex)

  useEffect(() => {
    currentIndexRef.current = selectedIndex
  }, [selectedIndex])

  // 순환 인덱스 계산
  const getCircularIndex = useCallback((index) => {
    if (!circular) {
      return Math.max(0, Math.min(items.length - 1, index))
    }
    // 순환: 음수면 끝으로, 넘치면 처음으로
    return ((index % items.length) + items.length) % items.length
  }, [circular, items.length])

  const handleWheel = useCallback((e) => {
    e.preventDefault()
    const delta = e.deltaY > 0 ? 1 : -1
    const newIndex = getCircularIndex(currentIndexRef.current + delta)
    if (newIndex !== currentIndexRef.current) {
      currentIndexRef.current = newIndex
      onSelect(newIndex)
    }
  }, [getCircularIndex, onSelect])

  const handleStart = useCallback((clientY) => {
    setIsDragging(true)
    startYRef.current = clientY
  }, [])

  const handleMove = useCallback((clientY) => {
    if (!isDragging) return
    const deltaY = startYRef.current - clientY
    const indexDelta = Math.round(deltaY / itemHeight)
    
    if (indexDelta !== 0) {
      const newIndex = getCircularIndex(currentIndexRef.current + indexDelta)
      if (newIndex !== currentIndexRef.current) {
        currentIndexRef.current = newIndex
        onSelect(newIndex)
        startYRef.current = clientY
      }
    }
  }, [isDragging, itemHeight, getCircularIndex, onSelect])

  const handleEnd = useCallback(() => {
    setIsDragging(false)
  }, [])

  // Touch events
  const handleTouchStart = (e) => handleStart(e.touches[0].clientY)
  const handleTouchMove = (e) => handleMove(e.touches[0].clientY)
  const handleTouchEnd = () => handleEnd()

  // Mouse events
  const handleMouseDown = (e) => handleStart(e.clientY)
  
  useEffect(() => {
    const handleMouseMove = (e) => handleMove(e.clientY)
    const handleMouseUp = () => handleEnd()

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
      return () => {
        document.removeEventListener('mousemove', handleMouseMove)
        document.removeEventListener('mouseup', handleMouseUp)
      }
    }
  }, [isDragging, handleMove, handleEnd])

  // Calculate visible items (show 3 items: previous, current, next)
  const visibleRange = 1

  // 순환 구조에서 표시할 아이템 계산
  const getDisplayItems = () => {
    if (!circular) {
      return items.map((item, index) => ({ item, index, offset: index - selectedIndex }))
    }
    
    // 순환 구조: 선택된 인덱스 주변 아이템들 표시
    const displayItems = []
    for (let i = -visibleRange; i <= visibleRange; i++) {
      const actualIndex = getCircularIndex(selectedIndex + i)
      displayItems.push({
        item: items[actualIndex],
        index: actualIndex,
        offset: i
      })
    }
    return displayItems
  }

  const displayItems = getDisplayItems()

  return (
    <div
      ref={containerRef}
      className="relative h-[132px] overflow-hidden select-none cursor-grab active:cursor-grabbing"
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onMouseDown={handleMouseDown}
    >
      {/* 상단 그라데이션 */}
      <div className="absolute top-0 left-0 right-0 h-10 bg-gradient-to-b from-gray-50 to-transparent z-10 pointer-events-none" />
      
      {/* 선택 하이라이트 */}
      <div className="absolute top-1/2 left-1 right-1 -translate-y-1/2 h-11 bg-white rounded-lg shadow-sm border border-gray-200 pointer-events-none z-0" />
      
      {/* 하단 그라데이션 */}
      <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-gray-50 to-transparent z-10 pointer-events-none" />
      
      {/* 아이템들 */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {circular ? (
          // 순환 구조
          displayItems.map(({ item, index, offset }) => {
            const isSelected = offset === 0
            
            return (
              <div
                key={`${index}-${offset}`}
                onClick={() => onSelect(index)}
                className={`absolute w-full h-11 flex items-center justify-center text-lg font-medium 
                           transition-all duration-200 cursor-pointer
                           ${isSelected ? 'text-google-blue scale-105' : 'text-gray-400 scale-95'}`}
                style={{
                  transform: `translateY(${offset * itemHeight}px) scale(${isSelected ? 1.05 : 0.95})`,
                }}
              >
                {item}
              </div>
            )
          })
        ) : (
          // 일반 구조
          items.map((item, index) => {
            const offset = index - selectedIndex
            const isVisible = Math.abs(offset) <= visibleRange
            const isSelected = offset === 0
            
            return (
              <div
                key={index}
                onClick={() => onSelect(index)}
                className={`absolute w-full h-11 flex items-center justify-center text-lg font-medium 
                           transition-all duration-200 cursor-pointer
                           ${isSelected ? 'text-google-blue scale-105' : 'text-gray-400 scale-95'}
                           ${!isVisible ? 'opacity-0' : 'opacity-100'}`}
                style={{
                  transform: `translateY(${offset * itemHeight}px) scale(${isSelected ? 1.05 : 0.95})`,
                }}
              >
                {item}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

// 간단한 캘린더 컴포넌트
const CalendarPicker = ({ selectedDate, onSelectDate, onClose }) => {
  const [currentMonth, setCurrentMonth] = useState(selectedDate || new Date())
  
  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(monthStart)
  const startDate = startOfWeek(monthStart, { weekStartsOn: 0 })
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 })
  
  const days = []
  let day = startDate
  while (day <= endDate) {
    days.push(day)
    day = addDays(day, 1)
  }
  
  const weekdays = ['일', '월', '화', '수', '목', '금', '토']
  
  return (
    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-lg border border-gray-200 z-50 p-4">
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          className="p-1 hover:bg-gray-100 rounded-full"
        >
          <ChevronLeft className="w-5 h-5 text-gray-600" />
        </button>
        <span className="font-medium text-gray-800">
          {format(currentMonth, 'yyyy년 MM월', { locale: ko })}
        </span>
        <button
          type="button"
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          className="p-1 hover:bg-gray-100 rounded-full"
        >
          <ChevronRight className="w-5 h-5 text-gray-600" />
        </button>
      </div>
      
      {/* 요일 헤더 */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekdays.map((weekday, i) => (
          <div
            key={weekday}
            className={`text-center text-xs font-medium py-1 ${
              i === 0 ? 'text-red-500' : i === 6 ? 'text-blue-500' : 'text-gray-500'
            }`}
          >
            {weekday}
          </div>
        ))}
      </div>
      
      {/* 날짜 그리드 */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((dayItem, i) => {
          const isCurrentMonth = isSameMonth(dayItem, currentMonth)
          const isSelected = isSameDay(dayItem, selectedDate)
          const dayOfWeek = dayItem.getDay()
          
          return (
            <button
              key={i}
              type="button"
              onClick={() => {
                onSelectDate(dayItem)
                onClose()
              }}
              className={`p-2 text-sm rounded-lg transition-colors
                ${!isCurrentMonth ? 'text-gray-300' : ''}
                ${isSelected ? 'bg-google-blue text-white' : 'hover:bg-gray-100'}
                ${isCurrentMonth && !isSelected && dayOfWeek === 0 ? 'text-red-500' : ''}
                ${isCurrentMonth && !isSelected && dayOfWeek === 6 ? 'text-blue-500' : ''}
              `}
            >
              {format(dayItem, 'd')}
            </button>
          )
        })}
      </div>
    </div>
  )
}

const WheelTimePicker = ({ 
  startDate,
  endDate,
  startTime, 
  endTime, 
  onStartDateChange,
  onEndDateChange,
  onStartTimeChange, 
  onEndTimeChange,
  activeField,
  setActiveField
}) => {
  const [showStartCalendar, setShowStartCalendar] = useState(false)
  const [showEndCalendar, setShowEndCalendar] = useState(false)
  
  // 시간 파싱 (24시간제)
  const parseTime = (timeStr) => {
    const [hours, minutes] = timeStr.split(':').map(Number)
    return { hour: hours, minute: minutes }
  }

  // 가장 가까운 10분 단위로 반올림
  const roundToNearest10 = (minute) => {
    return Math.round(minute / 10) * 10 % 60
  }

  const startParsed = parseTime(startTime)
  const endParsed = parseTime(endTime)

  // 선택된 값들 (24시간제)
  const [startHour, setStartHour] = useState(startParsed.hour)
  const [startMinute, setStartMinute] = useState(roundToNearest10(startParsed.minute))
  
  const [endHour, setEndHour] = useState(endParsed.hour)
  const [endMinute, setEndMinute] = useState(roundToNearest10(endParsed.minute))

  // props가 변경되면 내부 상태 업데이트 (편집 모드에서 기존 시간 반영)
  useEffect(() => {
    const parsed = parseTime(startTime)
    setStartHour(parsed.hour)
    setStartMinute(roundToNearest10(parsed.minute))
  }, [startTime])

  useEffect(() => {
    const parsed = parseTime(endTime)
    setEndHour(parsed.hour)
    setEndMinute(roundToNearest10(parsed.minute))
  }, [endTime])

  // 옵션 리스트 (24시간제: 0-23)
  const hours = Array.from({ length: 24 }, (_, i) => i) // 0-23
  const minutes = [0, 10, 20, 30, 40, 50] // 10분 단위

  // 시간을 24시간 형식 문자열로 변환
  const formatTime = (hour, minute) => {
    return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
  }

  // 시작 시간 변경 시
  useEffect(() => {
    const newTime = formatTime(startHour, startMinute)
    if (newTime !== startTime) {
      onStartTimeChange(newTime)
    }
  }, [startHour, startMinute])

  // 종료 시간 변경 시
  useEffect(() => {
    const newTime = formatTime(endHour, endMinute)
    if (newTime !== endTime) {
      onEndTimeChange(newTime)
    }
  }, [endHour, endMinute])

  // 날짜 포맷
  const formatDateStr = (date) => {
    return format(date, 'yy.MM.dd (EEE)', { locale: ko })
  }

  // 24시간제 표시
  const displayStartTime = formatTime(startHour, startMinute)
  const displayEndTime = formatTime(endHour, endMinute)

  // 현재 선택된 인덱스
  const getMinuteIndex = (minute) => {
    const idx = minutes.indexOf(minute)
    return idx >= 0 ? idx : 0
  }

  // 캘린더 외부 클릭 시 닫기
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.calendar-container')) {
        setShowStartCalendar(false)
        setShowEndCalendar(false)
      }
    }
    
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [])

  return (
    <div className="space-y-4">
      {/* 시간 표시 영역 */}
      <div className="flex items-center justify-between bg-gray-50 rounded-xl p-3">
        {/* 시작 시간 */}
        <div className="flex-1 relative calendar-container">
          <button
            type="button"
            onClick={() => setActiveField('start')}
            className={`w-full text-center p-2 rounded-lg transition-all ${
              activeField === 'start' 
                ? 'bg-white shadow-md ring-2 ring-google-blue' 
                : 'hover:bg-gray-100'
            }`}
          >
            <div className="text-xs text-gray-500 mb-1">시작 시간</div>
            <div 
              className="text-sm font-medium text-gray-600 hover:text-google-blue cursor-pointer"
              onClick={(e) => {
                e.stopPropagation()
                setShowStartCalendar(!showStartCalendar)
                setShowEndCalendar(false)
              }}
            >
              {formatDateStr(startDate)}
            </div>
            <div className={`text-lg font-semibold ${activeField === 'start' ? 'text-google-blue' : 'text-gray-800'}`}>
              {displayStartTime}
            </div>
          </button>
          
          {showStartCalendar && (
            <CalendarPicker
              selectedDate={startDate}
              onSelectDate={onStartDateChange}
              onClose={() => setShowStartCalendar(false)}
            />
          )}
        </div>

        {/* 화살표 */}
        <div className="px-2">
          <ChevronRight className="w-5 h-5 text-gray-400" />
        </div>

        {/* 종료 시간 */}
        <div className="flex-1 relative calendar-container">
          <button
            type="button"
            onClick={() => setActiveField('end')}
            className={`w-full text-center p-2 rounded-lg transition-all ${
              activeField === 'end' 
                ? 'bg-white shadow-md ring-2 ring-google-blue' 
                : 'hover:bg-gray-100'
            }`}
          >
            <div className="text-xs text-gray-500 mb-1">종료 시간</div>
            <div 
              className="text-sm font-medium text-gray-600 hover:text-google-blue cursor-pointer"
              onClick={(e) => {
                e.stopPropagation()
                setShowEndCalendar(!showEndCalendar)
                setShowStartCalendar(false)
              }}
            >
              {formatDateStr(endDate)}
            </div>
            <div className={`text-lg font-semibold ${activeField === 'end' ? 'text-google-blue' : 'text-gray-800'}`}>
              {displayEndTime}
            </div>
          </button>
          
          {showEndCalendar && (
            <CalendarPicker
              selectedDate={endDate}
              onSelectDate={onEndDateChange}
              onClose={() => setShowEndCalendar(false)}
            />
          )}
        </div>
      </div>

      {/* 휠 선택기 */}
      <div className="bg-gray-50 rounded-xl p-4">
        <div className="grid grid-cols-2 gap-4">
          {/* 시 (24시간제: 0-23) */}
          <div>
            <div className="text-xs text-center text-gray-500 mb-2">시</div>
            <WheelColumn
              items={hours.map(h => String(h).padStart(2, '0'))}
              selectedIndex={activeField === 'start' ? startHour : endHour}
              onSelect={(index) => {
                if (activeField === 'start') {
                  setStartHour(index)
                } else {
                  setEndHour(index)
                }
              }}
              circular={true}
            />
          </div>

          {/* 분 */}
          <div>
            <div className="text-xs text-center text-gray-500 mb-2">분</div>
            <WheelColumn
              items={minutes.map(m => String(m).padStart(2, '0'))}
              selectedIndex={getMinuteIndex(activeField === 'start' ? startMinute : endMinute)}
              onSelect={(index) => {
                if (activeField === 'start') {
                  setStartMinute(minutes[index])
                } else {
                  setEndMinute(minutes[index])
                }
              }}
              circular={true}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default WheelTimePicker
