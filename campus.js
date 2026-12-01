window.openCampusMessage = function(state, save) {
  const dialog = document.createElement("dialog");
  dialog.id = "campus";
  dialog.setAttribute("aria-labelledby", "campus-title");
  const options = ["Outside the library.", "In the music room.", "Inside the bookshop.", "In the dining hall."];
  dialog.innerHTML = `<h2 id="campus-title">校园义卖留言</h2>
    <p>原创通用听力 · 合成语音 · 约 27 秒</p>
    <audio controls preload="metadata" aria-label="校园义卖留言" src="./campus-message.wav"></audio>
    <p role="status" class="cue"></p>
    <fieldset><legend lang="en">Where should the helpers meet on Saturday?</legend>
    ${options.map((option,i)=>`<label><input type="radio" name="campus-option" value="${i}"><span lang="en">${"ABCD"[i]}. ${option}</span></label>`).join("")}</fieldset>
    <button class="primary submit" disabled>提交答案</button>
    <div class="feedback" aria-live="polite"></div>
    <form method="dialog"><button class="secondary">返回听力安排</button></form>`;
  const get = selector => dialog.querySelector(selector);
  const player = get("audio");
  const submit = get(".submit");
  let clip;
  function stopClip() {
    if (!clip) return;
    clip.pause();
    clip.remove();
    clip = null;
    get(".replay").textContent = "重听改地点那一句";
  }
  function replay() {
    if (clip) return stopClip();
    player.pause();
    // Both boundaries are inside the silences around the correction.
    const segment = new Audio("./campus-message.wav#t=14.75,17.83");
    clip = segment;
    segment.hidden = true;
    dialog.append(segment);
    get(".replay").textContent = "停止重听";
    const finish = () => { if (clip === segment) stopClip(); };
    segment.addEventListener("pause", finish);
    segment.addEventListener("ended", finish);
    segment.play().catch(() => {
      if (clip !== segment) return;
      finish();
      get(".clip-status").textContent = "这句没能播放，可以再试一次。";
    });
    get(".clip-status").textContent = "";
  }
  player.addEventListener("play", stopClip);
  function update() {
    const done = state.campusAnswer !== null;
    get(".cue").textContent = done ? "这道小题已提交，听力时段还要继续练。" :
      state.campusHeard ? "听完了，选一个集合地点。也可以再听一遍。" : "先听完留言，再选集合地点。";
    get("fieldset").disabled = !state.campusHeard || done;
    submit.hidden = done;
    if (!done) return;
    get(`input[value="${state.campusAnswer}"]`).checked = true;
    get(".feedback").innerHTML = `<p><strong>${state.campusAnswer===1?"答对了。":"你选了 "+"ABCD"[state.campusAnswer]+"。"} 集合地点是 B，音乐教室。</strong></p>
      <details><summary>查看地点变化的依据</summary>
        <dl class="places">
          <dt>上一句原定</dt><dd>图书馆外</dd>
          <dt>这句改到</dt><dd><strong>音乐教室</strong></dd>
        </dl>
        <p class="line" lang="en">Please come to the <strong>music room instead</strong>.</p>
        <button type="button" class="secondary replay">重听改地点那一句</button><span class="clip-status" role="status"></span>
        <details class="full-text"><summary>查看完整原文</summary>
        <p class="transcript" lang="en">Hello, this is a message for the students helping at the campus book sale on Saturday. We planned to meet outside the library at nine, but the tables there are still wet from last night's rain. Please come to the music room instead. The time is still nine o'clock. You don't need to bring any boxes. The books are already in the room, next to the piano.</p></details></details>`;
    get(".replay").addEventListener("click", replay);
    get(".feedback details").addEventListener("toggle", e => { if (!e.target.open) stopClip(); });
  }
  player.addEventListener("ended", () => {
    if (state.campusHeard) return;
    if (!player.played.length || player.played.start(0) > 0.25 || player.played.end(0) < player.duration-0.25) {
      get(".cue").textContent = "请从开头听完，再选集合地点。";
      return;
    }
    state.campusHeard = true;
    save();
    update();
  });
  player.addEventListener("error", () => { get(".cue").textContent = "录音没能打开。返回听力安排后，可以先看阅读示范或复盘。"; });
  get("fieldset").addEventListener("change", () => { submit.disabled = false; });
  submit.addEventListener("click", () => {
    const selected = get("input:checked");
    if (!selected || !state.campusHeard) return;
    state.campusAnswer = Number(selected.value);
    save();
    update();
    get(".feedback summary").focus();
  });
  dialog.addEventListener("close", () => { stopClip(); player.pause(); dialog.remove(); });
  update();
  document.body.append(dialog);
  dialog.showModal();
};
