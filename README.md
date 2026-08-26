# 🎨 moodface (오늘의 나)

사용자가 웹캠으로 얼굴 사진을 촬영하고 오늘의 감정과 원하는 일러스트 스타일을 선택하면, **Google Gemini & Imagen 3 AI**를 통해 개인의 정체성을 보존한 맞춤형 예술 초상화를 생성하고 다운로드할 수 있는 웹 애플리케이션입니다.

---

## 🔒 보안 및 아키텍처

- **API 키 절대 보호**: `GEMINI_API_KEY`는 브라우저 코드(React/Vite)에 노출되지 않으며, 오직 백엔드 서버(`server/index.js`)의 환경변수(`process.env.GEMINI_API_KEY`)에서만 안전하게 관리됩니다.
- **단일 서버 배포 구조**: Express 서버가 사전 빌드된 프론트엔드 정적 파일(`dist/`)과 `/api/...` 백엔드 엔드포인트를 하나의 웹 서비스로 통합 서비스합니다.
- **클라우드 1-클릭 배포 지원**: Vercel 및 Render 클라우드 배포를 위한 `vercel.json` 및 `render.yaml` 설정 파일이 기본 포함되어 있습니다.

---

## 💻 1. 내 컴퓨터(Windows)에서 실행하기

### 방법 1: 가장 쉬운 방법 (추천)
프로젝트 폴더의 **`실행하기.bat`** 파일을 마우스로 **더블 클릭**합니다.
- 자동으로 서버가 켜지며 기본 웹 브라우저(`http://localhost:3001`)가 열립니다.

### 방법 2: 터미널 명령어로 실행
```bash
npm install
npm run build
npm start
```
브라우저 접속: 👉 **[http://localhost:3001](http://localhost:3001)**

---

## 🚀 2. GitHub에 업로드하기 (GitHub Desktop 기준)

1. **GitHub Desktop** 프로그램을 실행합니다.
2. 상단 메뉴에서 `File` ➔ `Add local repository`를 클릭하고, 본 프로젝트 폴더(`moodface`)를 선택합니다.
3. 좌측 하단 Summary 란에 `Deploy moodface with Gemini API`라고 적고 **`Commit to main`** 버튼을 클릭합니다.
4. 상단의 **`Publish repository`** 버튼을 클릭하여 GitHub에 새 저장소로 업로드(Push)합니다.
   *(※ `.env` 파일은 `.gitignore`에 의해 자동으로 업로드에서 안전하게 제외됩니다.)*

---

## 🌐 3. GitHub 연동으로 1초 만에 무료 배포하기 (Vercel 추천)

1. **[Vercel (https://vercel.com)](https://vercel.com)** 에 접속하여 **`Continue with GitHub`**로 로그인합니다.
2. **`Add New...` ➔ `Project`** 를 클릭합니다.
3. GitHub 목록에서 방금 올린 **`moodface`** 저장소의 **`Import`** 버튼을 클릭합니다.
4. **Environment Variables (환경변수)** 영역에 아래 항목을 입력합니다:
   - **Key**: `GEMINI_API_KEY`
   - **Value**: `AIzaSy...` (본인의 실제 Google Gemini API Key)
   - **`Add`** 버튼 클릭!
5. **`Deploy`** 버튼을 클릭하면 10초 만에 전 세계에 배포됩니다.

---

## 🌍 4. 최종 접속 주소

배포가 완료되면 생성된 고유 주소로 언제 어디서나 접속할 수 있습니다:

👉 **`https://moodface-xxxx.vercel.app`** (또는 Render 주소)
