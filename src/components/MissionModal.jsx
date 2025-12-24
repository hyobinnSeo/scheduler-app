import { useState, useEffect } from 'react'
import { X, Target, Calendar } from 'lucide-react'

const MissionModal = ({ isOpen, onClose, onSave, editingMission, defaultType = 'daily' }) => {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState(defaultType)

  useEffect(() => {
    if (editingMission) {
      setTitle(editingMission.title || '')
      setDescription(editingMission.description || '')
      setType(editingMission.type || defaultType)
    } else {
      setTitle('')
      setDescription('')
      setType(defaultType)
    }
  }, [editingMission, defaultType])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title.trim()) return

    onSave({
      ...editingMission,
      title: title.trim(),
      description: description.trim(),
      type,
    })
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* 배경 오버레이 */}
      <div 
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />
      
      {/* 모달 */}
      <div className="relative w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-xl animate-slide-up">
        {/* 헤더 */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-800">
            {editingMission ? '미션 수정' : '새 미션 추가'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* 폼 */}
        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          {/* 미션 타입 선택 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              미션 유형
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setType('daily')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 transition-colors ${
                  type === 'daily'
                    ? 'border-google-blue bg-google-blue-light text-google-blue'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                <Target className="w-5 h-5" />
                <span className="font-medium">오늘의 미션</span>
              </button>
              <button
                type="button"
                onClick={() => setType('weekly')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 transition-colors ${
                  type === 'weekly'
                    ? 'border-google-blue bg-google-blue-light text-google-blue'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                <Calendar className="w-5 h-5" />
                <span className="font-medium">주간 미션</span>
              </button>
            </div>
          </div>

          {/* 미션 제목 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              미션 제목 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: 수학 2시간 공부하기"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-google-blue focus:border-transparent transition-all"
              autoFocus
            />
          </div>

          {/* 미션 설명 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              설명 (선택)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="미션에 대한 상세 설명을 입력하세요"
              rows={3}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-google-blue focus:border-transparent transition-all resize-none"
            />
          </div>

          {/* 추천 미션 */}
          {!editingMission && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                💡 추천 미션
              </label>
              <div className="flex flex-wrap gap-2">
                {[
                  '계획 80% 달성하기',
                  '2시간 이상 공부하기',
                  '아침 7시 기상',
                  '운동 30분',
                  '독서 30분',
                  '영어 단어 50개',
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => setTitle(suggestion)}
                    className="px-3 py-1.5 text-sm bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200 transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 버튼 */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 border border-gray-200 rounded-xl font-medium text-gray-600 hover:bg-gray-50 transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="flex-1 py-3 px-4 bg-google-blue text-white rounded-xl font-medium hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {editingMission ? '수정하기' : '추가하기'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default MissionModal

