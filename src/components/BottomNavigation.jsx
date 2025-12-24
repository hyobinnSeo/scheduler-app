import { Home, ClipboardList, Plus, MessageCircle, Calendar } from 'lucide-react'

const BottomNavigation = ({ onAddClick, activeBottomTab, setActiveBottomTab }) => {
  const navItems = [
    { id: 'home', icon: Home, label: '홈' },
    { id: 'mission', icon: ClipboardList, label: '미션' },
    { id: 'add', icon: Plus, label: '', isAddButton: true },
    { id: 'chat', icon: MessageCircle, label: 'Chat' },
    { id: 'schedule', icon: Calendar, label: '일정관리' },
  ]

  return (
    <nav className="w-full bg-white border-t border-gray-200 shadow-[0_-2px_10px_rgba(0,0,0,0.05)] safe-area-bottom">
      <div className="flex items-center justify-around max-w-2xl mx-auto py-2 px-4">
        {navItems.map((item) => {
          if (item.isAddButton) {
            return (
              <button
                key={item.id}
                onClick={onAddClick}
                className="flex items-center justify-center w-12 h-12 bg-google-blue 
                           rounded-full shadow-lg hover:bg-blue-600 active:scale-95 
                           transition-all duration-200"
                aria-label="일정 추가"
              >
                <Plus className="w-6 h-6 text-white" />
              </button>
            )
          }

          const isActive = activeBottomTab === item.id

          return (
            <button
              key={item.id}
              onClick={() => setActiveBottomTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-3 sm:px-4 py-1 rounded-lg 
                         transition-all duration-200 ${
                           isActive
                             ? 'text-google-blue'
                             : 'text-google-gray hover:text-google-blue hover:bg-google-gray-light'
                         }`}
            >
              <item.icon className={`w-5 h-5 sm:w-6 sm:h-6 ${isActive ? 'fill-current' : ''}`} />
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

export default BottomNavigation
