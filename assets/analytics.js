/* 방문 측정 — 개인정보 없음. 이벤트 이름과 유입 경로만 센다. 이름·생년월일·질문은 절대 보내지 않는다.
   1) 주 기록: 공개 카운터(abacus) — /get/<ns>/<key> 로 숫자를 읽을 수 있다.
   2) 보조 기록: 구글 폼 — 총 건수 교차 확인용(값은 읽지 않는다).
   스크립트가 막히거나 실패해도 페이지는 그대로 동작한다. */
var NS = "sajutarot1212";
var FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSfsfvYZDMdRAwhRl64ecG3Iy95n1FDAu4j20hH2AJ-GjD10YQ/formResponse";
var ENTRY = "entry.363fe9b4";

var KEYMAP = { pv: "visit" };
function ping(path) {
  path = KEYMAP[path] || path;
  try { (new Image()).src = "https://abacus.jasoncameron.dev/hit/" + NS + "/" + path + "?t=" + Date.now(); } catch (e) {}
}

function refKey() {
  var h = "direct";
  try { h = document.referrer ? new URL(document.referrer).hostname : "direct"; } catch (e) {}
  if (h.indexOf("naver") >= 0) return "fromnaver";
  if (h.indexOf("google") >= 0) return "fromgoogle";
  if (h === "direct") return "fromdirect";
  return "fromother";
}

function track(ev) {
  try {
    ping(ev);
    if (ev === "pv") ping(refKey());
    var ref = "direct";
    try { ref = document.referrer ? new URL(document.referrer).hostname : "direct"; } catch (e) {}
    var body = ENTRY + "=" + encodeURIComponent(ev + "|" + location.pathname + "|" + ref);
    if (navigator.sendBeacon) navigator.sendBeacon(FORM_URL, new Blob([body], { type: "application/x-www-form-urlencoded" }));
  } catch (e) {}
}

track("pv");
