import { useState, useRef, useEffect } from 'react'
import { X, GripVertical } from 'lucide-react'

const PASTEL_COLORS = {
  yellow: { bg: 'bg-pastel-yellow', border: 'border-yellow-400' },
  pink: { bg: 'bg-pastel-pink', border: 'border-pink-400' },
  blue: { bg: 'bg-pastel-blue', border: 'border-blue-400' },
  green: { bg: 'bg-pastel-green', border: 'border-green-500' },
  purple: { bg: 'bg-pastel-purple', border: 'border-purple-400' },
  orange: { bg: 'bg-pastel-orange', border: 'border-orange-400' },
  teal: { bg: 'bg-pastel-teal', border: 'border-teal-400' },
  indigo: { bg: 'bg-pastel-indigo', border: 'border-indigo-400' },
  gray: { bg: 'bg-pastel-gray', border: 'border-gray-400' },
}

const ScheduleBlock = ({ 
  schedule, 
  onClick, 
  onDelete, 
  onDragStart,
  onDragEnd,
  onResizeStart,
  hourHeight = 120,
  isDragging = false,
  isResizing = false,
  columnIndex = 0,
  totalColumns = 1,
  textSize = 'medium'
}) => {
  const colorConfig = PASTEL_COLORS[schedule.color] || PASTEL_COLORS.blue
  const blockRef = useRef(null)
  const [resizeMode, setResizeMode] = useState(null) // 'top' | 'bottom' | null
  const longPressTimerRef = useRef(null)
  const wasResizingRef = useRef(false)
  
  // 시간 문자열을 분으로 변환
  const timeToMinutes = (timeStr) => {
    const [hours, minutes] = timeStr.split(':').map(Number)
    return hours * 60 + minutes
  }
  
  // displayStartTime/displayEndTime이 있으면 사용, 없으면 기본값 사용
  const startTime = schedule.displayStartTime || schedule.startTime
  const endTime = schedule.displayEndTime || schedule.endTime
  
  // 시작 시간에서 분만 추출
  const startMinute = parseInt(startTime.split(':')[1]) || 0
  
  // 정확한 duration 계산 (분 단위)
  const startTotalMinutes = timeToMinutes(startTime)
  const endTotalMinutes = timeToMinutes(endTime)
  const durationMinutes = endTotalMinutes - startTotalMinutes
  
  // top offset: 시작 분에 따른 위치 (픽셀)
  const topOffset = (startMinute / 60) * hourHeight
  
  // 높이: duration을 픽셀로 변환
  const height = (durationMinutes / 60) * hourHeight - 4 // 4px 여백
  
  // 수평 위치 계산 (겹치는 일정 처리)
  const widthPercent = 100 / totalColumns
  const leftPercent = columnIndex * widthPercent
  
  // 겹치는 일정 수에 따른 스타일 조정
  const isNarrow = totalColumns >= 3
  const isVeryNarrow = totalColumns >= 4
  const padding = totalColumns > 1 ? 1 : 4

  // 텍스트 크기 설정 (5단계: xsmall, small, medium, large, xlarge)
  const getTitleTextClass = () => {
    if (isVeryNarrow) return 'text-[9px] leading-tight'
    if (isNarrow) return 'text-[10px]'
    
    switch (textSize) {
      case 'xsmall': return 'text-[10px] sm:text-xs'         // 매우 작게 (10px~12px)
      case 'small': return 'text-xs sm:text-sm'              // 작게 (12px~14px)
      case 'medium': return 'text-sm sm:text-base'           // 보통 (14px~16px)
      case 'large': return 'text-base sm:text-lg'            // 크게 (16px~18px)
      case 'xlarge': return 'text-lg sm:text-xl'             // 매우 크게 (18px~20px)
      default: return 'text-sm sm:text-base'
    }
  }

  const getContentTextClass = () => {
    if (isNarrow) return 'text-[8px]'
    
    switch (textSize) {
      case 'xsmall': return 'text-[8px] sm:text-[10px]'      // 매우 작게 (8px~10px)
      case 'small': return 'text-[10px] sm:text-xs'          // 작게 (10px~12px)
      case 'medium': return 'text-xs sm:text-sm'             // 보통 (12px~14px)
      case 'large': return 'text-sm sm:text-base'            // 크게 (14px~16px)
      case 'xlarge': return 'text-base sm:text-lg'           // 매우 크게 (16px~18px)
      default: return 'text-xs sm:text-sm'
    }
  }

  // 다중 날짜 일정인지
  const isMultiDay = schedule.isMultiDay
  const isStartDay = schedule.isStartDay
  const isEndDay = schedule.isEndDay
  
  // 중간 날짜는 리사이즈 불가
  const canResizeTop = !isMultiDay || isStartDay
  const canResizeBottom = !isMultiDay || isEndDay

  const handleDelete = (e) => {
    e.stopPropagation()
    onDelete()
  }

  const handleDragStart = (e) => {
    // 리사이즈 모드일 때는 드래그 방지
    if (resizeMode) {
      e.preventDefault()
      return
    }
    
    e.stopPropagation()
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', schedule.id)
    
    const dragImage = document.createElement('div')
    dragImage.style.opacity = '0'
    document.body.appendChild(dragImage)
    e.dataTransfer.setDragImage(dragImage, 0, 0)
    setTimeout(() => document.body.removeChild(dragImage), 0)
    
    if (onDragStart) {
      onDragStart()
    }
  }

  const handleDragEnd = () => {
    if (onDragEnd) {
      onDragEnd()
    }
  }

  // 리사이즈 시작 (마우스)
  const handleResizeMouseDown = (e, edge) => {
    e.stopPropagation()
    e.preventDefault()
    wasResizingRef.current = true
    
    if (onResizeStart) {
      onResizeStart(schedule, edge, e.clientY)
    }
  }

  // 리사이즈 시작 (터치 - 롱프레스)
  const handleResizeTouchStart = (e, edge) => {
    e.stopPropagation()
    
    longPressTimerRef.current = setTimeout(() => {
      setResizeMode(edge)
      wasResizingRef.current = true
      
      if (onResizeStart) {
        const touch = e.touches[0]
        onResizeStart(schedule, edge, touch.clientY)
      }
    }, 500) // 500ms 롱프레스
  }

  const handleResizeTouchEnd = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current)
      longPressTimerRef.current = null
    }
    setResizeMode(null)
  }

  // 리사이즈 모드 해제
  useEffect(() => {
    if (!isResizing) {
      setResizeMode(null)
    }
  }, [isResizing])

  // 클릭 핸들러 (리사이즈 직후에는 무시)
  const handleClick = (e) => {
    if (wasResizingRef.current) {
      e.stopPropagation()
      wasResizingRef.current = false
      setTimeout(() => {
        wasResizingRef.current = false
      }, 100)
      return
    }
    onClick()
  }

  return (
    <div
      ref={blockRef}
      draggable={!resizeMode}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={handleClick}
      className={`schedule-block absolute rounded-md 
                 ${colorConfig.bg} border-t-4 ${colorConfig.border} group overflow-visible
                 hover:shadow-lg transition-all
                 ${isDragging ? 'opacity-40 z-0' : 'z-[1] hover:z-[2]'}
                 ${isResizing ? 'ring-2 ring-google-blue z-[3]' : ''}
                 ${resizeMode ? 'cursor-ns-resize' : 'cursor-grab active:cursor-grabbing'}`}
      style={{ 
        top: `${topOffset}px`,
        height: `${Math.max(height, 36)}px`,
        left: `calc(${leftPercent}% + ${padding}px)`,
        width: `calc(${widthPercent}% - ${padding * 2}px)`,
        padding: isVeryNarrow ? '2px' : isNarrow ? '4px' : '6px 8px',
      }}
      title={`${schedule.title}${schedule.content ? ` - ${schedule.content}` : ''}\n${startTime} - ${endTime}\n\n드래그: 이동 | 상하 경계: 시간 조절`}
    >
      {/* 상단 리사이즈 핸들 (시작 시간 조절) */}
      {canResizeTop && (
        <div
          className={`absolute top-0 left-0 right-0 h-3 cursor-ns-resize z-10
                     flex items-center justify-center
                     ${resizeMode === 'top' ? 'bg-google-blue/20' : 'hover:bg-black/10'}
                     transition-colors`}
          onMouseDown={(e) => handleResizeMouseDown(e, 'top')}
          onTouchStart={(e) => handleResizeTouchStart(e, 'top')}
          onTouchEnd={handleResizeTouchEnd}
        >
          <div className="w-8 h-1 bg-gray-400/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      )}
      
      {/* 하단 리사이즈 핸들 (종료 시간 조절) */}
      {canResizeBottom && (
        <div
          className={`absolute bottom-0 left-0 right-0 h-3 cursor-ns-resize z-10
                     flex items-center justify-center
                     ${resizeMode === 'bottom' ? 'bg-google-blue/20' : 'hover:bg-black/10'}
                     transition-colors`}
          onMouseDown={(e) => handleResizeMouseDown(e, 'bottom')}
          onTouchStart={(e) => handleResizeTouchStart(e, 'bottom')}
          onTouchEnd={handleResizeTouchEnd}
        >
          <div className="w-8 h-1 bg-gray-400/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      )}

      {/* 드래그 핸들 (좁은 블록에서는 숨김) */}
      {!isNarrow && (
        <div className="absolute left-1 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-60 transition-opacity pointer-events-none">
          <GripVertical className="w-3 h-3 text-gray-500" />
        </div>
      )}

      {/* 삭제 버튼 */}
      <button
        onClick={handleDelete}
        className={`absolute top-1 right-1 rounded-full bg-white/80 opacity-0 group-hover:opacity-100 
                   transition-opacity duration-200 hover:bg-white shadow-sm
                   ${isNarrow ? 'p-0.5' : 'p-1'}`}
        aria-label="삭제"
      >
        <X className={isNarrow ? 'w-2 h-2' : 'w-3 h-3'} />
      </button>

      {/* 다중 날짜 표시 */}
      {isMultiDay && !isNarrow && (
        <div className="absolute top-1 left-5 text-[10px] text-gray-500 bg-white/80 px-1 rounded">
          {isStartDay ? '시작' : isEndDay ? '종료' : '연속'}
        </div>
      )}

      {/* 일정 내용 */}
      <div className={`h-full flex flex-col ${isMultiDay && !isNarrow ? 'pt-4' : ''}`}>
        {/* 일정 제목 */}
        <div className={`font-semibold text-gray-800 truncate ${isNarrow ? 'pr-4' : 'pr-6'} ${getTitleTextClass()}`}>
          {schedule.title}
        </div>

        {/* 세부 내용 (좁은 블록에서는 숨김) */}
        {schedule.content && !isVeryNarrow && (
          <div className={`text-gray-600 mt-0.5 truncate ${getContentTextClass()}`}>
            {schedule.content}
          </div>
        )}
      </div>
    </div>
  )
}

export default ScheduleBlock
