# 📅 Scheduler App

React 기반의 일정 관리 스케줄러 애플리케이션입니다. Google 캘린더 스타일의 심플하고 직관적인 UI를 제공합니다.

## ✨ 주요 기능

### 📋 일정 관리
- **계획/실행 분리**: 일정을 계획과 실행으로 구분하여 관리
- **드래그 앤 드롭**: 일정 블록을 드래그하여 시간 및 컬럼 이동
- **리사이즈**: 일정 블록의 상/하단을 드래그하여 시간 조절
- **다중 일정 지원**: 겹치는 일정을 수평 분할하여 표시
- **다중 날짜 일정**: 여러 날에 걸친 일정 생성 및 표시

### 🎨 UI/UX
- **반응형 디자인**: 모바일부터 데스크톱까지 모든 화면 크기 지원
- **파스텔 색상 테마**: 9가지 색상 옵션 (노랑, 핑크, 파랑, 초록, 보라, 주황, 틸, 인디고, 회색)
- **휠 스타일 시간 선택기**: 직관적인 24시간제 시간 설정
- **캘린더 날짜 선택**: 팝업 캘린더로 쉬운 날짜 선택

### ⚙️ 설정
- **그리드 모드**: 1시간 / 30분 / 10분 단위 그리드 선택
- **텍스트 크기**: 5단계 텍스트 크기 조절 (매우 작게 ~ 매우 크게)
- **로컬 스토리지 저장**: 모든 설정과 일정이 브라우저에 자동 저장

### 📊 주간 뷰
- **통계 대시보드**: 주간 일정 통계 시각화
- **요일별 카드**: 카드 형태의 일정 표시
- **히트맵**: 시간대별 일정 밀도 시각화
- **타임라인**: 시간순 일정 목록

## 🛠️ 기술 스택

- **프레임워크**: React 18
- **빌드 도구**: Vite
- **스타일링**: Tailwind CSS
- **아이콘**: Lucide React
- **날짜 처리**: date-fns

## 📁 프로젝트 구조

```
scheduler-app/
├── src/
│   ├── components/
│   │   ├── Header.jsx           # 상단 네비게이션
│   │   ├── Title.jsx            # 편집 가능한 제목
│   │   ├── DateNavigation.jsx   # 날짜 탐색
│   │   ├── WeekCalendar.jsx     # 주간 캘린더
│   │   ├── TimeTable.jsx        # 메인 시간표
│   │   ├── ScheduleBlock.jsx    # 일정 블록
│   │   ├── ScheduleModal.jsx    # 일정 추가/수정 모달
│   │   ├── SettingsModal.jsx    # 설정 모달
│   │   ├── WheelTimePicker.jsx  # 휠 시간 선택기
│   │   ├── BottomNavigation.jsx # 하단 네비게이션
│   │   ├── WeeklyView.jsx       # 주간 뷰 컨테이너
│   │   ├── MissionView.jsx      # 미션 뷰
│   │   └── weekly/              # 주간 뷰 서브 컴포넌트
│   │       ├── AnalyticsDashboard.jsx
│   │       ├── DayCardsView.jsx
│   │       ├── HeatmapView.jsx
│   │       └── TimelineView.jsx
│   ├── App.jsx                  # 메인 앱 컴포넌트
│   ├── main.jsx                 # 엔트리 포인트
│   └── index.css                # 글로벌 스타일
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

## 🚀 시작하기

### 설치

```bash
# 의존성 설치
npm install
```

### 개발 서버 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:5173`으로 접속합니다.

### 프로덕션 빌드

```bash
npm run build
```

### 빌드 미리보기

```bash
npm run preview
```

## 📱 사용 방법

### 일정 추가
1. 하단의 `+` 버튼 클릭
2. 일정 제목, 세부 내용, 색상 선택
3. 시작/종료 시간 설정 (휠 스타일 선택기)
4. 계획/실행 구분 선택
5. 저장

### 일정 수정
- 일정 블록 클릭 → 수정 모달 열기
- 드래그로 시간/컬럼 이동
- 블록 상/하단 드래그로 시간 조절

### 일정 삭제
- 일정 블록 호버 → 우측 상단 X 버튼 클릭

### 설정 변경
- 상단 헤더의 톱니바퀴 아이콘 클릭
- 그리드 모드 및 텍스트 크기 조절

## 📄 라이선스

MIT License

