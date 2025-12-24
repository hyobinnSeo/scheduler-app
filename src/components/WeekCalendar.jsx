import { startOfWeek, addDays, format, isSameDay, isToday } from 'date-fns'
import { ko } from 'date-fns/locale'

const WeekCalendar = ({ selectedDate, setSelectedDate }) => {
  // 해당 주의 일요일부터 시작
  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 0 })
  
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
  
  const dayLabels = ['일', '월', '화', '수', '목', '금', '토']

  return (
    <div className="py-3">
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {days.map((day, index) => {
          const isSelected = isSameDay(day, selectedDate)
          const isTodayDate = isToday(day)
          const isSunday = index === 0
          const isSaturday = index === 6

          return (
            <button
              key={day.toISOString()}
              onClick={() => setSelectedDate(day)}
              className={`flex flex-col items-center py-2 sm:py-3 rounded-xl transition-all duration-200 ${
                isSelected
                  ? 'bg-google-blue text-white shadow-md'
                  : isTodayDate
                  ? 'bg-google-blue-light'
                  : 'hover:bg-google-gray-light'
              }`}
            >
              <span
                className={`text-xs sm:text-sm font-medium mb-1 ${
                  isSelected
                    ? 'text-white'
                    : isSunday
                    ? 'text-google-red'
                    : isSaturday
                    ? 'text-google-blue'
                    : 'text-google-gray'
                }`}
              >
                {dayLabels[index]}
              </span>
              <span
                className={`text-sm sm:text-base font-semibold ${
                  isSelected
                    ? 'text-white'
                    : isTodayDate
                    ? 'text-google-blue'
                    : 'text-gray-800'
                }`}
              >
                {format(day, 'd')}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default WeekCalendar

