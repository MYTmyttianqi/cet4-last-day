(() => {
  "use strict";
  const sets = window.readingSets;
  const storageKey = "final-lap-cet4.r3";
  const skillNames = { listening:"听力", reading:"阅读", writing:"写作", translation:"翻译" };
  const levels = { unknown:"未知", weak:"较吃力", steady:"一般", strong:"较有把握" };
  const titles = { diagnostic:"阅读摸底", practice:"先看一题怎么解", verify:"自己做一道" };
  const checkItems = [
    "对照准考证和学校通知，核对入场时间、地点与路线。",
    "按考点要求备齐证件和文具，确认听力设备的要求。",
    "设好出发提醒，把准考证和要带的物品放在一起。"
  ];
  const $ = id => document.getElementById(id);
  const escape = value => String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);
  const letter = index => "ABCD"[index];
  const fresh = () => ({
    stage:"setup", planReady:false, hours:2, theme:matchMedia("(prefers-color-scheme: dark)").matches ? "dark":"light", large:false,
    ratings:Object.fromEntries(Object.keys(skillNames).map(key => [key,"unknown"])),
    writingChoice:null, writingRevealed:false, campusHeard:false, campusAnswer:null, checks:[false,false,false], skipped:false, demoRead:false, listeningDeferred:false,
    quizzes:Object.fromEntries(Object.entries(sets).map(([key,set]) => [key,{i:0,answers:set.questions.map(()=>null),done:false}]))
  });
  function restore(){
    const state=fresh();
    try {
      const current=localStorage.getItem(storageKey);
      const stored=JSON.parse(current ?? localStorage.getItem("final-lap-cet4.v1"));
      if(!stored || ![2,4,6].includes(stored.hours)) return state;
      state.hours=stored.hours;
      state.writingChoice=["A","B"].includes(stored.writingChoice)?stored.writingChoice:null;
      state.writingRevealed=state.writingChoice!==null && stored.writingRevealed===true;
      state.campusHeard=stored.campusHeard===true;
      state.campusAnswer=state.campusHeard && [0,1,2,3].includes(stored.campusAnswer) ? stored.campusAnswer : null;
      state.theme=stored.theme==="dark" ? "dark":"light";
      state.large=stored.large===true;
      for(const key of Object.keys(skillNames)) if(Object.hasOwn(levels,stored.ratings?.[key])) state.ratings[key]=stored.ratings[key];
      state.checks=state.checks.map((_,i)=>stored.checks?.[i]===true);
      for(const [key,q] of Object.entries(state.quizzes)){
        const saved=current || key==="diagnostic" ? stored.quizzes?.[key] : null;
        q.answers=q.answers.map((_,i)=>[0,1,2,3].includes(saved?.answers?.[i])?saved.answers[i]:null);
        const firstBlank=q.answers.indexOf(null);
        q.i=Math.min(Math.max(Number.isInteger(saved?.i)?saved.i:0,0),firstBlank<0?q.answers.length-1:firstBlank);
        q.done=saved?.done===true && firstBlank<0;
      }
      state.skipped=stored.skipped===true && !state.quizzes.diagnostic.done;
      state.planReady=stored.planReady===true && (state.quizzes.diagnostic.done||state.skipped);
      state.demoRead=Boolean(current && stored.demoRead===true);
      state.listeningDeferred=state.quizzes.verify.done && stored.listeningDeferred===true;
      const stage=stored.stage;
      if(["diagnostic","setup"].includes(stage)) state.stage=stage;
      else if(state.planReady){
        state.stage="plan";
        if(current && (stage==="practice" || (stage==="verify" && state.demoRead))) state.stage=stage;
      }
    }catch{}
    return state;
  }
  const state=restore();
  let canSave=true;
  function save(){
    try { localStorage.setItem(storageKey,JSON.stringify(state)); }
    catch { canSave=false; }
    $("save-status").textContent=canSave?"进度保存在此浏览器":"当前浏览器无法保存进度，关闭后将丢失";
  }
  function prefs(){
    document.documentElement.dataset.theme=state.theme;
    document.documentElement.classList.toggle("large-font",state.large);
    $("theme").setAttribute("aria-pressed",state.theme==="dark");
    $("size").setAttribute("aria-pressed",state.large);
  }
  // Keep the reading return point in this tab's history entry, including across a reload.
  let planOrigin=history.state?.cet4PlanOrigin ?? null;
  function setPlanOrigin(origin){
    planOrigin=origin;
    try { history.replaceState({...history.state,cet4PlanOrigin:origin},""); } catch {}
  }
  function rememberPlan(opener){
    const rows=Array.from($("view").querySelectorAll(".plan-row"));
    setPlanOrigin({
      row:rows.indexOf(opener.closest(".plan-row")),
      fromListeningReview:state.hours===2 && !!opener.closest(".listening-start") &&
        opener.dataset.act==="verify" && state.quizzes.verify.done,
      audioOpen:$("view").querySelector(".audio-start")?.open===true,
      step:$("steps").contains(opener),
      expanded:rows.flatMap((row,i)=>row.open?[i]:[]),
      top:opener.getBoundingClientRect().top,
      scroll:window.scrollY
    });
  }
  function restorePlanPosition(origin){
    const rows=$("view").querySelectorAll(".plan-row");
    for(const i of origin.expanded) if(rows[i]) rows[i].open=true;
    const audioStart=$("view").querySelector(".audio-start");
    if(audioStart && origin.audioOpen) audioStart.open=true;
    const row=rows[origin.row];
    const opener=row?.querySelector('.listening-start [data-act="verify"], .listening-start [data-act="practice"]') ?? row?.querySelector("button") ??
      (origin.step ? $("steps").lastElementChild : $("view").querySelector(".action-row .primary"));
    if(origin.fromListeningReview && $("listening-note")){
      opener.setAttribute("aria-describedby","listening-note");
    }else if(row && row.dataset.kind!=="verify"){
      const receipt=document.createElement("small");
      receipt.className="return-receipt";
      receipt.id="reading-return-status";
      receipt.textContent="新题已提交";
      opener.after(receipt);
      opener.setAttribute("aria-describedby",receipt.id);
    }
    // Restore before the next paint. Reflow above the opener can change its document offset.
    const top=opener ? window.scrollY+opener.getBoundingClientRect().top-origin.top : origin.scroll;
    (opener ?? $("view")).focus({preventScroll:true});
    window.scrollTo({top,behavior:"instant"});
  }
  function go(stage,opener){
    if(state.stage==="plan" && opener && (stage==="practice" || stage==="verify")) rememberPlan(opener);
    if(state.stage==="verify" && stage==="plan" && planOrigin?.fromListeningReview && state.quizzes.verify.done){
      state.listeningDeferred=true;
    }
    if(state.stage==="verify" && stage==="practice" && planOrigin?.fromListeningReview){
      setPlanOrigin({...planOrigin,fromListeningReview:false});
    }
    const returning=stage==="plan" && state.stage==="verify" && state.quizzes.verify.done && opener?.dataset.act==="plan"
      ? planOrigin : null;
    if(planOrigin && (stage==="plan" || stage==="setup" || stage==="diagnostic")) setPlanOrigin(null);
    state.stage=stage; render(); save();
    if(returning && Array.isArray(returning.expanded) && Number.isFinite(returning.top)){
      restorePlanPosition(returning);
      return;
    }
    $("view").focus({preventScroll:true});
    const target=stage==="setup"?$("hero"):$("steps");
    target.scrollIntoView({block:"start",behavior:"instant"});
  }
  function action(act,label,css="primary"){return '<button type="button" class="'+css+'" data-act="'+act+'">'+label+'</button>';}
  function stepIndex(){ return ({setup:0,diagnostic:1,plan:2,practice:3,verify:3})[state.stage]; }
  function navigation(){
    const active=stepIndex();
    const fourth=state.demoRead?"verify":"practice";
    const open=[true,true,state.planReady,state.planReady];
    $("steps").innerHTML=["设定起点","阅读摸底","冲刺计划","练习验证"].map((name,i)=>{
      const current=i===active;
      const status=current?' aria-current="step"':"";
      const part='<b aria-hidden="true">0'+(i+1)+'</b><span>'+name+'</span>';
      return open[i] && !current ? '<button class="step past" data-to="'+["setup","diagnostic","plan",fourth][i]+'">'+part+'</button>':'<span class="step"'+status+'>'+part+'</span>';
    }).join("");
  }
  const eyebrow = text => '<div class="eyebrow">'+text+'</div>';
  function side(){
    const rows=[["听力",35,25],["阅读",35,40],["写作",15,30],["翻译",15,30]];
    return '<aside class="side">'+eyebrow("EXAM PROFILE")+'<div class="side-head"><h2>笔试结构</h2><span class="tiny">125 分钟</span></div><div class="weight-bar" aria-hidden="true">'+rows.map((r,i)=>'<span class="tone-'+i+'" style="flex:'+r[1]+'"></span>').join("")+'</div>'+rows.map((r,i)=>'<div class="weight-row"><span><i class="dot tone-'+i+'"></i>'+r[0]+'</span><small>'+r[2]+' 分钟</small><b>'+r[1]+'%</b></div>').join("")+'<p class="side-note">用笔试占比作参考，再按你的自评和可用时间安排复习。</p>'+action("sources","查看考试院依据","text-btn")+'</aside>';
  }
  function setup(){
    const times=[2,4,6].map(h=>'<label class="time-option"><input type="radio" name="hours" value="'+h+'" '+(state.hours===h?"checked":"")+'><strong>'+h+' <small>小时</small></strong><span>'+h*60+' 分钟</span></label>').join("");
    const ratings=Object.entries(skillNames).map(([k,label])=>'<label class="rating"><span>'+label+'</span><select data-skill="'+k+'">'+Object.entries(levels).map(([v,n])=>'<option value="'+v+'" '+(state.ratings[k]===v?"selected":"")+'>'+n+'</option>').join("")+'</select></label>').join("");
    const diagnosticDone = state.quizzes.diagnostic.done;
    const planLabel = state.planReady ? "查看" : "跳过摸底，生成";
    const planAction = state.planReady ? "plan" : "skip";
    const diagnosticLabel = diagnosticDone ? "回看摸底解析" : "进入阅读摸底";
    return `<div class="layout"><section class="panel">
      <div class="panel-head">${eyebrow("STARTING POINT")}<h2>设定今天的起点</h2></div>
      <fieldset>
        <legend class="field-title">今天能留出多少时间？</legend>
        <div class="time-grid">${times}</div>
      </fieldset>
      <div class="direct-plan">
        <button type="button" class="primary" data-act="${planAction}">${planLabel} <span id="plan-hours">${state.hours}</span> 小时计划</button>
      </div>
      <fieldset>
        <legend class="field-title">四项历史自评 <small>选填</small></legend>
        <p class="hint">按最近一次做题的感受填写。没做过的项目保留“未知”。</p>
        <div class="rating-grid">${ratings}</div>
      </fieldset>
      <div class="action-row">
        ${action("diagnostic", diagnosticLabel, "secondary")}
        <small>${diagnosticDone ? "已保留原作答" : "3 道原创题 · 约 3–5 分钟"}</small>
      </div>
    </section>${side()}</div>`;
  }
  function passage(key){
    const set=sets[key];
    return '<article class="passage">'+eyebrow("READING PASSAGE")+'<h2 lang="en">'+escape(set.title)+'</h2>'+set.passage.map((p,i)=>'<p lang="en"><sup aria-label="第'+(i+1)+'段">'+String(i+1).padStart(2,"0")+'</sup>'+escape(p)+'</p>').join("")+'</article>';
  }
  function quiz(key){
    const part=state.quizzes[key], set=sets[key];
    if(part.done) return key==="diagnostic" ? reviewDiagnostic() : workedAnswer("verify");
    const i=part.i,q=set.questions[i];
    const diagnostic=key==="diagnostic";
    const skipLink = diagnostic ? action("skip","跳过摸底，按自评排计划","text-btn") : "";
    const choices = q.options.map((value,j) => `
      <label class="choice">
        <input type="radio" name="answer" value="${j}" ${part.answers[i] === j ? "checked" : ""}>
        <b class="letter">${letter(j)}</b><span lang="en">${escape(value)}</span>
      </label>`).join("");
    return `
      <header class="compact-head ${diagnostic ? "" : "challenge-head"}">
        ${diagnostic ? eyebrow("READING CHECK") : ""}<h1>${titles[key]}</h1>${diagnostic ? "<p>约 3–5 分钟。读一篇短文，做 3 道题，仅为阅读安排提供参考。</p>" : ""}${skipLink}
      </header>
      <div class="quiz-layout ${diagnostic ? "" : "challenge-layout"}">
        ${diagnostic ? passage(key) : `<article class="passage"><h2 lang="en">${escape(set.title)}</h2>${set.passage.map(p=>`<p lang="en">${escape(p)}</p>`).join("")}</article>`}
        <section class="question">
          ${diagnostic ? eyebrow("QUESTION &nbsp; "+String(i+1).padStart(2,"0")+" / "+String(set.questions.length).padStart(2,"0")) : ""}
          <fieldset><legend lang="en">${escape(q.stem)}</legend><div class="choices">${choices}</div></fieldset>
          <div class="action-row">
            <button class="primary" data-act="advance" ${part.answers[i] === null ? "disabled":""}>${i+1===set.questions.length?"提交并看解析":"下一题"}</button>
            ${i ? action("previous","上一题","text-btn") : ""}
          </div>
          ${diagnostic ? "" : action("practice","回看示范","text-btn")}
        </section>
      </div>`;
  }
  function score(key){return state.quizzes[key].answers.filter((v,i)=>v===sets[key].questions[i].answer).length;}
  function reviewDiagnostic(){
    const key="diagnostic";
    const part=state.quizzes[key],set=sets[key], count=score(key);
    const next=["plan","查看冲刺计划"];
    return '<section class="panel review"><div class="panel-head">'+eyebrow("ANSWER REVIEW")+'<h1>'+titles[key]+'解析</h1><p class="result-summary">本篇答对 <b>'+count+' / '+set.questions.length+'</b> 题</p><p>'+"这次作答只用于微调阅读用时。听力、写作和翻译沿用各自的历史自评。"+'</p></div><details class="review-item"><summary>重看原文 · <span lang="en">'+escape(set.title)+'</span></summary>'+passage(key)+'</details>'+set.questions.map((q,i)=>{
      const a=part.answers[i],isRight=a===q.answer;
      return '<details class="review-item" '+(i===0?"open":"")+'><summary>第 '+(i+1)+' 题 · '+(isRight?"答对":"待复盘")+' <small>你选 '+letter(a)+' · 答案 '+letter(q.answer)+'</small></summary><h3 lang="en">'+escape(q.stem)+'</h3>'+q.options.map((v,j)=>'<div class="explanation '+(j===q.answer?"good":j===a?"wrong":"")+'"><b>'+letter(j)+' · '+(j===q.answer?"正确答案":j===a?"你的选择":"干扰项")+'</b><p lang="en">'+escape(v)+'</p><p>'+escape(q.reasons[j])+'</p></div>').join("")+'</details>';
    }).join("")+'<div class="action-row">'+action(next[0],next[1])+'</div></section>';
  }
  function checklist(){
    return '<fieldset class="checks"><legend class="field-title">临考行动清单</legend>'+checkItems.map((s,i)=>'<label><input type="checkbox" data-check="'+i+'" '+(state.checks[i]?"checked":"")+'><span>'+s+'</span></label>').join("")+'</fieldset>';
  }
  function listeningStart(){
    const reviewed=state.quizzes.verify.done;
    return `<div class="listening-start">
      <details class="audio-start"><summary>我有音频和原文</summary>
        <p>先把原文放在一边，播放自己准备的一段录音，听听这段话在讲什么。</p>
      </details>
      ${action("campus","没带录音？听一段校园留言","secondary")}
      ${action(reviewed?"verify":"practice",reviewed?"手头没材料，去阅读复盘":"手头没材料，先看阅读示范","secondary")}
    </div>`;
  }
  function plan(){
    const sample=state.quizzes.diagnostic.done?{correct:score("diagnostic"),total:sets.diagnostic.questions.length}:null;
    const partialAttempt=state.skipped && state.quizzes.diagnostic.answers.some(answer=>answer!==null);
    const p=window.makePlan(state.hours,state.ratings,sample,partialAttempt);
    let elapsed=0;
    const blocks=p.blocks.map(b=>{
      const start=elapsed; elapsed+=b.minutes;
      const finished = (b.kind==="practice" && state.demoRead) || (b.kind==="verify" && state.quizzes.verify.done);
      const submitted=b.kind==="verify" && finished;
      const firstListening=state.hours===2 && b.kind==="listening";
      const reminder=firstListening && state.listeningDeferred
        ? `<div class="listening-reminder"><p id="listening-note">${state.campusHeard?"校园留言已听过，这段听力还要继续练。":"先做了阅读复盘，这段听力还没练。"}</p>${action("resume-listening","找到材料后再练","text-btn")}</div>` : "";
      const label=submitted ? "阅读 · 新题已提交" : b.label+(finished?"（已完成）":"");
      const revisit = finished ? action(b.kind,"回看原文与解析","text-btn") :
        b.kind === "reading" && state.demoRead ? action("practice","回看示范","text-btn") : "";
      return `<details class="plan-row" data-kind="${b.kind}"${submitted ? ' data-submitted="true"' : ""}>
        <summary><time>${start}–${elapsed}</time><strong>${escape(label)}</strong><span>${b.minutes} 分钟</span></summary>
        ${firstListening ? listeningStart() : `<p>${escape(b.detail)}</p>${revisit}`}
        ${state.hours===2 && b.kind==="writing" ? action("writing-example","比较两段建议","secondary") : ""}
      </details>${reminder}`;
    }).join("");
    const next=state.quizzes.verify.done?["next-block","查看听力安排"]:state.demoRead?["verify","继续做新题"]:["practice","先看一题怎么解"];
    return `<header class="compact-head">${eyebrow("SESSION PLAN")}<h1>今天的冲刺计划</h1></header>
      <div class="layout"><section class="panel">
        <div class="plan-summary"><h2>${state.hours} 小时 <small>共 ${elapsed} 分钟</small></h2><p>${escape(p.basis)}</p></div>
        <div class="action-row">${action(...next)}${action("setup","调整时间与自评","text-btn")}</div>
        <h3>复习顺序</h3><p class="hint">左侧为从开始复习算起的分钟数。展开每段查看做法。</p>${blocks}
      </section><aside class="side">${eyebrow("BEFORE THE EXAM")}${checklist()}<p class="side-note">清单已计入最后 5 分钟。</p></aside></div>`;
  }
  function workedAnswer(key){
    const demo=key==="practice";
    const set=demo ? window.readingExample : sets.verify;
    const q=demo ? set : set.questions[0];
    const picked=demo ? null : state.quizzes.verify.answers[0];
    const wrongPick=!demo && picked!==q.answer;
    const contrastLabel=wrongPick && picked===q.trap ? "你选的 "+letter(picked) : "容易误选 "+letter(q.trap);
    const otherError=wrongPick && picked!==q.trap
      ? `<p class="selected-error">你选的 ${letter(picked)} · ${escape(q.reasons[picked])}</p>` : "";
    const heading=demo ? "先看一题怎么解" : wrongPick ? "再看原文统计了什么" : "这题选对了";
    const fullText=`<details class="original-item">
      <summary>查看完整原题</summary>
      <h3 lang="en">${escape(set.title)}</h3>
      ${set.passage.map(p=>`<p lang="en">${escape(p)}</p>`).join("")}
      <ol type="A" lang="en">${q.options.map(option=>`<li>${escape(option)}</li>`).join("")}</ol>
    </details>`;
    const next=state.quizzes.verify.done ? action("verify","回看新题解析") : action("start-challenge","换篇短文，自己做");
    return `<section class="panel lesson">
      <h1>${heading}</h1>
      <p class="lesson-stem" lang="en">${escape(q.stem)}</p>
      <div class="key-answer"><b>正确选项 ${letter(q.answer)}</b><p lang="en">${escape(q.options[q.answer])}</p></div>
      <div class="evidence"><h2>原文依据</h2><blockquote lang="en">${escape(q.evidence)}</blockquote><p>${escape(q.reason)}</p></div>
      <div class="trap-note"><h2>${contrastLabel} · ${escape(q.trapType)}</h2><p lang="en">${escape(q.options[q.trap])}</p><p>${escape(q.trapReason)}</p>${otherError}</div>
      ${fullText}
      <div class="action-row">${demo ? next : action("plan","回到当日计划")}${demo ? "" : action("practice","回看示范","text-btn")}</div>
    </section>`;
  }
  function render(){
    prefs(); navigation();
    $("hero").hidden=state.stage!=="setup";
    $("notice").textContent="";
    $("view").innerHTML=state.stage==="setup"?setup():state.stage==="plan"?plan():state.stage==="practice"?workedAnswer("practice"):quiz(state.stage);
    document.title=({setup:"设定起点",plan:"冲刺计划",...titles})[state.stage]+" · 最后一程";
  }
  function showSources(){ const d=$("reference"); if(!d.open) d.showModal(); }
  $("sources").addEventListener("click",showSources);
  $("theme").addEventListener("click",()=>{state.theme=state.theme==="dark"?"light":"dark";prefs();save();});
  $("size").addEventListener("click",()=>{state.large=!state.large;prefs();save();});
  $("steps").addEventListener("click",e=>{const button=e.target.closest("[data-to]");if(button)go(button.dataset.to,button);});
  $("view").addEventListener("change",e=>{
    const t=e.target;
    if(t.name==="hours") {
      state.hours=Number(t.value);
      $("plan-hours").textContent=String(state.hours);
    }
    if(t.dataset.skill) state.ratings[t.dataset.skill]=t.value;
    if(t.dataset.check!==undefined)state.checks[Number(t.dataset.check)]=t.checked;
    if(t.name==="answer"){const part=state.quizzes[state.stage];part.answers[part.i]=Number(t.value);$("view").querySelector('[data-act="advance"]').disabled=false;}
    save();
  });
  function changeQuestion(i){
    const part=state.quizzes[state.stage]; part.i=i;render();save();
    const heading=$("view").querySelector(".question legend");
    heading.tabIndex=-1;heading.focus();
  }
  $("view").addEventListener("click",e=>{
    const audioSummary=e.target.closest(".audio-start > summary");
    if(state.listeningDeferred && audioSummary && !audioSummary.parentElement.open) clearListeningReminder();
    const target=e.target.closest("[data-act]"); if(!target) return;
    const act=target.dataset.act, part=state.quizzes[state.stage];
    if(act==="writing-example") return window.openWritingExample(state,save);
    if(act==="campus"){
      window.openCampusMessage(state,()=>{
        save();
        if(state.campusHeard && $("listening-note")) $("listening-note").textContent="校园留言已听过，这段听力还要继续练。";
      });
      return;
    }
    if(act==="sources")return showSources();
    if(act==="resume-listening"){
      const audio=$("view").querySelector(".audio-start");
      audio.closest(".plan-row").open=true;
      audio.open=true;
      clearListeningReminder();
      audio.querySelector("summary").focus({preventScroll:true});
      audio.scrollIntoView({block:"center",behavior:"instant"});
      return;
    }
    if(act==="start-challenge" && state.stage==="practice"){state.demoRead=true;return go("verify");}
    if(act==="next-block"){
      const row=$("view").querySelector('[data-kind="listening"]');
      row.open=true;
      row.querySelector("summary").focus();
      row.scrollIntoView({block:"center"});
      return;
    }
    if(act==="skip"){state.skipped=true;state.planReady=true;return go("plan");}
    if(act==="previous" && part?.i>0)return changeQuestion(part.i-1);
    if(act==="advance" && part && !part.done && part.answers[part.i]!==null){
      if(part.i<part.answers.length-1)return changeQuestion(part.i+1);
      part.done=true;
      if(state.stage==="diagnostic"){state.planReady=true; state.skipped=false;}
      return go(state.stage);
    }
    if(["setup","diagnostic","plan","practice","verify"].includes(act))go(act,target);
  });
  function clearListeningReminder(){
    state.listeningDeferred=false;
    $("view").querySelector(".listening-reminder")?.remove();
    $("view").querySelector('[aria-describedby="listening-note"]')?.removeAttribute("aria-describedby");
    save();
  }
  render();save();
})();
