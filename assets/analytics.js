/* 방문 측정: ev/page/ref/v 4개만 전송. 이름·생년월일·질문은 절대 보내지 않는다. 실패해도 페이지는 정상 동작. */
var FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSfsfvYZDMdRAwhRl64ecG3Iy95n1FDAu4j20hH2AJ-GjD10YQ/formResponse";
var ENTRY = "entry.363fe9b4";
function track(ev) { try { var ref = document.referrer ? new URL(document.referrer).hostname : "direct";
  var body = ENTRY + "=" + encodeURIComponent("ev=" + ev + "&page=" + location.pathname + "&ref=" + ref + "&v=1");
  if (navigator.sendBeacon) navigator.sendBeacon(FORM_URL, new Blob([body], {type: "application/x-www-form-urlencoded"}));
  else fetch(FORM_URL, {method: "POST", mode: "no-cors", headers: {"Content-Type": "application/x-www-form-urlencoded"}, body: body}); } catch (e) {} }
track("pv");
