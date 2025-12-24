import { useState, useEffect } from 'react'
import { Plus, Flame, Trophy, Target, Calendar, ChevronRight, Trash2, Edit2 } from 'lucide-react'
import MissionModal from './MissionModal'

const MissionView = ({ schedules, selectedDate }) => {
  const [activeTab, setActiveTab] = useState('daily') // 'daily' | 'weekly'
  const [missions, setMissions] = useState(() => {
    const saved = localStorage.getItem('missions')
    return saved ? JSON.parse(saved) : { daily: [], weekly: [] }
  })
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingMission, setEditingMission] = useState(null)
  const [streak, setStreak] = useState(() => {
    const saved = localStorage.getItem('missionStreak')
    return saved ? JSON.parse(saved) : { count: 0, lastDate: null }
  })

  // 로컬 스토리지 저장
  useEffect(() => {
    localStorage.setItem('missions', JSON.stringify(missions))
  }, [missions])

  useEffect(() => {
    localStorage.setItem('missionStreak', JSON.stringify(streak))
  }, [streak])

  // 날짜 키 생성
  const getDateKey = (date) => {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  }

  // 주의 시작일 계산
  const getWeekKey = (date) => {
    const d = new Date(date)
    const day = d.getDay()
    d.setDate(d.getDate() - day)
    return getDateKey(d)
  }

  const todayKey = getDateKey(new Date())
  const weekKey = getWeekKey(new Date())

  // 오늘의 미션 필터링
  const getTodayMissions = () => {
    return missions.daily.filter(m => m.dateKey === todayKey)
  }

  // 이번 주 미션 필터링
  const getWeekMissions = () => {
    return missions.weekly.filter(m => m.weekKey === weekKey)
  }

  // 미션 완료 토글
  const toggleMission = (id, type) => {
    setMissions(prev => ({
      ...prev,
      [type]: prev[type].map(m => 
        m.id === id ? { ...m, completed: !m.completed } : m
      )
    }))

    // 스트릭 업데이트
    updateStreak()
  }

  // 스트릭 업데이트
  const updateStreak = () => {
    const today = getDateKey(new Date())
    const todayMissions = getTodayMissions()
    const allCompleted = todayMissions.length > 0 && todayMissions.every(m => m.completed)

    if (allCompleted && streak.lastDate !== today) {
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      const yesterdayKey = getDateKey(yesterday)

      if (streak.lastDate === yesterdayKey) {
        setStreak({ count: streak.count + 1, lastDate: today })
      } else if (streak.lastDate !== today) {
        setStreak({ count: 1, lastDate: today })
      }
    }
  }

  // 미션 추가
  const addMission = (mission) => {
    const newMission = {
      ...mission,
      id: Date.now().toString(),
      completed: false,
      dateKey: mission.type === 'daily' ? todayKey : undefined,
      weekKey: mission.type === 'weekly' ? weekKey : undefined,
    }

    setMissions(prev => ({
      ...prev,
      [mission.type]: [...prev[mission.type], newMission]
    }))
    setIsModalOpen(false)
  }

  // 미션 수정
  const updateMission = (mission) => {
    setMissions(prev => ({
      ...prev,
      [mission.type]: prev[mission.type].map(m => 
        m.id === mission.id ? { ...m, ...mission } : m
      )
    }))
    setIsModalOpen(false)
    setEditingMission(null)
  }

  // 미션 삭제
  const deleteMission = (id, type) => {
    setMissions(prev => ({
      ...prev,
      [type]: prev[type].filter(m => m.id !== id)
    }))
  }

  // 완료율 계산
  const getCompletionRate = (missionList) => {
    if (missionList.length === 0) return 0
    const completed = missionList.filter(m => m.completed).length
    return Math.round((completed / missionList.length) * 100)
  }

  // 일정 기반 자동 미션 생성
  const generateAutoMissions = () => {
    const todaySchedules = {
      plan: schedules.plan?.filter(s => s.startDate <= todayKey && s.endDate >= todayKey) || [],
      execution: schedules.execution?.filter(s => s.startDate <= todayKey && s.endDate >= todayKey) || []
    }

    // 계획 시간 합계
    const totalPlanHours = todaySchedules.plan.reduce((sum, s) => {
      return sum + (s.duration || 1)
    }, 0)

    const autoMissions = []
    
    if (totalPlanHours > 0) {
      autoMissions.push({
        id: 'auto-plan-80',
        title: `계획 달성률 80% 이상`,
        description: `오늘 계획한 ${totalPlanHours.toFixed(1)}시간 중 80% 이상 실행하기`,
        type: 'daily',
        isAuto: true,
        targetHours: totalPlanHours * 0.8,
      })
    }

    return autoMissions
  }

  const todayMissions = getTodayMissions()
  const weekMissions = getWeekMissions()
  const autoMissions = generateAutoMissions()
  const dailyRate = getCompletionRate(todayMissions)
  const weeklyRate = getCompletionRate(weekMissions)

  // 자동 미션 완료 여부 체크
  const checkAutoMissionComplete = (mission) => {
    if (mission.id === 'auto-plan-80') {
      const todayExec = schedules.execution?.filter(s => 
        s.startDate <= todayKey && s.endDate >= todayKey
      ) || []
      const execHours = todayExec.reduce((sum, s) => sum + (s.duration || 1), 0)
      return execHours >= mission.targetHours
    }
    return false
  }

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* 헤더 */}
      <div className="bg-white px-4 py-5 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold text-gray-800">🎯 미션</h1>
          <button
            onClick={() => {
              setEditingMission(null)
              setIsModalOpen(true)
            }}
            className="flex items-center gap-1 px-3 py-2 bg-google-blue text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors"
          >
            <Plus className="w-4 h-4" />
            미션 추가
          </button>
        </div>

        {/* 스트릭 & 통계 */}
        <div className="flex gap-3">
          <div className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl p-4 text-white">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5" />
              <span className="text-sm opacity-90">연속 달성</span>
            </div>
            <div className="text-3xl font-bold mt-1">{streak.count}일</div>
          </div>
          <div className="flex-1 bg-gradient-to-r from-google-blue to-blue-600 rounded-xl p-4 text-white">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5" />
              <span className="text-sm opacity-90">오늘 달성률</span>
            </div>
            <div className="text-3xl font-bold mt-1">{dailyRate}%</div>
          </div>
        </div>
      </div>

      {/* 탭 전환 */}
      <div className="bg-white px-4 py-2 border-b border-gray-200">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('daily')}
            className={`flex-1 py-2.5 rounded-lg font-medium text-sm transition-colors ${
              activeTab === 'daily'
                ? 'bg-google-blue text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Target className="w-4 h-4 inline-block mr-1" />
            오늘의 미션
          </button>
          <button
            onClick={() => setActiveTab('weekly')}
            className={`flex-1 py-2.5 rounded-lg font-medium text-sm transition-colors ${
              activeTab === 'weekly'
                ? 'bg-google-blue text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Calendar className="w-4 h-4 inline-block mr-1" />
            주간 미션
          </button>
        </div>
      </div>

      {/* 미션 목록 */}
      <div className="flex-1 overflow-auto p-4 space-y-4">
        {activeTab === 'daily' ? (
          <>
            {/* 자동 미션 */}
            {autoMissions.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-medium text-gray-500 flex items-center gap-2">
                  <span>🤖 자동 미션</span>
                </h3>
                {autoMissions.map(mission => {
                  const isComplete = checkAutoMissionComplete(mission)
                  return (
                    <div
                      key={mission.id}
                      className={`bg-white rounded-xl p-4 shadow-sm border-l-4 ${
                        isComplete ? 'border-google-green bg-green-50' : 'border-google-blue'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${
                          isComplete 
                            ? 'border-google-green bg-google-green' 
                            : 'border-gray-300'
                        }`}>
                          {isComplete && (
                            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </div>
                        <div className="flex-1">
                          <div className={`font-medium ${isComplete ? 'text-google-green line-through' : 'text-gray-800'}`}>
                            {mission.title}
                          </div>
                          <div className="text-sm text-gray-500 mt-0.5">{mission.description}</div>
                        </div>
                        <span className="text-xs px-2 py-1 bg-blue-100 text-blue-600 rounded-full">자동</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {/* 사용자 미션 */}
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-gray-500">📝 내 미션 ({todayMissions.filter(m => m.completed).length}/{todayMissions.length})</h3>
              {todayMissions.length > 0 ? (
                todayMissions.map(mission => (
                  <MissionItem
                    key={mission.id}
                    mission={mission}
                    onToggle={() => toggleMission(mission.id, 'daily')}
                    onEdit={() => {
                      setEditingMission(mission)
                      setIsModalOpen(true)
                    }}
                    onDelete={() => deleteMission(mission.id, 'daily')}
                  />
                ))
              ) : (
                <div className="bg-white rounded-xl p-8 text-center text-gray-400">
                  <Target className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>오늘의 미션을 추가해보세요!</p>
                  <button
                    onClick={() => {
                      setEditingMission(null)
                      setIsModalOpen(true)
                    }}
                    className="mt-3 text-google-blue font-medium text-sm"
                  >
                    + 미션 추가하기
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-500">📅 이번 주 미션 ({weekMissions.filter(m => m.completed).length}/{weekMissions.length})</h3>
              <span className="text-xs text-gray-400">달성률 {weeklyRate}%</span>
            </div>
            
            {/* 주간 진행 바 */}
            {weekMissions.length > 0 && (
              <div className="bg-white rounded-xl p-4 shadow-sm mb-4">
                <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-google-blue to-purple-500 transition-all duration-500"
                    style={{ width: `${weeklyRate}%` }}
                  />
                </div>
                <div className="flex justify-between mt-2 text-xs text-gray-500">
                  <span>0%</span>
                  <span>50%</span>
                  <span>100%</span>
                </div>
              </div>
            )}

            {weekMissions.length > 0 ? (
              weekMissions.map(mission => (
                <MissionItem
                  key={mission.id}
                  mission={mission}
                  onToggle={() => toggleMission(mission.id, 'weekly')}
                  onEdit={() => {
                    setEditingMission(mission)
                    setIsModalOpen(true)
                  }}
                  onDelete={() => deleteMission(mission.id, 'weekly')}
                />
              ))
            ) : (
              <div className="bg-white rounded-xl p-8 text-center text-gray-400">
                <Calendar className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>이번 주 미션을 추가해보세요!</p>
                <button
                  onClick={() => {
                    setEditingMission(null)
                    setIsModalOpen(true)
                  }}
                  className="mt-3 text-google-blue font-medium text-sm"
                >
                  + 미션 추가하기
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 미션 모달 */}
      {isModalOpen && (
        <MissionModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false)
            setEditingMission(null)
          }}
          onSave={editingMission ? updateMission : addMission}
          editingMission={editingMission}
          defaultType={activeTab}
        />
      )}
    </div>
  )
}

// 미션 아이템 컴포넌트
const MissionItem = ({ mission, onToggle, onEdit, onDelete }) => {
  const [showActions, setShowActions] = useState(false)

  return (
    <div
      className={`bg-white rounded-xl p-4 shadow-sm border-l-4 transition-all ${
        mission.completed 
          ? 'border-google-green bg-green-50/50' 
          : 'border-gray-200 hover:border-google-blue'
      }`}
    >
      <div className="flex items-start gap-3">
        <button
          onClick={onToggle}
          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
            mission.completed 
              ? 'border-google-green bg-google-green' 
              : 'border-gray-300 hover:border-google-blue'
          }`}
        >
          {mission.completed && (
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          )}
        </button>
        
        <div className="flex-1 min-w-0">
          <div className={`font-medium ${mission.completed ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
            {mission.title}
          </div>
          {mission.description && (
            <div className="text-sm text-gray-500 mt-0.5 truncate">{mission.description}</div>
          )}
        </div>

        <button
          onClick={() => setShowActions(!showActions)}
          className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <ChevronRight className={`w-5 h-5 transition-transform ${showActions ? 'rotate-90' : ''}`} />
        </button>
      </div>

      {showActions && (
        <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
          <button
            onClick={onEdit}
            className="flex-1 flex items-center justify-center gap-1 py-2 text-sm text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
            수정
          </button>
          <button
            onClick={onDelete}
            className="flex-1 flex items-center justify-center gap-1 py-2 text-sm text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            삭제
          </button>
        </div>
      )}
    </div>
  )
}

export default MissionView

