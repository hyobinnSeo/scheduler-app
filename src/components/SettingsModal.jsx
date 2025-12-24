import { X, Check } from 'lucide-react'

const SettingsModal = ({ isOpen, onClose, gridMode, setGridMode, textSize, setTextSize }) => {
  const gridOptions = [
    { id: '1hour', label: '1시간', description: '추가 그리드 없음' },
    { id: '30min', label: '30분', description: '30분 단위 그리드' },
    { id: '10min', label: '10분', description: '10분 단위 그리드' },
  ]

  // 텍스트 크기 옵션 (5단계)
  const textSizeOptions = [
    { id: 'xsmall', label: '매우 작게' },
    { id: 'small', label: '작게' },
    { id: 'medium', label: '보통' },
    { id: 'large', label: '크게' },
    { id: 'xlarge', label: '매우 크게' },
  ]

  const currentSizeIndex = textSizeOptions.findIndex(opt => opt.id === textSize)

  // 미리보기 텍스트 크기 클래스
  const getPreviewTitleClass = () => {
    switch (textSize) {
      case 'xsmall': return 'text-[10px]'    // 매우 작게
      case 'small': return 'text-xs'          // 작게
      case 'medium': return 'text-sm'         // 보통
      case 'large': return 'text-base'        // 크게
      case 'xlarge': return 'text-lg'         // 매우 크게
      default: return 'text-sm'
    }
  }

  const getPreviewContentClass = () => {
    switch (textSize) {
      case 'xsmall': return 'text-[8px]'      // 매우 작게
      case 'small': return 'text-[10px]'      // 작게
      case 'medium': return 'text-xs'         // 보통
      case 'large': return 'text-sm'          // 크게
      case 'xlarge': return 'text-base'       // 매우 크게
      default: return 'text-xs'
    }
  }

  if (!isOpen) return null

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm mx-4 bg-white rounded-2xl shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 헤더 */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800">설정</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-google-gray-light transition-colors"
          >
            <X className="w-5 h-5 text-google-gray" />
          </button>
        </div>

        {/* 컨텐츠 */}
        <div className="p-4 space-y-6">
          {/* 그리드 표현 방식 */}
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-3">그리드 표현 방식</h3>
            <div className="space-y-2">
              {gridOptions.map((option) => (
                <button
                  key={option.id}
                  onClick={() => setGridMode(option.id)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border-2 transition-all duration-200 ${
                    gridMode === option.id
                      ? 'border-google-blue bg-google-blue-light'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="text-left">
                    <div className={`font-medium ${gridMode === option.id ? 'text-google-blue' : 'text-gray-800'}`}>
                      {option.label}
                    </div>
                    <div className="text-xs text-gray-500">{option.description}</div>
                  </div>
                  {gridMode === option.id && (
                    <div className="w-6 h-6 rounded-full bg-google-blue flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* 블록 텍스트 크기 */}
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-3">블록 텍스트 크기</h3>
            
            {/* 슬라이더 스타일 선택 */}
            <div className="relative mb-4">
              <div className="flex justify-between mb-2">
                {textSizeOptions.map((option, index) => (
                  <button
                    key={option.id}
                    onClick={() => setTextSize(option.id)}
                    className={`flex-1 text-center py-2 text-xs transition-all ${
                      textSize === option.id
                        ? 'text-google-blue font-medium'
                        : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              
              {/* 슬라이더 트랙 */}
              <div className="relative h-2 bg-gray-200 rounded-full">
                {/* 활성 영역 */}
                <div 
                  className="absolute h-full bg-google-blue rounded-full transition-all"
                  style={{ width: `${(currentSizeIndex / (textSizeOptions.length - 1)) * 100}%` }}
                />
                {/* 점들 */}
                <div className="absolute inset-0 flex justify-between items-center px-0">
                  {textSizeOptions.map((option, index) => (
                    <button
                      key={option.id}
                      onClick={() => setTextSize(option.id)}
                      className={`w-4 h-4 rounded-full border-2 transition-all ${
                        index <= currentSizeIndex
                          ? 'bg-google-blue border-google-blue'
                          : 'bg-white border-gray-300'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* 미리보기 */}
            <div className="p-3 bg-pastel-blue rounded-lg border-t-4 border-blue-400">
              <div className={`font-medium text-gray-800 ${getPreviewTitleClass()}`}>
                일정 제목 예시
              </div>
              <div className={`text-gray-600 mt-1 ${getPreviewContentClass()}`}>
                세부 내용 미리보기
              </div>
            </div>
          </div>
        </div>

        {/* 푸터 */}
        <div className="px-4 pb-4">
          <button
            onClick={onClose}
            className="w-full py-3 bg-google-blue text-white font-medium rounded-xl
                     hover:bg-blue-600 active:scale-[0.98] transition-all duration-200"
          >
            확인
          </button>
        </div>
      </div>
    </div>
  )
}

export default SettingsModal
