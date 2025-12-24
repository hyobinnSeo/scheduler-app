import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import { addDays, addWeeks, format } from 'date-fns'
import { ko } from 'date-fns/locale'

const DateNavigation = ({ selectedDate, setSelectedDate }) => {
  const goToPrevWeek = () => setSelectedDate(addWeeks(selectedDate, -1))
  const goToPrevDay = () => setSelectedDate(addDays(selectedDate, -1))
  const goToNextDay = () => setSelectedDate(addDays(selectedDate, 1))
  const goToNextWeek = () => setSelectedDate(addWeeks(selectedDate, 1))

  const formattedDate = format(selectedDate, 'yyyy. MM. dd', { locale: ko })
  const dayOfWeek = format(selectedDate, 'EEEE', { locale: ko })

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-4 py-3">
      {/* 이전 주 버튼 */}
      <button
        onClick={goToPrevWeek}
        className="p-2 rounded-full btn-hover hover:bg-google-blue-light"
        aria-label="이전 주"
      >
        <ChevronsLeft className="w-5 h-5 sm:w-6 sm:h-6 text-google-gray" />
      </button>

      {/* 이전 날짜 버튼 */}
      <button
        onClick={goToPrevDay}
        className="p-2 rounded-full btn-hover hover:bg-google-blue-light"
        aria-label="이전 날짜"
      >
        <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 text-google-gray" />
      </button>

      {/* 현재 날짜 표시 */}
      <div className="flex flex-col items-center min-w-[140px] sm:min-w-[180px]">
        <span className="text-base sm:text-lg font-medium text-gray-800">{formattedDate}</span>
        <span className="text-xs sm:text-sm text-google-gray">{dayOfWeek}</span>
      </div>

      {/* 다음 날짜 버튼 */}
      <button
        onClick={goToNextDay}
        className="p-2 rounded-full btn-hover hover:bg-google-blue-light"
        aria-label="다음 날짜"
      >
        <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 text-google-gray" />
      </button>

      {/* 다음 주 버튼 */}
      <button
        onClick={goToNextWeek}
        className="p-2 rounded-full btn-hover hover:bg-google-blue-light"
        aria-label="다음 주"
      >
        <ChevronsRight className="w-5 h-5 sm:w-6 sm:h-6 text-google-gray" />
      </button>
    </div>
  )
}

export default DateNavigation

