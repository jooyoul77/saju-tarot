# 사주·타로 무료 테스트 (한시적)

재미로 보는 사주·타로 정적 페이지입니다. 30일 동안 방문과 '상세 풀이' 클릭이 실제로 생기는지 재는 테스트용이고, 결제·회원가입·LLM 호출은 없습니다.

- 주소: <https://jooyoul77.github.io/saju-tarot/>
- 구성: `index` · `saju`(사주팔자) · `today`(오늘의 운세) · `compat`(궁합) · `newyear`(신년운세) · `tarot`(타로 1장·3장)

## 지키는 것

- **개인정보를 저장하지 않습니다.** 입력한 생년월일·질문은 브라우저 안에서만 계산하고 서버로 보내지 않습니다. 쿠키·localStorage 를 쓰지 않습니다.
- **측정은 숫자만.** 이벤트 이름(`visit` `saju` `tarot` `detail`)과 유입 경로(`fromnaver` `fromgoogle` `fromdirect` `fromother`)만 셉니다. 값은 `assets/analytics.js` 에 있습니다.
- **결제·LLM 없음.** '상세 풀이 보기'는 클릭 수만 세고 안내 문구만 보여 줍니다.
- 모든 결과 화면에 "재미로 보는 운세" 안내가 있습니다. 사주 계산은 입춘 경계만 반영한 근사 계산입니다.

## 타로 이미지

메이저 아르카나 22장을 집 PC의 ComfyUI(FLUX.2 klein, Apache-2.0)로 생성했습니다. 유명 타로 덱 그림을 쓰지 않았고, 그림 안에 카드 이름을 넣지 않았습니다(이름은 페이지 코드로 표시). 같은 화풍·같은 비율(3:5)로 통일했습니다.

## 파일

```
index.html  saju.html  today.html  compat.html  newyear.html  tarot.html
assets/style.css  assets/app.js  assets/tarot.js  assets/analytics.js
assets/tarot/*.jpg (22장)   sitemap.xml  robots.txt  .nojekyll
```
