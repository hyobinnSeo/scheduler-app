import { useRef, useEffect, useMemo, useState, useCallback } from 'react'
import ScheduleBlock from './ScheduleBlock'

const TimeTable = ({ schedules, onEditSchedule, onDeleteSchedule, onMoveSchedule, onResizeSchedule, gridMode = '1hour', textSize = 'medium' }) => {
  const scrollContainerRef = useRef(null)
  const tableContainerRef = useRef(null)
  const headerRef = useRef(null)
  const [draggedSchedule, setDraggedSchedule] = useState(null)
  const [dragOverInfo, setDragOverInfo] = useState(null)
  
  // 리사이즈 상태
  const [resizingSchedule, setResizingSchedule] = useState(null) // { schedule, edge, column }
  const [resizePreview, setResizePreview] = useState(null) // { startTime, endTime }
  
  // 시간 슬롯 생성 (0:00 ~ 23:00)
  const hours = Array.from({ length: 24 }, (_, i) => i)
  
  // 시간 높이 
  const hourHeight = 120

  // gridMode에 따른 스냅 단위 (분)
  const getSnapMinutes = () => {
    if (gridMode === '10min') return 10
    if (gridMode === '30min') return 30
    return 60
  }
  
  const snapMinutes = getSnapMinutes()

  // 페이지 진입 시 06:00 위치로 스크롤
  useEffect(() => {
    if (scrollContainerRef.current) {
      const scrollPosition = 6 * hourHeight
      scrollContainerRef.current.scrollTop = scrollPosition
    }
  }, [])

  // 시간 문자열을 분으로 변환
  const timeToMinutes = (timeStr) => {
    const [hours, minutes] = timeStr.split(':').map(Number)
    return hours * 60 + minutes
  }

  // 분을 시간 문자열로 변환
  const minutesToTime = (totalMinutes) => {
    const clamped = Math.max(0, Math.min(totalMinutes, 24 * 60 - 1))
    const hours = Math.floor(clamped / 60)
    const minutes = clamped % 60
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
  }

  // 일정의 시작/종료 분 가져오기
  const getScheduleTimes = (schedule) => {
    const startTime = schedule.displayStartTime || schedule.startTime
    const endTime = schedule.displayEndTime || schedule.endTime
    return {
      start: timeToMinutes(startTime),
      end: timeToMinutes(endTime)
    }
  }

  // 두 일정이 겹치는지 확인
  const isOverlapping = (schedule1, schedule2) => {
    const times1 = getScheduleTimes(schedule1)
    const times2 = getScheduleTimes(schedule2)
    return times1.start < times2.end && times2.start < times1.end
  }

  // 개선된 위치 계산 알고리즘 (겹치는 일정 수평 분할)
  const calculatePositions = (scheduleList) => {
    if (!scheduleList || scheduleList.length === 0) return []
    
    const sorted = [...scheduleList].sort((a, b) => {
      const timesA = getScheduleTimes(a)
      const timesB = getScheduleTimes(b)
      if (timesA.start !== timesB.start) return timesA.start - timesB.start
      return timesB.end - timesA.end
    })
    
    const groups = []
    const scheduleToGroup = new Map()
    
    sorted.forEach(schedule => {
      const overlappingGroups = new Set()
      
      groups.forEach((group, groupIndex) => {
        for (const member of group) {
          if (isOverlapping(schedule, member)) {
            overlappingGroups.add(groupIndex)
            break
          }
        }
      })
      
      if (overlappingGroups.size === 0) {
        const newGroup = new Set([schedule])
        scheduleToGroup.set(schedule, groups.length)
        groups.push(newGroup)
      } else if (overlappingGroups.size === 1) {
        const groupIndex = [...overlappingGroups][0]
        groups[groupIndex].add(schedule)
        scheduleToGroup.set(schedule, groupIndex)
      } else {
        const groupIndices = [...overlappingGroups].sort((a, b) => a - b)
        const targetGroup = groups[groupIndices[0]]
        
        for (let i = groupIndices.length - 1; i > 0; i--) {
          const mergeIndex = groupIndices[i]
          for (const member of groups[mergeIndex]) {
            targetGroup.add(member)
            scheduleToGroup.set(member, groupIndices[0])
          }
          groups.splice(mergeIndex, 1)
        }
        
        targetGroup.add(schedule)
        scheduleToGroup.set(schedule, groupIndices[0])
        
        groups.forEach((group, newIndex) => {
          for (const member of group) {
            scheduleToGroup.set(member, newIndex)
          }
        })
      }
    })
    
    const positioned = sorted.map(schedule => ({
      ...schedule,
      columnIndex: 0,
      totalColumns: 1
    }))
    
    groups.forEach(group => {
      const groupSchedules = [...group].sort((a, b) => {
        const timesA = getScheduleTimes(a)
        const timesB = getScheduleTimes(b)
        if (timesA.start !== timesB.start) return timesA.start - timesB.start
        return timesB.end - timesA.end
      })
      
      const columnEndTimes = []
      
      groupSchedules.forEach(schedule => {
        const times = getScheduleTimes(schedule)
        const posIndex = positioned.findIndex(p => p.id === schedule.id)
        
        let assignedColumn = -1
        for (let col = 0; col < columnEndTimes.length; col++) {
          if (columnEndTimes[col] <= times.start) {
            assignedColumn = col
            break
          }
        }
        
        if (assignedColumn === -1) {
          assignedColumn = columnEndTimes.length
          columnEndTimes.push(0)
        }
        
        positioned[posIndex].columnIndex = assignedColumn
        columnEndTimes[assignedColumn] = times.end
      })
      
      const maxColumns = columnEndTimes.length
      groupSchedules.forEach(schedule => {
        const posIndex = positioned.findIndex(p => p.id === schedule.id)
        positioned[posIndex].totalColumns = maxColumns
      })
    })
    
    return positioned
  }

  const positionedSchedules = useMemo(() => ({
    plan: calculatePositions(schedules.plan),
    execution: calculatePositions(schedules.execution)
  }), [schedules])

  // 총 시간 계산 함수 (displayDuration 사용)
  const calculateTotalHours = (scheduleList) => {
    if (!scheduleList || scheduleList.length === 0) return 0
    return scheduleList.reduce((total, schedule) => {
      return total + (schedule.displayDuration || schedule.duration || 1)
    }, 0)
  }

  const planHours = calculateTotalHours(schedules.plan)
  const executionHours = calculateTotalHours(schedules.execution)

  const getSchedulesStartingAt = (hour, column) => {
    const scheduleList = column === 'plan' ? positionedSchedules.plan : positionedSchedules.execution
    if (!scheduleList) return []
    
    return scheduleList.filter(schedule => {
      const startTime = schedule.displayStartTime || schedule.startTime
      const startHour = parseInt(startTime.split(':')[0])
      return startHour === hour
    })
  }

  // ==================== 드래그 핸들러 ====================
  
  const handleDragStart = (schedule, column) => {
    const startTime = schedule.displayStartTime || schedule.startTime
    const originalStartMinute = parseInt(startTime.split(':')[1]) || 0
    
    setDraggedSchedule({ 
      ...schedule, 
      originalColumn: column,
      originalStartMinute
    })
  }

  const handleDragEnd = () => {
    setDraggedSchedule(null)
    setDragOverInfo(null)
  }

  const handleDragOver = (e, column) => {
    e.preventDefault()
    
    if (!draggedSchedule || !tableContainerRef.current) return
    
    const tableRect = tableContainerRef.current.getBoundingClientRect()
    const relativeY = e.clientY - tableRect.top
    
    const totalMinutes = (relativeY / hourHeight) * 60
    
    const snappedTotalMinutes = Math.round(totalMinutes / snapMinutes) * snapMinutes
    const clampedMinutes = Math.max(0, Math.min(24 * 60 - 1, snappedTotalMinutes))
    
    const hour = Math.floor(clampedMinutes / 60)
    const snappedMinute = clampedMinutes % 60
    
    setDragOverInfo({ column, hour, snappedMinute, totalMinutes: clampedMinutes })
  }

  const handleDrop = (e, targetColumn) => {
    e.preventDefault()
    
    if (!draggedSchedule || !dragOverInfo || !onMoveSchedule) return
    
    const { totalMinutes } = dragOverInfo
    const originalStartMinute = draggedSchedule.originalStartMinute || 0
    
    let newStartMinutes
    
    if (snapMinutes >= 60) {
      const snappedHour = Math.floor(totalMinutes / 60)
      newStartMinutes = snappedHour * 60 + originalStartMinute
    } else {
      const originalMinuteRemainder = originalStartMinute % snapMinutes
      newStartMinutes = totalMinutes + originalMinuteRemainder
    }
    
    newStartMinutes = Math.max(0, Math.min(newStartMinutes, 24 * 60 - 1))
    
    const originalTimes = getScheduleTimes(draggedSchedule)
    const duration = originalTimes.end - originalTimes.start
    let newEndMinutes = newStartMinutes + duration
    
    if (newEndMinutes > 24 * 60 - 1) {
      newEndMinutes = 24 * 60 - 1
    }
    
    const newStartTime = minutesToTime(newStartMinutes)
    const newEndTime = minutesToTime(newEndMinutes)
    
    onMoveSchedule(
      draggedSchedule.id,
      draggedSchedule.originalColumn,
      targetColumn,
      newStartTime,
      newEndTime
    )
    
    setDraggedSchedule(null)
    setDragOverInfo(null)
  }

  // ==================== 리사이즈 핸들러 ====================
  
  const getMinutesFromY = useCallback((clientY) => {
    if (!tableContainerRef.current) return 0
    
    const tableRect = tableContainerRef.current.getBoundingClientRect()
    const relativeY = clientY - tableRect.top
    const totalMinutes = (relativeY / hourHeight) * 60
    const snappedMinutes = Math.round(totalMinutes / snapMinutes) * snapMinutes
    
    return Math.max(0, Math.min(24 * 60 - 1, snappedMinutes))
  }, [hourHeight, snapMinutes])

  const handleResizeStart = useCallback((schedule, edge, column, clientY) => {
    const times = getScheduleTimes(schedule)
    
    const currentMinutes = clientY ? getMinutesFromY(clientY) : (edge === 'top' ? times.start : times.end)
    const edgeMinutes = edge === 'top' ? times.start : times.end
    const yOffset = currentMinutes - edgeMinutes
    
    setResizingSchedule({ 
      schedule, 
      edge, 
      column,
      originalStart: times.start,
      originalEnd: times.end,
      yOffset
    })
    setResizePreview({
      startTime: schedule.displayStartTime || schedule.startTime,
      endTime: schedule.displayEndTime || schedule.endTime
    })
  }, [getMinutesFromY])

  const handleResizeMove = useCallback((e) => {
    if (!resizingSchedule) return
    
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    const rawMinutes = getMinutesFromY(clientY)
    const { edge, originalStart, originalEnd, yOffset = 0 } = resizingSchedule
    
    const adjustedMinutes = rawMinutes - yOffset
    
    let newStartMinutes = originalStart
    let newEndMinutes = originalEnd
    
    if (edge === 'top') {
      newStartMinutes = Math.min(adjustedMinutes, originalEnd - snapMinutes)
      newStartMinutes = Math.max(0, newStartMinutes)
    } else {
      newEndMinutes = Math.max(adjustedMinutes, originalStart + snapMinutes)
      newEndMinutes = Math.min(24 * 60 - 1, newEndMinutes)
    }
    
    setResizePreview({
      startTime: minutesToTime(newStartMinutes),
      endTime: minutesToTime(newEndMinutes)
    })
  }, [resizingSchedule, getMinutesFromY, snapMinutes])

  const handleResizeEnd = useCallback(() => {
    if (!resizingSchedule || !resizePreview || !onResizeSchedule) {
      setResizingSchedule(null)
      setResizePreview(null)
      return
    }
    
    const { schedule, column } = resizingSchedule
    const { startTime, endTime } = resizePreview
    
    onResizeSchedule(schedule.id, column, startTime, endTime)
    
    setResizingSchedule(null)
    setResizePreview(null)
  }, [resizingSchedule, resizePreview, onResizeSchedule])

  useEffect(() => {
    if (!resizingSchedule) return
    
    const handleMove = (e) => {
      e.preventDefault()
      handleResizeMove(e)
    }
    
    const handleEnd = () => {
      handleResizeEnd()
    }
    
    document.addEventListener('mousemove', handleMove)
    document.addEventListener('mouseup', handleEnd)
    document.addEventListener('touchmove', handleMove, { passive: false })
    document.addEventListener('touchend', handleEnd)
    
    return () => {
      document.removeEventListener('mousemove', handleMove)
      document.removeEventListener('mouseup', handleEnd)
      document.removeEventListener('touchmove', handleMove)
      document.removeEventListener('touchend', handleEnd)
    }
  }, [resizingSchedule, handleResizeMove, handleResizeEnd])

  const handleBlockResizeStart = (schedule, edge, column, clientY) => {
    handleResizeStart(schedule, edge, column, clientY)
  }

  // 서브 슬롯 렌더링
  const renderSubSlots = () => {
    if (gridMode === '1hour') return null
    
    const subSlots = gridMode === '30min' ? [30] : [10, 20, 30, 40, 50]
    
    return subSlots.map((minute, idx) => (
      <div
        key={minute}
        className="absolute left-0 right-0 border-t border-dashed border-gray-300 pointer-events-none"
        style={{ top: `${((idx + 1) * 100) / (subSlots.length + 1)}%` }}
      />
    ))
  }

  // 드래그 프리뷰 렌더링
  const renderDragPreview = (column) => {
    if (!draggedSchedule || !dragOverInfo || dragOverInfo.column !== column) return null
    
    const { totalMinutes } = dragOverInfo
    const originalStartMinute = draggedSchedule.originalStartMinute || 0
    const originalTimes = getScheduleTimes(draggedSchedule)
    const duration = originalTimes.end - originalTimes.start
    const height = (duration / 60) * hourHeight - 4
    
    let displayStartMinutes
    if (snapMinutes >= 60) {
      const snappedHour = Math.floor(totalMinutes / 60)
      displayStartMinutes = snappedHour * 60 + originalStartMinute
    } else {
      const originalMinuteRemainder = originalStartMinute % snapMinutes
      displayStartMinutes = totalMinutes + originalMinuteRemainder
    }
    
    displayStartMinutes = Math.max(0, Math.min(displayStartMinutes, 24 * 60 - 1))
    
    const topPosition = (displayStartMinutes / 60) * hourHeight
    
    const displayStartTime = minutesToTime(displayStartMinutes)
    const displayEndTime = minutesToTime(Math.min(displayStartMinutes + duration, 24 * 60 - 1))
    
    // 분할된 블록의 너비 계산
    const columnIndex = draggedSchedule.columnIndex || 0
    const totalColumns = draggedSchedule.totalColumns || 1
    const widthPercent = 100 / totalColumns
    const leftPercent = columnIndex * widthPercent
    const padding = totalColumns > 1 ? 1 : 4
    
    return (
      <div
        className="absolute bg-google-blue/30 border-2 border-dashed border-google-blue rounded-md pointer-events-none z-10"
        style={{
          top: `${topPosition}px`,
          height: `${Math.max(height, 36)}px`,
          left: `calc(${leftPercent}% + ${padding}px)`,
          width: `calc(${widthPercent}% - ${padding * 2}px)`,
        }}
      >
        <div className="p-2 text-xs text-google-blue font-medium truncate">
          {draggedSchedule.title}
          <span className="ml-2 opacity-70">
            {displayStartTime} - {displayEndTime}
          </span>
        </div>
      </div>
    )
  }

  // 리사이즈 프리뷰 렌더링
  const renderResizePreview = (column) => {
    if (!resizingSchedule || !resizePreview || resizingSchedule.column !== column) return null
    
    const { startTime, endTime } = resizePreview
    const startMinutes = timeToMinutes(startTime)
    const endMinutes = timeToMinutes(endTime)
    const duration = endMinutes - startMinutes
    
    const startHour = Math.floor(startMinutes / 60)
    const startMinute = startMinutes % 60
    const topOffset = startHour * hourHeight + (startMinute / 60) * hourHeight
    const height = (duration / 60) * hourHeight - 4
    
    // 분할된 블록의 너비 계산
    const schedule = resizingSchedule.schedule
    const columnIndex = schedule.columnIndex || 0
    const totalColumns = schedule.totalColumns || 1
    const widthPercent = 100 / totalColumns
    const leftPercent = columnIndex * widthPercent
    const padding = totalColumns > 1 ? 1 : 4
    
    return (
      <div
        className="absolute bg-google-green/30 border-2 border-dashed border-google-green rounded-md pointer-events-none z-20"
        style={{
          top: `${topOffset}px`,
          height: `${Math.max(height, 36)}px`,
          left: `calc(${leftPercent}% + ${padding}px)`,
          width: `calc(${widthPercent}% - ${padding * 2}px)`,
        }}
      >
        <div className="p-2 text-xs text-google-green font-medium truncate">
          {schedule.title}
          <span className="ml-2 opacity-70">
            {startTime} - {endTime}
          </span>
        </div>
      </div>
    )
  }

  return (
    <div 
      ref={scrollContainerRef}
      className="h-full bg-white rounded-lg shadow-sm border border-gray-100 overflow-y-auto"
    >
      {/* 컬럼 헤더 */}
      <div ref={headerRef} className="sticky top-0 z-20 flex bg-white border-b border-gray-300 shadow-sm">
        <div className="w-16 sm:w-20 flex-shrink-0 border-r border-gray-300" />
        <div className="flex-1 py-3 sm:py-4 text-center border-r border-gray-300">
          <div className="text-sm sm:text-base font-medium text-gray-800">계획</div>
          <div className="text-xs sm:text-sm text-google-blue font-medium">총 {planHours.toFixed(1)}h</div>
        </div>
        <div className="flex-1 py-3 sm:py-4 text-center">
          <div className="text-sm sm:text-base font-medium text-gray-800">실행</div>
          <div className="text-xs sm:text-sm text-google-green font-medium">총 {executionHours.toFixed(1)}h</div>
        </div>
      </div>

      {/* 시간표 - 드롭 영역 */}
      <div className="relative" ref={tableContainerRef}>
        {/* 드래그/리사이즈 프리뷰 오버레이 */}
        <div className="absolute inset-0 pointer-events-none" style={{ marginLeft: '4rem' }}>
          <div className="flex h-full">
            <div className="flex-1 relative">
              {renderDragPreview('plan')}
              {renderResizePreview('plan')}
            </div>
            <div className="flex-1 relative">
              {renderDragPreview('execution')}
              {renderResizePreview('execution')}
            </div>
          </div>
        </div>

        {hours.map((hour) => {
          const planSchedules = getSchedulesStartingAt(hour, 'plan')
          const executionSchedules = getSchedulesStartingAt(hour, 'execution')

          return (
            <div 
              key={hour} 
              className="flex border-b border-gray-300 relative"
              style={{ height: `${hourHeight}px` }}
            >
              {/* 시간 표시 */}
              <div className="w-16 sm:w-20 flex-shrink-0 flex items-center justify-end pr-3 border-r border-gray-300">
                <span className="text-sm sm:text-base text-gray-600 font-medium">
                  {String(hour).padStart(2, '0')}:00
                </span>
              </div>

              {/* 계획 컬럼 */}
              <div 
                className={`flex-1 border-r border-gray-300 relative ${
                  draggedSchedule ? 'bg-blue-50/30' : ''
                } ${resizingSchedule ? 'cursor-ns-resize' : ''}`}
                onDragOver={(e) => handleDragOver(e, 'plan')}
                onDrop={(e) => handleDrop(e, 'plan')}
              >
                {renderSubSlots()}
                
                {planSchedules.map(schedule => (
                  <ScheduleBlock
                    key={schedule.id}
                    schedule={schedule}
                    hourHeight={hourHeight}
                    columnIndex={schedule.columnIndex}
                    totalColumns={schedule.totalColumns}
                    textSize={textSize}
                    onClick={() => !resizingSchedule && onEditSchedule(schedule)}
                    onDelete={() => onDeleteSchedule(schedule.id, 'plan')}
                    onDragStart={() => handleDragStart(schedule, 'plan')}
                    onDragEnd={handleDragEnd}
                    onResizeStart={(s, edge, clientY) => handleBlockResizeStart(s, edge, 'plan', clientY)}
                    isDragging={draggedSchedule?.id === schedule.id}
                    isResizing={resizingSchedule?.schedule?.id === schedule.id}
                  />
                ))}
              </div>

              {/* 실행 컬럼 */}
              <div 
                className={`flex-1 relative ${
                  draggedSchedule ? 'bg-green-50/30' : ''
                } ${resizingSchedule ? 'cursor-ns-resize' : ''}`}
                onDragOver={(e) => handleDragOver(e, 'execution')}
                onDrop={(e) => handleDrop(e, 'execution')}
              >
                {renderSubSlots()}
                
                {executionSchedules.map(schedule => (
                  <ScheduleBlock
                    key={schedule.id}
                    schedule={schedule}
                    hourHeight={hourHeight}
                    columnIndex={schedule.columnIndex}
                    totalColumns={schedule.totalColumns}
                    textSize={textSize}
                    onClick={() => !resizingSchedule && onEditSchedule(schedule)}
                    onDelete={() => onDeleteSchedule(schedule.id, 'execution')}
                    onDragStart={() => handleDragStart(schedule, 'execution')}
                    onDragEnd={handleDragEnd}
                    onResizeStart={(s, edge, clientY) => handleBlockResizeStart(s, edge, 'execution', clientY)}
                    isDragging={draggedSchedule?.id === schedule.id}
                    isResizing={resizingSchedule?.schedule?.id === schedule.id}
                  />
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default TimeTable
