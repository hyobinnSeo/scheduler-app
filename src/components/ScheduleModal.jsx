import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import WheelTimePicker from './WheelTimePicker'

const COLORS = [
  { id: 'yellow', name: '노랑', class: 'bg-pastel-yellow border-yellow-400' },
  { id: 'pink', name: '분홍', class: 'bg-pastel-pink border-pink-400' },
  { id: 'blue', name: '파랑', class: 'bg-pastel-blue border-blue-400' },
  { id: 'green', name: '초록', class: 'bg-pastel-green border-green-500' },
  { id: 'purple', name: '보라', class: 'bg-pastel-purple border-purple-400' },
  { id: 'orange', name: '주황', class: 'bg-pastel-orange border-orange-400' },
  { id: 'teal', name: '청록', class: 'bg-pastel-teal border-teal-400' },
  { id: 'indigo', name: '남색', class: 'bg-pastel-indigo border-indigo-400' },
  { id: 'gray', name: '회색', class: 'bg-pastel-gray border-gray-400' },
]

// 날짜 키 생성 함수
const getDateKey = (date) => {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

// 날짜 키를 Date 객체로 변환
const parseDateTime = (dateKey, timeStr) => {
  const [year, month, day] = dateKey.split('-').map(Number)
  const [hours, minutes] = timeStr.split(':').map(Number)
  return new Date(year, month - 1, day, hours, minutes)
}

const ScheduleModal = ({ isOpen, onClose, onSave, editingSchedule, selectedDate }) => {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    startDate: selectedDate,
    endDate: selectedDate,
    startTime: '09:00',
    endTime: '10:00',
    color: 'blue',
    column: 'plan',
  })
  const [activeTimeField, setActiveTimeField] = useState('start')

  useEffect(() => {
    if (editingSchedule) {
      // 기존 일정의 날짜 파싱
      let startDateObj = selectedDate
      let endDateObj = selectedDate
      
      if (editingSchedule.startDate) {
        const [year, month, day] = editingSchedule.startDate.split('-').map(Number)
        startDateObj = new Date(year, month - 1, day)
      }
      if (editingSchedule.endDate) {
        const [year, month, day] = editingSchedule.endDate.split('-').map(Number)
        endDateObj = new Date(year, month - 1, day)
      }
      
      setFormData({
        id: editingSchedule.id,
        title: editingSchedule.title || '',
        content: editingSchedule.content || '',
        startDate: startDateObj,
        endDate: endDateObj,
        startTime: editingSchedule.startTime || '09:00',
        endTime: editingSchedule.endTime || '10:00',
        color: editingSchedule.color || 'blue',
        column: editingSchedule.column || 'plan',
      })
    } else {
      setFormData({
        title: '',
        content: '',
        startDate: selectedDate,
        endDate: selectedDate,
        startTime: '09:00',
        endTime: '10:00',
        color: 'blue',
        column: 'plan',
      })
    }
    setActiveTimeField('start')
  }, [editingSchedule, isOpen, selectedDate])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.title.trim()) return

    // 시작/종료 DateTime 계산
    const startDateKey = getDateKey(formData.startDate)
    const endDateKey = getDateKey(formData.endDate)
    
    const startDateTime = parseDateTime(startDateKey, formData.startTime)
    const endDateTime = parseDateTime(endDateKey, formData.endTime)
    
    // 종료 시간이 시작 시간보다 이전인지 확인
    if (endDateTime <= startDateTime) {
      alert('종료 시간은 시작 시간보다 늦어야 합니다.')
      return
    }

    // 총 duration 계산 (시간 단위)
    const durationMinutes = (endDateTime - startDateTime) / (1000 * 60)
    const duration = durationMinutes / 60

    onSave({
      ...formData,
      startDate: startDateKey,
      endDate: endDateKey,
      duration,
    })
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40">
      <div
        className="w-full sm:max-w-lg sm:mx-4 bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl animate-slide-up max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 헤더 */}
        <div className="sticky top-0 bg-white flex items-center justify-between px-4 py-3 border-b border-gray-100 z-10">
          <h2 className="text-lg font-semibold text-gray-800">
            {editingSchedule ? '일정 수정' : '새 일정'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-google-gray-light transition-colors"
          >
            <X className="w-5 h-5 text-google-gray" />
          </button>
        </div>

        {/* 폼 */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* 제목 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              일정명 *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="예: 공통수학1"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg 
                       focus:outline-none focus:ring-2 focus:ring-google-blue focus:border-transparent
                       transition-all duration-200"
              required
            />
          </div>

          {/* 세부 내용 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              세부 내용
            </label>
            <input
              type="text"
              name="content"
              value={formData.content}
              onChange={handleChange}
              placeholder="예: 쎈 공통수학 1 - 1단원"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg 
                       focus:outline-none focus:ring-2 focus:ring-google-blue focus:border-transparent
                       transition-all duration-200"
            />
          </div>

          {/* 휠 타임 피커 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              시간 설정
            </label>
            <WheelTimePicker
              startDate={formData.startDate}
              endDate={formData.endDate}
              startTime={formData.startTime}
              endTime={formData.endTime}
              onStartDateChange={(date) => setFormData(prev => ({ ...prev, startDate: date }))}
              onEndDateChange={(date) => setFormData(prev => ({ ...prev, endDate: date }))}
              onStartTimeChange={(time) => setFormData(prev => ({ ...prev, startTime: time }))}
              onEndTimeChange={(time) => setFormData(prev => ({ ...prev, endTime: time }))}
              activeField={activeTimeField}
              setActiveField={setActiveTimeField}
            />
          </div>

          {/* 컬럼 선택 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              구분
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, column: 'plan' }))}
                className={`flex-1 py-2 rounded-lg font-medium transition-all duration-200 ${
                  formData.column === 'plan'
                    ? 'bg-google-blue text-white'
                    : 'bg-google-gray-light text-google-gray hover:bg-gray-200'
                }`}
              >
                계획
              </button>
              <button
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, column: 'execution' }))}
                className={`flex-1 py-2 rounded-lg font-medium transition-all duration-200 ${
                  formData.column === 'execution'
                    ? 'bg-google-green text-white'
                    : 'bg-google-gray-light text-google-gray hover:bg-gray-200'
                }`}
              >
                실행
              </button>
            </div>
          </div>

          {/* 색상 선택 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              색상
            </label>
            <div className="flex flex-wrap gap-2">
              {COLORS.map((color) => (
                <button
                  key={color.id}
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, color: color.id }))}
                  className={`w-9 h-9 rounded-full border-2 transition-all duration-200 ${color.class} ${
                    formData.color === color.id
                      ? 'ring-2 ring-offset-2 ring-google-blue scale-110'
                      : 'hover:scale-105'
                  }`}
                  title={color.name}
                />
              ))}
            </div>
          </div>

          {/* 저장 버튼 */}
          <button
            type="submit"
            className="w-full py-3 bg-google-blue text-white font-medium rounded-lg
                     hover:bg-blue-600 active:scale-[0.98] transition-all duration-200
                     shadow-md hover:shadow-lg"
          >
            {editingSchedule ? '수정하기' : '저장하기'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default ScheduleModal
