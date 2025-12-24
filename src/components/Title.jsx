import { useState, useRef, useEffect } from 'react'

const Title = ({ title, setTitle }) => {
  const [isEditing, setIsEditing] = useState(false)
  const [tempTitle, setTempTitle] = useState(title)
  const inputRef = useRef(null)

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  const handleSave = () => {
    if (tempTitle.trim()) {
      setTitle(tempTitle.trim())
    } else {
      setTempTitle(title)
    }
    setIsEditing(false)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSave()
    } else if (e.key === 'Escape') {
      setTempTitle(title)
      setIsEditing(false)
    }
  }

  return (
    <div className="flex items-center justify-center pt-3 pb-0">
      {isEditing ? (
        <input
          ref={inputRef}
          type="text"
          value={tempTitle}
          onChange={(e) => setTempTitle(e.target.value.slice(0, 15))}
          onBlur={handleSave}
          onKeyDown={handleKeyDown}
          maxLength={15}
          className="text-lg sm:text-xl font-semibold text-center text-gray-800 bg-google-gray-light 
                     rounded-lg px-4 py-1 outline-none focus:ring-2 focus:ring-google-blue 
                     transition-all duration-200 w-full max-w-md"
          placeholder="제목을 입력하세요"
        />
      ) : (
        <button
          onClick={() => setIsEditing(true)}
          className="px-4 py-1 rounded-lg hover:bg-google-gray-light transition-all duration-200"
        >
          <span className="text-lg sm:text-xl font-semibold text-gray-800">{title}</span>
        </button>
      )}
    </div>
  )
}

export default Title

