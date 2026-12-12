/* 사주·운세 계산 (브라우저 안에서만, 저장 없음). 입춘(2/4) 경계만 반영한 근사 계산. */
var STEMS = "갑을병정무기경신임계".split(""), BRANCHES = "자축인묘진사오미신유술해".split("");
var STEM_EL = ["목","목","화","화","토","토","금","금","수","수"];
var BR_EL = ["수","토","목","목","토","화","화","토","금","금","토","수"];
var ZODIAC = "쥐 소 호랑이 토끼 용 뱀 말 양 원숭이 닭 개 돼지".split(" ");
var EL_ORDER = ["목","화","토","금","수"];
var MONTH_START = [[2,4],[3,6],[4,5],[5,6],[6,6],[7,7],[8,7],[9,8],[10,8],[11,7],[12,7],[1,6]]; /* 인월부터, 근사 절기일 */

function $(id) { return document.getElementById(id); }
function parseDate(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); if (!m) return null; return {y:+m[1], m:+m[2], d:+m[3]}; }
function fnv(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

function yearPillar(b) { var y = b.y; if (b.m < 2 || (b.m === 2 && b.d < 4)) y -= 1; return {s:((y-4)%10+10)%10, b:((y-4)%12+12)%12, y:y}; }
function monthIndex(b) { /* 인월=0 ... 축월=11 */
  for (var i = 11; i >= 0; i--) { var ms = MONTH_START[i];
    if (i === 11) { if ((b.m === 1 && b.d >= ms[1]) || (b.m === 2 && b.d < 4)) return 11; continue; }
    if (b.m > ms[0] || (b.m === ms[0] && b.d >= ms[1])) return i; }
  return 10; /* 1/1~1/5 = 자월 */
}
function monthPillar(b, yp) { var idx = monthIndex(b); var startStem = [2,4,6,8,0][yp.s % 5]; /* 갑기→병인 */
  return {s:(startStem + idx) % 10, b:(idx + 2) % 12}; }
function dayIndex(b) { var days = Math.round((Date.UTC(b.y, b.m-1, b.d) - Date.UTC(2000,0,1)) / 86400000); return (((54 + days) % 60) + 60) % 60; } /* 2000-01-01 = 무오(54) */
function dayPillar(b) { var i = dayIndex(b); return {s:i%10, b:i%12, i:i}; }
function hourPillar(hh, dp) { var br = Math.floor(((hh + 1) % 24) / 2); return {s:((dp.s % 5) * 2 + br) % 10, b:br}; }
function zodiacOf(b) { return ZODIAC[yearPillar(b).b]; }
function pname(p) { return STEMS[p.s] + BRANCHES[p.b]; }
function elOfPillar(p) { return [STEM_EL[p.s], BR_EL[p.b]]; }
function countEl(ps) { var c = {목:0,화:0,토:0,금:0,수:0}; ps.forEach(function (p) { if (!p) return; c[STEM_EL[p.s]]++; c[BR_EL[p.b]]++; }); return c; }
function relEl(a, b) { var i = EL_ORDER.indexOf(a), j = EL_ORDER.indexOf(b);
  if (i === j) return "비화"; if ((i+1)%5 === j) return "생"; if ((j+1)%5 === i) return "피생"; if ((i+2)%5 === j) return "극"; return "피극"; }

function showDisclaimer(el) { el.innerHTML += '<p class="disclaimer">재미로 보는 운세입니다. 정밀 만세력·전문 상담이 아닙니다.</p>'; }

/* ---------- 사주 ---------- */
function runSaju() {
  var b = parseDate($("birth").value); if (!b) { $("out").innerHTML = '<p class="msg">생년월일을 입력해 주세요.</p>'; return; }
  var yp = yearPillar(b), mp = monthPillar(b, yp), dp = dayPillar(b);
  var t = $("btime").value, hp = null; if (t !== "") hp = hourPillar(+t, dp);
  var cs = countEl([yp, mp, dp, hp]);
  var dm = STEM_EL[dp.s];
  var strong = EL_ORDER.slice().sort(function (a, c) { return cs[c] - cs[a]; })[0];
  var weak = EL_ORDER.filter(function (e) { return cs[e] === 0; });
  var h = '<div class="card"><h2>' + b.y + '년 ' + b.m + '월 ' + b.d + '일 사주 (근사 계산)</h2><div class="pillars">' +
    [["시주", hp], ["일주", dp], ["월주", mp], ["연주", yp]].map(function (x) { return '<div><small>' + x[0] + '</small><b>' + (x[1] ? pname(x[1]) : "?") + '</b></div>'; }).join("") + '</div>' +
    '<h2>오행 개수</h2><div class="bars">' + EL_ORDER.map(function (e) { return '<span>' + e + ' ' + cs[e] + '</span>'; }).join("") + '</div>' +
    '<p>띠는 <b>' + ZODIAC[yp.b] + '</b>, 나를 나타내는 일간은 <b>' + STEMS[dp.s] + '(' + dm + ')</b>입니다. ' +
    '가장 많은 기운은 <b>' + strong + '</b>' + (weak.length ? ', 비어 있는 기운은 <b>' + weak.join("·") + '</b>' : '') + '입니다.</p>' +
    '<p class="note">입춘(2월 4일)과 절기일을 단순화한 근사 계산이라 절기 당일 출생은 실제 만세력과 다를 수 있습니다.' + (hp ? '' : ' 태어난 시간을 고르면 시주도 계산합니다.') + '</p></div>';
  $("out").innerHTML = h; showDisclaimer($("out")); track("saju");
}

/* ---------- 오늘의 운세 ---------- */
var TODAY = {
  total: ["흐름이 부드럽습니다. 서두르지 않아도 제때 풀립니다.", "작은 일부터 정리하면 하루가 가벼워집니다.", "기대보다 평범하지만 안정적인 날입니다.", "초반엔 더디고 오후에 속도가 붙습니다.", "한 가지에 집중할수록 결과가 좋은 날입니다.", "예상 밖의 소식이 기분 전환이 됩니다."],
  money: ["새는 지출 하나만 막아도 만족스럽습니다.", "충동구매는 하루만 미루세요.", "작은 이득이 생길 수 있는 날입니다.", "빌려주고 빌리는 일은 조심하세요.", "필요한 것만 사면 마음이 편합니다.", "가계부를 열어보면 좋은 발견이 있습니다."],
  work: ["미뤄 둔 일 하나를 끝내면 개운합니다.", "말보다 기록이 힘이 되는 날입니다.", "협업에서 한 박자 양보하면 이득입니다.", "새로운 시도보다 마무리에 운이 있습니다.", "집중 시간대는 오전입니다.", "도움을 요청하면 의외로 빨리 풀립니다."],
  rel: ["먼저 건넨 안부가 좋은 답으로 돌아옵니다.", "오해는 짧게, 사과는 빠르게 하세요.", "가까운 사람의 말에 귀 기울이면 힌트가 있습니다.", "혼자만의 시간이 관계를 정리해 줍니다.", "웃음이 많은 만남이 기다립니다.", "기대를 조금 낮추면 편안합니다."]
};
function runToday() {
  var b = parseDate($("birth").value), z = $("zodiac").value, key;
  if (b) key = "d" + $("birth").value; else if (z !== "") key = "z" + z; else { $("out").innerHTML = '<p class="msg">생년월일을 입력하거나 띠를 골라 주세요.</p>'; return; }
  var now = new Date(), ds = now.getFullYear() + "-" + (now.getMonth() + 1) + "-" + now.getDate();
  var pick = function (arr, tag) { return arr[fnv(ds + key + tag) % arr.length]; };
  var who = b ? zodiacOf(b) + "띠" : ZODIAC[+z] + "띠";
  $("out").innerHTML = '<div class="card"><h2>' + ds + ' ' + who + ' 오늘의 운세</h2>' +
    '<p><b>총운</b> ' + pick(TODAY.total, "t") + '</p><p><b>재물</b> ' + pick(TODAY.money, "m") + '</p><p><b>일</b> ' + pick(TODAY.work, "w") + '</p><p><b>관계</b> ' + pick(TODAY.rel, "r") + '</p></div>';
  showDisclaimer($("out")); track("saju");
}

/* ---------- 궁합 ---------- */
var HAP = {0:1,1:0,2:11,11:2,3:10,10:3,4:9,9:4,5:8,8:5,6:7,7:6}; /* 육합 */
function runCompat() {
  var a = parseDate($("b1").value), c = parseDate($("b2").value);
  if (!a || !c) { $("out").innerHTML = '<p class="msg">두 사람의 생년월일을 모두 입력해 주세요.</p>'; return; }
  var pa = dayPillar(a), pb = dayPillar(c), ya = yearPillar(a), yb = yearPillar(c);
  var score = 62, notes = [];
  var r = relEl(STEM_EL[pa.s], STEM_EL[pb.s]);
  if (r === "생" || r === "피생") { score += 12; notes.push("서로의 기운을 북돋아 주는 오행 관계"); }
  else if (r === "비화") { score += 6; notes.push("비슷한 기질이라 말이 잘 통하는 관계"); }
  else { score -= 6; notes.push("기질이 달라 부딪히기 쉽지만 보완도 되는 관계"); }
  if (HAP[pa.b] === pb.b) { score += 12; notes.push("일지가 육합이라 정서적으로 편안함"); }
  else if ((pa.b + 6) % 12 === pb.b) { score -= 8; notes.push("일지가 충이라 의견 조율이 필요함"); }
  if (HAP[ya.b] === yb.b) score += 4;
  score += (pa.i + pb.i) % 9 - 3; score = Math.max(35, Math.min(98, score));
  var line = score >= 85 ? "손발이 잘 맞는 편입니다." : score >= 70 ? "서로 맞춰 가면 안정적인 조합입니다." : score >= 55 ? "다름을 인정하면 오래 갑니다." : "대화량을 늘려야 하는 조합입니다.";
  $("out").innerHTML = '<div class="card"><h2>궁합 점수</h2><div class="score">' + score + '점</div><p><b>' + line + '</b></p>' +
    '<p>두 사람의 일주: ' + pname(pa) + ' · ' + pname(pb) + '</p><p>' + notes.join(", ") + '.</p><p class="note">일주·오행만 쓴 단순 계산이며 같은 입력은 항상 같은 점수가 나옵니다.</p></div>';
  showDisclaimer($("out")); track("saju");
}

/* ---------- 신년운세 2027 ---------- */
var NY = {
  목: ["성장", "새 출발", "배움"], 화: ["표현", "인기", "열정"], 토: ["안정", "신뢰", "정리"], 금: ["결단", "성과", "원칙"], 수: ["유연", "지혜", "이동"]
};
var NY_ADV = {목: "씨앗을 여러 곳에 뿌리되 물은 한 곳에 집중하세요.", 화: "열정이 앞서는 해이니 약속은 한 번 더 확인하세요.", 토: "크게 벌리기보다 기반을 단단히 다지면 좋습니다.", 금: "미뤄 둔 결정을 상반기에 매듭지으면 홀가분합니다.", 수: "흐름을 타되 중요한 계약은 천천히 읽으세요."};
function runNewyear() {
  var b = parseDate($("birth").value); if (!b) { $("out").innerHTML = '<p class="msg">생년월일을 입력해 주세요.</p>'; return; }
  var yp = yearPillar(b), dp = dayPillar(b), el = STEM_EL[dp.s], mi = 7; /* 2027 정미년, 미=7 */
  var rel = HAP[yp.b] === mi ? "올해 양띠 해와 합이 되어 협력운이 좋습니다." : (yp.b + 6) % 12 === mi ? "올해 양띠 해와 충이라 변화가 잦으니 여유를 두세요." : "올해 양띠 해와 큰 충돌 없이 무난합니다.";
  var kw = NY[el].slice();
  $("out").innerHTML = '<div class="card"><h2>2027년 정미년 · ' + ZODIAC[yp.b] + '띠</h2><p>' + rel + '</p><p><b>세운 키워드</b></p><div class="bars">' + kw.map(function (k) { return '<span>' + k + '</span>'; }).join("") + '</div><p><b>조언</b> ' + NY_ADV[el] + '</p></div>';
  showDisclaimer($("out")); track("saju");
}

document.addEventListener("DOMContentLoaded", function () {
  var f = $("go"); var fn = {saju: runSaju, today: runToday, compat: runCompat, newyear: runNewyear}[document.body.dataset.page];
  if (!f || !fn) return;
  f.addEventListener("click", function (e) { e.preventDefault(); fn(); });
});
