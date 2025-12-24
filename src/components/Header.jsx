import { Menu, RefreshCw, Settings, Calendar } from 'lucide-react'

const Header = ({ activeTab, setActiveTab, onSettingsClick }) => {
  const tabs = [
    { id: 'selfleader', label: '셀프리더' },
    { id: 'weeklyview', label: '위클리뷰' },
    { id: 'teamscheduler', label: '팀스케줄러' }
  ]

  return (
    <header className="w-full bg-white border-b border-gray-200 shadow-sm">
      <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 py-3">
        {/* 햄버거 메뉴 */}
        <button className="p-2 rounded-full btn-hover">
          <Menu className="w-5 h-5 text-google-gray" />
        </button>

        {/* 탭 메뉴 */}
        <div className="flex items-center gap-1 bg-google-gray-light rounded-full p-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-medium rounded-full transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-white text-google-blue shadow-sm'
                  : 'text-google-gray hover:text-google-blue'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 우측 아이콘들 */}
        <div className="flex items-center gap-1">
          <button className="p-2 rounded-full btn-hover">
            <Calendar className="w-5 h-5 text-google-gray" />
          </button>
          <button className="p-2 rounded-full btn-hover hidden sm:block">
            <RefreshCw className="w-5 h-5 text-google-gray" />
          </button>
<button 
          onClick={onSettingsClick}
          className="p-2 rounded-full btn-hover"
        >
          <Settings className="w-5 h-5 text-google-gray" />
        </button>
        </div>
      </div>
    </header>
  )
}

export default Header

