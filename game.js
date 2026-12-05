(() => {
  "use strict";
  const cfg = window.GAME_CONFIG;
  const $ = id => document.getElementById(id);
  const character = $("character"), image = $("characterImage");
  const stage = $("stage"), burst = $("burst"), fill = $("fill");
  const meter = $("meter"), hint = $("hint");
  let gauge = 0, clicks = 0, events = 0, lastClick = null, busy = false;
  let run = 0, timers = new Set(), reactionTimer = null;
  const labels = {idle:"待機中",reaction:"反応中",strain:"もう少し！",event:"イベント！",relief:"回復中"};
  const messages = {idle:"ポムをクリックして、リアクションを集めよう。",reaction:"いい反応！ その調子。",strain:"ゲージがもう少しでいっぱい！",event:"ポン！ ギャグイベント発生！",relief:"ひと休み。もうすぐ再開できるよ。"};
  stage.style.backgroundImage = "url(" + JSON.stringify(cfg.background) + ")";
  $("effectImage").src = cfg.effect;
  character.setAttribute("aria-label",cfg.character.name + "の体をクリック");
  stage.style.setProperty("--reaction-time",cfg.timing.reactionMs+"ms");
  stage.style.setProperty("--event-time",cfg.timing.eventMs+"ms");
  stage.style.setProperty("--recovery-time",cfg.timing.recoveryMs+"ms");
  [...document.querySelectorAll(".speed-legend span")].forEach((el,i) => {
    const p = ["slow","normal","fast"][i];
    el.textContent = ["ゆっくり","普通","連打"][i] + " +" + cfg.gauge[p];
  });
  for (const key of ["idle","reaction","strain","relief"]) {
    const preload = new Image(); preload.src = cfg.character[key];
  }
  function later(fn,ms) {
    const token = run;
    const t = setTimeout(() => {timers.delete(t); if (token === run) fn();}, ms);
    timers.add(t); return t;
  }
  function cancel(t) { if (t !== null) {clearTimeout(t); timers.delete(t);} }
  function state(next) {
    const asset = next === "event" ? "strain" : next;
    image.src = cfg.character[asset];
    character.dataset.state = next;
    $("stateLabel").textContent = labels[next];
    $("message").textContent = messages[next].replace("ポム",cfg.character.name);
  }
  function update() {
    const percent = Math.round(gauge / cfg.gauge.max * 100);
    fill.style.width = percent + "%";
    $("gaugeText").innerHTML = String(percent) + "<span>%</span>";
    meter.setAttribute("aria-valuenow",String(percent));
    meter.classList.toggle("full",percent === 100);
    $("clicks").textContent = String(clicks);
    $("events").textContent = String(events);
  }
  function pace(p) {
    const steps = {none:0,slow:1,normal:2,fast:3};
    $("pace").textContent = {none:"待機",slow:"ゆっくり",normal:"普通",fast:"連打！"}[p];
    [...document.querySelectorAll(".speed-bars span")].forEach((el,i) => el.classList.toggle("on",i < steps[p]));
  }
  function floating(n,e) {
    const div = document.createElement("div"); div.className = "pop"; div.textContent = "+" + n;
    const rect = stage.getBoundingClientRect();
    div.style.left = (e.detail ? Math.max(20,Math.min(rect.width-20,e.clientX-rect.left)) : rect.width/2) + "px";
    div.style.top = (e.detail ? Math.max(50,e.clientY-rect.top) : rect.height/2) + "px";
    $("popLayer").append(div);
    later(() => div.remove(),650);
  }
  function event() {
    busy = true; character.disabled = true; cancel(reactionTimer); reactionTimer = null;
    events++; update(); state("event"); hint.hidden = true;
    burst.classList.remove("active"); void burst.offsetWidth; burst.classList.add("active");
    later(() => {
      burst.classList.remove("active"); state("relief");
      later(() => {gauge = 0; lastClick = null; busy = false; character.disabled = false; state("idle"); pace("none"); hint.hidden = false; update();}, cfg.timing.recoveryMs);
    }, cfg.timing.eventMs);
  }
  function click(e) {
    if (busy) return;
    const now = performance.now();
    const dt = lastClick === null ? Infinity : now-lastClick;
    lastClick = now;
    const p = dt < cfg.gauge.fastMs ? "fast" : dt <= cfg.gauge.normalMs ? "normal" : "slow";
    const gain = cfg.gauge[p];
    clicks++; gauge = Math.min(cfg.gauge.max,gauge+gain);
    pace(p); update(); floating(gain,e); hint.hidden = true;
    if (gauge >= cfg.gauge.max) { event(); return; }
    cancel(reactionTimer);
    character.dataset.state = ""; void character.offsetWidth;
    state("reaction");
    reactionTimer = later(() => state(gauge >= cfg.gauge.max*.7 ? "strain" : "idle"),cfg.timing.reactionMs);
  }
  function reset() {
    run++; timers.forEach(clearTimeout); timers.clear(); reactionTimer = null;
    gauge=0; clicks=0; events=0; lastClick=null; busy=false;
    character.disabled=false; burst.classList.remove("active"); $("popLayer").replaceChildren();
    hint.hidden=false; pace("none"); state("idle"); update();
  }
  character.addEventListener("click",click);
  $("reset").addEventListener("click",reset);
  reset();
})();
