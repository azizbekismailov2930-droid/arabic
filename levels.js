/* levels.js - loaded AFTER your main <script>. It re-uses LESSONS, done, cur, T, U, $, go, show, menu, render. */

/* 1. LEVELS: which lesson numbers (0 = lesson 1) belong to which level, easiest first */
const LEVELS = [
 {n:["Alifbo","Алфавит","Alphabet"],
  d:["Harflar va ularning shakllari","Буквы и их формы","The letters and their shapes"], l:[0,1]},
 {n:["Harakatlar","Огласовки","Vowel marks"],
  d:["Fatha, kasra, damma, tanvin, sukun, shadda","Фатха, касра, дамма, танвин, сукун, шадда","Fatha, kasra, damma, tanween, sukun, shadda"], l:[2,3,4,5]},
 {n:["Cho‘zish va yumshoq tovushlar","Долгие и мягкие звуки","Long and soft sounds"],
  d:["Madd harflari va lin harflari","Буквы мадда и лин","Madd letters and līn letters"], l:[6,7]},
 {n:["Tajvid asoslari","Основы таджвида","Tajweed basics"],
  d:["Nun sokin, mim sokin, qalqala","Нун сакина, мим сакина, калькаля","Noon sakinah, meem sakinah, qalqalah"], l:[8,9,10]},
 {n:["Murakkab tajvid","Продвинутый таджвид","Advanced tajweed"],
  d:["Qalin/ingichka harflar va madd turlari","Тяжёлые/лёгкие буквы и виды мадда","Heavy/light letters and kinds of madd"], l:[11,12]}
];
const W = {
  level:["Daraja","Уровень","Level"],
  road:["Sizning yo‘lingiz","Ваш путь","Your path"],
  cont:["Davom etish","Продолжить","Continue"],
  lessons:["dars","уроков","lessons"],
  st_done:["Tugadi ✓","Пройден ✓","Completed ✓"],
  st_open:["Davom eting","В процессе","In progress"],
  st_lock:["🔒 Yopiq","🔒 Закрыт","🔒 Locked"],
  lockTip:["Avval oldingi darsni 80% bilan tugating","Сначала пройдите предыдущий урок на 80%","Finish the previous lesson with 80% first"]
};

/* 2. RULES: lesson i is open only if it is the first one, or lesson i-1 is finished */
const isLocked = i => i > 0 && !done.includes(i - 1);
const levelOf  = i => LEVELS.findIndex(v => v.l.includes(i));
const nextIdx  = () => { for (let i = 0; i < LESSONS.length; i++) if (!done.includes(i)) return i; return 0; };

/* 3. SIDE MENU: grouped by level, locked lessons are disabled */
menu = function(){
  $("#menu").innerHTML = LEVELS.map((v,k) => {
    const dn = v.l.filter(i => done.includes(i)).length;
    return `<div class="lv"><div class="lv-h"><span>${T(W.level)} ${k+1}</span><b>${T(v.n)}</b><em>${dn}/${v.l.length}</em></div>` +
      v.l.map(i => { const lk = isLocked(i);
        return `<button data-i="${i}" ${lk ? `disabled title="${T(W.lockTip)}"` : ""} aria-current="${i===cur}"><span>${i+1}. ${T(LESSONS[i].title)}</span><span>${done.includes(i) ? "✓" : lk ? "🔒" : ""}</span></button>`; }).join("") + `</div>`;
  }).join("");
  $("#prog").style.width = (done.length / LESSONS.length * 100) + "%";
  document.querySelectorAll("#menu button").forEach(b => b.onclick = () => { cur = +b.dataset.i; show(cur); window.scrollTo(0,0); });
};

/* 4. LESSON PAGE: wraps your show(); redirects if locked, adds a level badge on top */
const _show = show;
show = function(i){
  if (isLocked(i)) i = nextIdx();
  _show(i);
  const k = levelOf(i);
  $("#view").insertAdjacentHTML("afterbegin", `<p class="badge">${T(W.level)} ${k+1} · ${T(LEVELS[k].n)}</p>`);
};

/* 5. HOME PAGE: the level roadmap */
function path(){
  let p = $("#path");
  if (!p){ p = document.createElement("section"); p.id = "path"; p.className = "path"; $("#feat").before(p); }
  p.innerHTML = `<h2>${T(W.road)}</h2><div class="steps">` + LEVELS.map((v,k) => {
    const dn = v.l.filter(i => done.includes(i)).length;
    const lk = isLocked(v.l[0]), fin = dn === v.l.length;
    const cls = lk ? "locked" : fin ? "done" : "open";
    const st  = lk ? W.st_lock : fin ? W.st_done : W.st_open;
    return `<button class="step ${cls}" data-lv="${k}" ${lk ? "disabled" : ""}><i>${k+1}</i><div><b>${T(v.n)}</b><span>${T(v.d)} · ${v.l.length} ${T(W.lessons)}</span></div><em>${T(st)}</em></button>`;
  }).join("") + `</div>`;
  p.querySelectorAll(".step:not(:disabled)").forEach(b => b.onclick = () => {
    const v = LEVELS[+b.dataset.lv];
    cur = v.l.find(i => !done.includes(i)) ?? v.l[0];
    go("lessons");
  });
}

/* 6. RENDER: runs your render(), then draws the roadmap and fixes the main button text */
const _render = render;
render = function(){
  _render();
  path();
  $("#go").textContent = done.length ? T(W.cont) : U("start");
};

/* 7. BUTTONS: "Start/Continue" goes to the first unfinished lesson; "Lessons" keeps the current one */
$("#go").onclick = () => { cur = nextIdx(); go("lessons"); };
$("#navLessons").onclick = () => { if (isLocked(cur)) cur = nextIdx(); go("lessons"); };
render();