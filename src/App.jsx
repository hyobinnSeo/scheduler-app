import { useState, useEffect } from 'react'
import Header from './components/Header'
import Title from './components/Title'
import DateNavigation from './components/DateNavigation'
import WeekCalendar from './components/WeekCalendar'
import TimeTable from './components/TimeTable'
import BottomNavigation from './components/BottomNavigation'
import ScheduleModal from './components/ScheduleModal'
import SettingsModal from './components/SettingsModal'
import WeeklyView from './components/WeeklyView'
import MissionView from './components/MissionView'

function App() {
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [title, setTitle] = useState('공부 화이팅!')
  const [activeTab, setActiveTab] = useState('selfleader')
  const [activeBottomTab, setActiveBottomTab] = useState('home')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [editingSchedule, setEditingSchedule] = useState(null)
  const [gridMode, setGridMode] = useState(() => {
    const saved = localStorage.getItem('gridMode')
    return saved || '1hour'
  })
  
  // 텍스트 크기 설정
  const [textSize, setTextSize] = useState(() => {
    const saved = localStorage.getItem('textSize')
    return saved || 'xsmall'
  })
  
  // 일정 데이터: plan과 execution 배열로 관리
  const [schedules, setSchedules] = useState(() => {
    const saved = localStorage.getItem('schedules')
    if (saved) {
      const parsed = JSON.parse(saved)
      // 이전 형식(날짜별)에서 새 형식으로 마이그레이션
      if (parsed.plan || parsed.execution) {
        return parsed
      }
      // 이전 날짜별 형식을 새 형식으로 변환
      const migrated = { plan: [], execution: [] }
      Object.keys(parsed).forEach(dateKey => {
        const daySchedules = parsed[dateKey]
        if (daySchedules.plan) {
          daySchedules.plan.forEach(schedule => {
            migrated.plan.push({
              ...schedule,
              startDate: schedule.startDate || dateKey,
              endDate: schedule.endDate || dateKey
            })
          })
        }
        if (daySchedules.execution) {
          daySchedules.execution.forEach(schedule => {
            migrated.execution.push({
              ...schedule,
              startDate: schedule.startDate || dateKey,
              endDate: schedule.endDate || dateKey
            })
          })
        }
      })
      return migrated
    }
    return { plan: [], execution: [] }
  })

  // 로컬 스토리지에 저장
  useEffect(() => {
    localStorage.setItem('schedules', JSON.stringify(schedules))
  }, [schedules])

  // 그리드 모드 저장
  useEffect(() => {
    localStorage.setItem('gridMode', gridMode)
  }, [gridMode])

  // 텍스트 크기 저장
  useEffect(() => {
    localStorage.setItem('textSize', textSize)
  }, [textSize])

  // 날짜 키 생성 함수
  const getDateKey = (date) => {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  }

  // 두 날짜 비교 (dateKey 형식)
  const compareDates = (dateKey1, dateKey2) => {
    return dateKey1.localeCompare(dateKey2)
  }

  // 현재 날짜에 표시해야 할 일정 가져오기
  const getCurrentSchedules = () => {
    const currentDateKey = getDateKey(selectedDate)
    
    const filterSchedulesForDate = (scheduleList) => {
      if (!scheduleList) return []
      
      return scheduleList.filter(schedule => {
        const startDateKey = schedule.startDate
        const endDateKey = schedule.endDate
        
        // 현재 날짜가 일정의 시작일~종료일 범위 내에 있는지 확인
        return compareDates(currentDateKey, startDateKey) >= 0 && 
               compareDates(currentDateKey, endDateKey) <= 0
      }).map(schedule => {
        const startDateKey = schedule.startDate
        const endDateKey = schedule.endDate
        
        // 현재 날짜에서의 시작/종료 시간 계산
        let displayStartTime = schedule.startTime
        let displayEndTime = schedule.endTime
        
        // 시작일 이후의 날짜라면 00:00부터 시작
        if (compareDates(currentDateKey, startDateKey) > 0) {
          displayStartTime = '00:00'
        }
        
        // 종료일 이전의 날짜라면 23:59까지 표시
        if (compareDates(currentDateKey, endDateKey) < 0) {
          displayEndTime = '23:59'
        }
        
        // 표시용 duration 계산
        const [startH, startM] = displayStartTime.split(':').map(Number)
        const [endH, endM] = displayEndTime.split(':').map(Number)
        const displayDuration = (endH * 60 + endM - startH * 60 - startM) / 60
        
        return {
          ...schedule,
          displayStartTime,
          displayEndTime,
          displayDuration,
          isMultiDay: startDateKey !== endDateKey,
          isStartDay: currentDateKey === startDateKey,
          isEndDay: currentDateKey === endDateKey,
        }
      })
    }
    
    return {
      plan: filterSchedulesForDate(schedules.plan),
      execution: filterSchedulesForDate(schedules.execution)
    }
  }

  // 일정 추가
  const addSchedule = (schedule) => {
    const newSchedule = {
      ...schedule,
      id: Date.now().toString()
    }

    if (schedule.column === 'plan') {
      setSchedules(prev => ({
        ...prev,
        plan: [...prev.plan, newSchedule]
      }))
    } else {
      setSchedules(prev => ({
        ...prev,
        execution: [...prev.execution, newSchedule]
      }))
    }
    
    setIsModalOpen(false)
  }

  // 일정 수정
  const updateSchedule = (schedule) => {
    // 원래 column 확인 (editingSchedule에서)
    const originalColumn = editingSchedule?.column
    const newColumn = schedule.column

    // column이 변경된 경우
    if (originalColumn && originalColumn !== newColumn) {
      // 원래 column에서 삭제하고 새 column에 추가
      if (originalColumn === 'plan') {
        setSchedules(prev => ({
          plan: prev.plan.filter(s => s.id !== schedule.id),
          execution: [...prev.execution, schedule]
        }))
      } else {
        setSchedules(prev => ({
          plan: [...prev.plan, schedule],
          execution: prev.execution.filter(s => s.id !== schedule.id)
        }))
      }
    } else {
      // column이 같은 경우: 해당 column에서 업데이트
      if (schedule.column === 'plan') {
        setSchedules(prev => ({
          ...prev,
          plan: prev.plan.map(s => s.id === schedule.id ? schedule : s)
        }))
      } else {
        setSchedules(prev => ({
          ...prev,
          execution: prev.execution.map(s => s.id === schedule.id ? schedule : s)
        }))
      }
    }

    setIsModalOpen(false)
    setEditingSchedule(null)
  }

  // 일정 삭제
  const deleteSchedule = (scheduleId, column) => {
    if (column === 'plan') {
      setSchedules(prev => ({
        ...prev,
        plan: prev.plan.filter(s => s.id !== scheduleId)
      }))
    } else {
      setSchedules(prev => ({
        ...prev,
        execution: prev.execution.filter(s => s.id !== scheduleId)
      }))
    }
  }

  // 일정 이동 (드래그 앤 드롭)
  const moveSchedule = (scheduleId, fromColumn, toColumn, newStartTime, newEndTime) => {
    // duration 계산
    const [startH, startM] = newStartTime.split(':').map(Number)
    const [endH, endM] = newEndTime.split(':').map(Number)
    const newDuration = (endH * 60 + endM - startH * 60 - startM) / 60

    if (fromColumn === toColumn) {
      // 같은 컬럼 내 이동 (시간만 변경)
      if (fromColumn === 'plan') {
        setSchedules(prev => ({
          ...prev,
          plan: prev.plan.map(s => s.id === scheduleId ? {
            ...s,
            startTime: newStartTime,
            endTime: newEndTime,
            duration: newDuration
          } : s)
        }))
      } else {
        setSchedules(prev => ({
          ...prev,
          execution: prev.execution.map(s => s.id === scheduleId ? {
            ...s,
            startTime: newStartTime,
            endTime: newEndTime,
            duration: newDuration
          } : s)
        }))
      }
    } else {
      // 다른 컬럼으로 이동
      if (fromColumn === 'plan') {
        const schedule = schedules.plan.find(s => s.id === scheduleId)
        if (schedule) {
          setSchedules(prev => ({
            plan: prev.plan.filter(s => s.id !== scheduleId),
            execution: [...prev.execution, {
              ...schedule,
              startTime: newStartTime,
              endTime: newEndTime,
              duration: newDuration,
              column: 'execution'
            }]
          }))
        }
      } else {
        const schedule = schedules.execution.find(s => s.id === scheduleId)
        if (schedule) {
          setSchedules(prev => ({
            plan: [...prev.plan, {
              ...schedule,
              startTime: newStartTime,
              endTime: newEndTime,
              duration: newDuration,
              column: 'plan'
            }],
            execution: prev.execution.filter(s => s.id !== scheduleId)
          }))
        }
      }
    }
  }

  // 일정 리사이즈
  const resizeSchedule = (scheduleId, column, newStartTime, newEndTime) => {
    // duration 계산
    const [startH, startM] = newStartTime.split(':').map(Number)
    const [endH, endM] = newEndTime.split(':').map(Number)
    const newDuration = (endH * 60 + endM - startH * 60 - startM) / 60

    if (column === 'plan') {
      setSchedules(prev => ({
        ...prev,
        plan: prev.plan.map(s => s.id === scheduleId ? {
          ...s,
          startTime: newStartTime,
          endTime: newEndTime,
          duration: newDuration
        } : s)
      }))
    } else {
      setSchedules(prev => ({
        ...prev,
        execution: prev.execution.map(s => s.id === scheduleId ? {
          ...s,
          startTime: newStartTime,
          endTime: newEndTime,
          duration: newDuration
        } : s)
      }))
    }
  }

  // 일정 편집 모드 열기
  const openEditModal = (schedule) => {
    setEditingSchedule(schedule)
    setIsModalOpen(true)
  }

  // 새 일정 모달 열기
  const openNewModal = () => {
    setEditingSchedule(null)
    setIsModalOpen(true)
  }

  return (
    <div className="flex flex-col h-screen w-full bg-gray-50">
      {/* Header - 전체 너비 (미션 탭에서는 숨김) */}
      {activeBottomTab === 'home' && (
        <Header 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          onSettingsClick={() => setIsSettingsOpen(true)}
        />
      )}
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* 하단 탭: 미션 */}
        {activeBottomTab === 'mission' ? (
          <MissionView 
            schedules={schedules}
            selectedDate={selectedDate}
          />
        ) : activeBottomTab === 'chat' ? (
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <div className="text-center text-gray-400">
              <div className="text-6xl mb-4">💬</div>
              <div className="text-xl font-medium">Chat</div>
              <div className="text-sm mt-2">준비 중입니다...</div>
            </div>
          </div>
        ) : activeBottomTab === 'schedule' ? (
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <div className="text-center text-gray-400">
              <div className="text-6xl mb-4">📅</div>
              <div className="text-xl font-medium">일정관리</div>
              <div className="text-sm mt-2">준비 중입니다...</div>
            </div>
          </div>
        ) : (
          /* 홈 탭 - 상단 탭에 따른 분기 */
          activeTab === 'selfleader' ? (
            <>
              {/* Title - 컨텐츠 영역 */}
              <div className="w-full bg-white">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                  <Title title={title} setTitle={setTitle} />
                </div>
              </div>
              
              {/* Date Navigation - 컨텐츠 영역 */}
              <div className="w-full bg-white">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                  <DateNavigation 
                    selectedDate={selectedDate} 
                    setSelectedDate={setSelectedDate} 
                  />
                </div>
              </div>
              
              {/* Week Calendar - 컨텐츠 영역 */}
              <div className="w-full bg-white border-b border-gray-200">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                  <WeekCalendar 
                    selectedDate={selectedDate} 
                    setSelectedDate={setSelectedDate} 
                  />
                </div>
              </div>
              
              {/* Time Table - 컨텐츠 영역 */}
              <div className="flex-1 overflow-hidden bg-white">
                <div className="h-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                  <TimeTable 
                    schedules={getCurrentSchedules()}
                    onEditSchedule={openEditModal}
                    onDeleteSchedule={deleteSchedule}
                    onMoveSchedule={moveSchedule}
                    onResizeSchedule={resizeSchedule}
                    gridMode={gridMode}
                    textSize={textSize}
                  />
                </div>
              </div>
            </>
          ) : activeTab === 'weeklyview' ? (
            <WeeklyView 
              schedules={schedules}
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
            />
          ) : (
            // 팀스케줄러 (추후 구현)
            <div className="flex-1 flex items-center justify-center bg-gray-50">
              <div className="text-center text-gray-400">
                <div className="text-6xl mb-4">👥</div>
                <div className="text-xl font-medium">팀스케줄러</div>
                <div className="text-sm mt-2">준비 중입니다...</div>
              </div>
            </div>
          )
        )}
      </div>
      
      {/* Bottom Navigation - 전체 너비 */}
      <BottomNavigation 
        onAddClick={openNewModal}
        activeBottomTab={activeBottomTab}
        setActiveBottomTab={setActiveBottomTab}
      />
      
      {/* Schedule Modal */}
      {isModalOpen && (
        <ScheduleModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false)
            setEditingSchedule(null)
          }}
          onSave={editingSchedule ? updateSchedule : addSchedule}
          editingSchedule={editingSchedule}
          selectedDate={selectedDate}
        />
      )}

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        gridMode={gridMode}
        setGridMode={setGridMode}
        textSize={textSize}
        setTextSize={setTextSize}
      />
    </div>
  )
}

export default App
