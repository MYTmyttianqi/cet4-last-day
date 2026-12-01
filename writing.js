window.openWritingExample = function(state, save) {
  const dialog = document.createElement("dialog");
  dialog.id = "writing-example";
  dialog.setAttribute("aria-labelledby", "writing-title");
  const opening = "Give everyone a minute to write before the group talks. This gives quieter students a way in.";
  const endings = [
    "For example, a quiet student can take part and make a useful suggestion.",
    "For example, Lin, who rarely speaks, wrote down a cheaper bus route and read it to the group."
  ];
  dialog.innerHTML = `<h2 id="writing-title">让小组讨论更有效</h2>
    <fieldset><legend>两段建议只有最后一句不同。哪个例子更能说明这条建议有用？</legend>
    ${endings.map((end,i)=>`<label><input type="radio" name="paragraph" value="${"AB"[i]}"><span><b>${"AB"[i]}</b><span lang="en">${opening} <em>${end}</em></span></span></label>`).join("")}
    </fieldset>
    <button type="button" class="primary reveal">看两句的差别</button>
    <section class="reason" hidden aria-labelledby="why-specific"><h3 id="why-specific" tabindex="-1">B 让人看见了那条建议</h3>
    <p>A 说有人提出了“有用的建议”，读者却不知道建议是什么。B 写出平时很少发言的林同学记下一条更便宜的公交路线，又把它读给组员听。先写下来的想法，就这样进了讨论。</p>
    <p><strong>写自己的例子时</strong>，想一想：谁先写下了什么？讨论时，这个想法又是怎么被用上的？把人和事换成你熟悉的。</p></section>
    <form method="dialog"><button class="secondary">回到当日计划</button></form>`;
  const fields=dialog.querySelector("fieldset");
  const reveal=dialog.querySelector(".reveal");
  const reason=dialog.querySelector(".reason");
  function showReason() {
    fields.disabled=true;
    reveal.hidden=true;
    reason.hidden=false;
  }
  if(state.writingChoice) fields.querySelector(`input[value="${state.writingChoice}"]`).checked=true;
  reveal.disabled=!state.writingChoice;
  if(state.writingRevealed) showReason();
  fields.addEventListener("change", e=>{
    state.writingChoice=e.target.value;
    reveal.disabled=false;
    save();
  });
  reveal.addEventListener("click", ()=>{
    if(!state.writingChoice) return;
    state.writingRevealed=true;
    save();
    showReason();
    reason.querySelector("h3").focus({preventScroll:true});
    reason.scrollIntoView({block:"start",behavior:"instant"});
  });
  dialog.addEventListener("close", ()=>dialog.remove(), {once:true});
  document.body.append(dialog);
  dialog.showModal();
};


