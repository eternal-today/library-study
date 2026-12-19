# library-study

문헌정보학 학점은행 공부용 휴대폰 웹앱입니다. 첫 화면에서 비밀번호를 한 번 넣으면 열립니다.

- `index.html` 한 파일입니다. 교안 내용·일정·동기화 설정은 모두 AES-GCM으로 암호화되어 들어 있습니다(교안 원문은 이 저장소에 없습니다).
- 기록(마지막 강의, 다 봤어요, 글씨 크기)은 기기에 먼저 저장하고, 별도 Google Apps Script 서버와 맞춥니다.

## 다시 만들기
원본(틀, 내용, 암호화 스크립트)은 이 저장소에 두지 않습니다. 비공개 작업 폴더에서
`python3 data.py` → `node enc.mjs data.json 비번파일 blob.json 이전blob.json`(이전 salt 재사용) → 틀에 넣어 `index.html`을 만든 뒤 올립니다.

## 배포
GitHub Pages(main 브랜치, 루트).
