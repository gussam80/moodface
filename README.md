# 🎨 moodface (오늘의 나)

사용자가 웹캠으로 얼굴 사진을 촬영하고 오늘의 감정과 원하는 일러스트 스타일을 선택하면, **AI(OpenAI / Google Gemini)**를 통해 개인의 정체성을 보존한 맞춤형 예술 초상화를 생성하고 다운로드할 수 있는 웹 애플리케이션입니다.

---

## 🔒 보안 및 아키텍처

- **API 키 절대 보호**: API Key는 클라이언트(React/Vite)에 노출되지 않으며, 오직 백엔드 서버(`server/index.js`)의 환경변수(`process.env.OPENAI_API_KEY` 또는 `process.env.GEMINI_API_KEY`)에서만 안전하게 관리됩니다.
- **단일 서버 배포 구조**: Express 서버가 사전 빌드된 프론트엔드 정적 파일(`dist/`)과 `/api/...` 백엔드 엔드포인트를 하나의 웹 서비스로 통합 서비스합니다.
- **Render 클라우드 배포 최적화**: `render.yaml` 설정 파일이 포함되어 있어 Render에서 1-클릭으로 자동 배포할 수 있습니다.

---

## 💻 1. 내 컴퓨터(Windows)에서 실행하기

### 방법 1: 가장 쉬운 방법 (추천)
프로젝트 폴더의 **`실행하기.bat`** 파일을 마우스로 **더블 클릭**합니다.
- 자동으로 서버가 켜지며 기본 웹 브라우저(`http://localhost:3001`)가 열립니다.

### 방법 2: 터미널 명령어로 실행
```bash
# 패키지 설치
npm install

# 프로덕션 빌드 & 실행
npm run build
npm start

# 또는 개발 모드로 실행
npm run dev
```

브라우저 접속:
👉 **[http://localhost:3001](http://localhost:3001)** 또는 **[http://localhost:5173](http://localhost:5173)**

---

## 🚀 2. GitHub에 업로드하기 (GitHub Desktop 기준)

1. **GitHub Desktop** 프로그램을 실행합니다.
2. 상단 메뉴에서 `File` ➔ `Add local repository`를 클릭하고, 본 프로젝트 폴더(`moodface`)를 선택합니다.
3. 좌측 하단 Summary 란에 `Deploy moodface to Render`라고 입력하고 **`Commit to main`** 버튼을 클릭합니다.
4. 상단의 **`Publish repository`** 버튼을 클릭하여 GitHub에 새 저장소로 Push(업로드)합니다.
   *(※ `.env` 및 `node_modules`는 `.gitignore`에 의해 자동으로 업로드에서 안전하게 제외됩니다.)*

---

## 🌐 3. Render에 실제 인터넷 배포하기 (Web Service)

1. **[Render (https://render.com)](https://render.com)**에 로그인합니다.
2. 대시보드 우측 상단 **`New +`** 버튼 ➔ **`Web Service`**를 클릭합니다.
3. GitHub 저장소 목록에서 방금 업로드한 **`moodface`** 저장소를 찾아 **`Connect`**를 클릭합니다.
4. 아래 설정 항목을 확인/입력합니다:

| 설정 항목 | 입력할 내용 |
|---|---|
| **Name** | `moodface-app` (원하는 이름) |
| **Region** | `Singapore` 또는 `Oregon` |
| **Branch** | `main` |
| **Runtime** | `Node` |
| **Build Command** | `npm install && npm run build` |
| **Start Command** | `npm start` |
| **Instance Type** | `Free` |

5. 하단의 **`Environment Variables` (환경변수)** 영역에 사용할 AI API Key를 입력합니다:
   - **OpenAI 사용 시**:
     - Key: `OPENAI_API_KEY`
     - Value: `sk-proj-...` (본인의 실제 OpenAI API Key)
   - **Google Gemini 사용 시**:
     - Key: `GEMINI_API_KEY`
     - Value: `AIzaSy...` (본인의 실제 Gemini API Key)

6. 최하단 **`Deploy Web Service`** 버튼을 클릭합니다.

---

## 🌍 4. 최종 접속 주소

배포가 완료되면 Render 상단에 생성된 인터넷 주소로 누구나 접속할 수 있습니다:

👉 **`https://moodface-app-xxxx.onrender.com`** (Render에서 자동 발급되는 고유 주소)

스마트폰, 태블릿, PC 어디서든 위 주소로 접속하여 웹앱을 사용할 수 있습니다!
