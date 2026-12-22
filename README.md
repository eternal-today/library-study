# library-study

문헌정보학 학점은행 공부용 웹앱(휴대폰·태블릿)입니다. 비밀번호를 기기마다 한 번 넣으면 열립니다.
주소: https://eternal-today.github.io/library-study/

## 어디를 고치면 되나

| 바꾸고 싶은 것 | 고칠 곳 |
|---|---|
| 첫 화면 / 과목 / 공부 / 달력 | `js/screens/` 의 `home.js` / `subject.js` / `lesson.js` / `calendar.js` |
| 오답노트 / 시험 범위 풀기 | `js/screens/` 의 `note.js` / `range.js` |
| 문제 칸(보기 고르기, 채점, 오답노트에 넣고 빼기) | `js/quiz.js` (세 화면이 같이 씀) |
| 공부 화면 순서(목표·정리·문제·교안) | `js/screens/lesson.js` 의 `SECTIONS` 만. 번호와 바로가기 단추는 저절로 맞춰집니다 |
| 화면 하나 더하기 | `js/screens/` 에 파일을 만들고 `js/main.js` 의 `SCREENS` 에 한 줄 |
| 모양 | `css/` (`base` 색·글자·공통, 나머지는 화면별) |
| 교육원 색 | `css/base.css` 의 `.s-여기`, `.s-케이` |
| 기기 저장 | `js/store.js` |
| 기기끼리 기록 맞추기 | `js/sync.js` (별도 Google Apps Script 서버) |
| 잠금·내용 열기 | `js/content.js` |
| 과목·일정·교안·문제, 출석 인정 기간, 시험 범위 | 비공개 저장소 `library-study-content` |

화면 코드에는 과목 이름이나 강의 내용이 들어 있지 않습니다. 내용만 바꾸면 화면 코드는 그대로 둡니다.

## 내용(data/)

모두 AES-GCM으로 암호화한 파일입니다. 교안 원문, 비밀번호, 서버 주소와 토큰은 저장소에 올리지 않습니다.

- `key.json`: 잠금 설정(salt). **바꾸면 모든 기기에서 비밀번호를 다시 넣어야 합니다.**
- `core.bin`: 과목, 일정, 서버 설정
- `quiz/<과목>.bin`: 그 과목 문제 전부(오답노트, 시험 범위 풀기). 강 파일에도 같은 문제가 들어 있고, 둘 다 같은 원본에서 만듭니다
- `lessons/<강 id>.bin`: 강마다 하나. 강을 열 때 받고, 한 번 받은 강은 기기에 남습니다

## 다시 만들기

비공개 저장소 `library-study-content`의 `tools/`를 씁니다.

- 화면(js, css)만 고쳤을 때: `python3 tools/stamp.py <이 저장소>` (판 번호를 바꿔 기기가 새 파일을 받게 합니다)
- 내용을 고쳤을 때: `python3 tools/build.py <content 폴더> <비밀 폴더> <이 저장소> <비번 파일>` (바뀐 강만 다시 암호화합니다)
- 문제를 더할 때: `python3 tools/check_quiz.py <content 폴더> <문제 파일>` 다음에 `build.py`

## 배포

GitHub Pages(main 브랜치, 루트). main에 올리면 몇 분 안에 반영됩니다.
