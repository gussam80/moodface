# 오늘의 나 (Today's Me)

사용자가 웹캠으로 얼굴 사진을 촬영하고 오늘의 감정과 원하는 일러스트 스타일을 선택하면, **Google Gemini & Imagen 3 API**를 통해 개성을 유지한 맞춤형 예술 초상화를 제작해 주는 웹 애플리케이션입니다.

---

## 🎨 주요 기능 및 워크플로우

1. **웹캠 촬영**: 브라우저에서 실시간 얼굴 가이드에 맞춰 사진을 촬영합니다.
2. **얼굴 사진 확인**: 촬영된 사진을 확인하고 재촬영 또는 사용 여부를 결정합니다.
3. **오늘의 감정 선택**: 8가지 감정(행복, 평온, 신남, 슬픔, 피곤, 화남, 긴장, 자신감) 중 하나를 선택합니다.
4. **Gemini 비전 분석 & 감정 초상화 생성**: Google Gemini의 비전 모델이 인물의 고유 이목구비와 특징을 분석하고, 감정 표현이 반영된 초상화를 생성합니다.
5. **일러스트 스타일 선택**: 8가지 예술 스타일(원본, 수채화, 연필화, 만화, 팝아트, 빈티지, 파스텔, 흑백드로잉) 중 선택합니다.
6. **최종 일러스트 변환**: Google Imagen 3 모델을 통해 선택한 스타일의 고화질 일러스트를 완성합니다.
7. **JPG 파일 다운로드**: HTML5 Canvas를 통해 흰색 배경의 고화질 JPG 파일(`today-me-YYYY-MM-DD.jpg`)로 다운로드합니다.

---

## 🔒 보안 아키텍처

- **Google Gemini API Key는 클라이언트(React/Vite)에 절대 노출되지 않습니다.**
- Vite 클라이언트 번들에는 어떠한 API Key도 포함되지 않으며, `process.env.GEMINI_API_KEY`는 오직 Express 백엔드 서버(`server/index.js`)에서만 안전하게 관리됩니다.
- Vite 개발 서버 프록시를 통해 `/api` 요청이 안전하게 3001 포트의 백엔드로 전달됩니다.
- 사용자의 얼굴 이미지는 AI 생성 목적으로만 전송되며, 서버나 로컬 스토리지에 영구 저장되지 않습니다.

---

## 🚀 시작하기

### 1. 패키지 설치

```bash
npm install
```

### 2. Google Gemini API Key 설정

프로젝트 루트 디렉터리의 `.env` 파일에 발급받은 Gemini API Key를 입력합니다:

```env
GEMINI_API_KEY=AIzaSy...여기에_본인의_Gemini_API_Key_입력
PORT=3001
```

> **Google Gemini API Key 발급 안내:**
> [Google AI Studio (https://aistudio.google.com/app/apikey)](https://aistudio.google.com/app/apikey)에 접속하여 무료로 새 API Key를 발급받을 수 있습니다.

### 3. 개발 서버 실행

프론트엔드(Vite)와 백엔드(Express) 서버를 동시에 실행합니다:

```bash
npm run dev
```

- Vite 프론트엔드: `http://localhost:5173`
- Express 백엔드: `http://localhost:3001`

### 4. 브라우저 접속

웹 브라우저를 열고 다음 주소로 접속합니다:

👉 **[http://localhost:5173](http://localhost:5173)**

---

## 📂 프로젝트 구조

```
today-me/
├─ package.json
├─ vite.config.js
├─ .env
├─ .env.example
├─ .gitignore
├─ README.md
├─ index.html
│
├─ server/
│  └─ index.js               # Express 서버 (Gemini Vision + Imagen 3 안전 호출 및 프롬프트 조합)
│
└─ src/
   ├─ main.jsx               # React 진입점
   ├─ App.jsx                # 단계별 상태 관리 (State Machine)
   ├─ index.css              # 감성적인 크림/라벤더 UI 스타일링
   │
   ├─ components/
   │  ├─ Camera.jsx          # 웹캠 촬영, 얼굴 가이드, 캡처
   │  ├─ EmotionSelector.jsx # 8가지 감정 카드 선택
   │  ├─ StyleSelector.jsx   # 8가지 일러스트 스타일 선택
   │  ├─ LoadingScreen.jsx   # 순환 메시지 로딩 화면
   │  ├─ ImagePreview.jsx    # 최종 결과 및 JPG 다운로드
   │  └─ StepIndicator.jsx   # 상단 4단계 진행 바
   │
   ├─ services/
   │  └─ imageApi.js         # 백엔드 API 통신 서비스
   │
   └─ utils/
      ├─ camera.js           # Web Camera MediaStream 유틸
      └─ imageUtils.js       # 이미지 리사이징 & Canvas JPG 변환 유틸
```
