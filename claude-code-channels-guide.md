# Claude Code Channels 설정 가이드

## Claude Code Channels란?

Anthropic이 2026년 3월 20일에 발표한 기능으로, **텔레그램이나 디스코드 같은 메신저에서 Claude Code에게 직접 메시지를 보내 코딩 작업을 시킬 수 있는 기능**이다.

### 핵심 동작 방식

- 메신저 앱에서 지시를 보내면, 로컬에서 돌고 있는 Claude Code 세션이 실제 작업을 수행
- 양방향 통신: 진행 상황, 결과, 완료 알림을 같은 채널로 받아볼 수 있음
- MCP(Model Context Protocol) 서버를 통해 동작
- 클라우드가 아닌 **로컬 세션** 기반으로 작동

### 배경

2026년 초 OpenClaw가 텔레그램/디스코드 등으로 AI 에이전트에게 메시지를 보내는 방식으로 인기를 끌었고, Claude Code Channels는 이에 대한 Anthropic의 공식 대응이다.

---

## 사전 조건

- Claude Code **v2.1.80** 이상 필요
- **claude.ai 로그인** 필수 (API 키 방식 안 됨)
- **Bun** 설치 필요 (`bun --version`으로 확인)
- Teams/Enterprise 조직은 별도 활성화 필요

---

## 텔레그램 연결 (5단계)

### 1단계: 텔레그램 봇 만들기

- 텔레그램에서 `@BotFather` 검색 → `/newbot` 입력
- 이름 설정하면 토큰 발급됨 → 복사

### 2단계: 플러그인 설치

```bash
/plugin install telegram@claude-plugins-official
```

안 찾아지면 먼저:

```bash
/plugin marketplace add anthropics/claude-plugins-official
```

### 3단계: 토큰 등록

```bash
/telegram:configure <BotFather에서 받은 토큰>
```

### 4단계: Channels 모드로 재시작

```bash
claude --channels plugin:telegram@claude-plugins-official
```

### 5단계: 계정 페어링

1. 텔레그램에서 내 봇에게 아무 메시지 보내기
2. 봇이 페어링 코드 답장함
3. Claude Code에서:

```bash
/telegram:access pair <코드>
/telegram:access policy allowlist   # 보안 설정
```

---

## 디스코드 연결 (7단계)

### 1단계: 앱 생성

Discord Developer Portal에서 **New Application** 생성

### 2단계: Bot 설정

**Message Content Intent** 활성화 (중요!)

### 3단계: 서버 초대

- OAuth2 → URL Generator → `bot` 스코프 선택
- 권한: View/Send Messages, Read History, Attach Files, Add Reactions

### 4~7단계: 텔레그램과 동일한 흐름

```bash
/plugin install discord@claude-plugins-official
/discord:configure <토큰>
claude --channels plugin:discord@claude-plugins-official
/discord:access pair <코드>
```

---

## 로컬 테스트 (fakechat)

실제 앱 연결 전에 로컬에서 먼저 체험 가능:

```bash
/plugin install fakechat@claude-plugins-official
claude --channels plugin:fakechat@claude-plugins-official
```

브라우저에서 http://localhost:8787 열면 테스트 가능

---

## 제한사항

- **항상 켜져 있는 건 아님** — 터미널 세션이 열려있어야 메시지를 수신
- Research Preview 단계라 API가 변경될 수 있음 (Q2-Q3 2026 안정화 예상)
- 현재 Anthropic이 관리하는 허용 목록의 플러그인만 지원
- Claude Code는 Anthropic 유료 구독(Pro, Max, Enterprise)에 묶여 있음

---

## 참고 자료

- [VentureBeat - Claude Code Channels](https://venturebeat.com/orchestration/anthropic-just-shipped-an-openclaw-killer-called-claude-code-channels)
- [The Decoder - Always-on AI agent with channels](https://the-decoder.com/anthropic-turns-claude-code-into-an-always-on-ai-agent-with-new-channels-feature/)
- [LowCode Agency - What Is Claude Code Channels](https://www.lowcode.agency/blog/claude-code-channels)
- [Techzine - Anthropic builds OpenClaw rival](https://www.techzine.eu/news/devops/139777/anthropic-builds-openclaw-rival-claude-code-channels/)
