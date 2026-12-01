(() => {
  "use strict";

  const skills = ["listening", "reading", "writing", "translation"];
  const names = { listening: "听力", reading: "阅读", writing: "写作", translation: "翻译" };
  const examShares = { listening: 35, reading: 35, writing: 15, translation: 15 };
  const adjustments = { weak: 1.35, steady: 1, strong: 0.8, unknown: 1 };

  const activities = {
    listening: [
      "用自备录音和原文，先听一遍记下人物、变化和原因，再对照原文重听漏掉的句子。手头没有材料时，可把本段余时移给阅读复盘。",
      "换一段自备录音，记下转折前后的两条信息。对照原文，圈出提示转折的词，再听一次。",
      "重听今天最难的一段自备录音，合上原文后用一句中文概括。打开原文检查遗漏的信息。"
    ],
    reading: [
      "重读本站练习，为每个答案找一句依据，给一个干扰项写下排除理由。时间充足时，按同样方法做一篇自备短文。",
      "选一篇自备短文，先给每段写一句大意，再定位两处支持大意的细节。也可用本站练习复查选项的范围词。",
      "重看今天的一道阅读错题，遮住解析，重写依据。比较原文和干扰项中主语、时间或范围的差异。"
    ],
    writing: [
      "用英语给同学写一段建议，说明如何让小组讨论更有效。先写主张，再给一条理由和一个具体例子，最后检查主谓一致。",
      "续写讨论建议，加入一个相反的例子和一句回应。通读全文，检查每个代词指向谁。",
      "合上前稿，用英语重写讨论建议。对照两稿，把一句空泛判断改成有细节的例子。"
    ],
    translation: [
      "试译“为了让更多居民借书，社区把一间闲置教室改成了小图书馆。”先圈出目的、动作和地点，再检查英文是否保留三处信息。",
      "试译“图书馆每周六开放两小时，居民也可以在网上预约。”译完逐项核对频率、时长和预约方式。",
      "试译“去年，志愿者给这些书编了号，找书变得容易多了。”检查时态、动作执行者和结果，再连读今天译的三句。"
    ]
  };

  // Assign the leftover minutes by largest remainder so each budget stays exact.
  function distribute(minutes, weights) {
    const totalWeight = weights.reduce((sum, value) => sum + value, 0);
    const exact = weights.map(weight => minutes * weight / totalWeight);
    const parts = exact.map(Math.floor);
    const order = exact.map((value, index) => ({ index, fraction: value - parts[index] }))
      .sort((a, b) => b.fraction - a.fraction || a.index - b.index);
    const remaining = minutes - parts.reduce((sum, value) => sum + value, 0);
    for (const entry of order.slice(0, remaining)) parts[entry.index] += 1;
    return parts;
  }

  function makePlan(hours, ratings = {}, diagnostic = null, partialAttempt = false) {
    const duration = Number(hours);
    if (![2, 4, 6].includes(duration)) throw new RangeError("请选择 2、4 或 6 小时");

    const sampled = diagnostic && Number.isInteger(diagnostic.total) && diagnostic.total > 0 &&
      Number.isInteger(diagnostic.correct) && diagnostic.correct >= 0 && diagnostic.correct <= diagnostic.total;
    const profile = Object.fromEntries(skills.map(skill => {
      const rating = ratings?.[skill];
      return [skill, Object.prototype.hasOwnProperty.call(adjustments, rating) ? rating : "unknown"];
    }));
    const weights = skills.map(skill => {
      let weight = examShares[skill] * adjustments[profile[skill]];
      if (skill === "reading" && sampled) {
        const shareCorrect = diagnostic.correct / diagnostic.total;
        weight *= 1 + 0.3 * (0.5 - shareCorrect);
      }
      return weight;
    });

    const rounds = duration / 2;
    const restCount = duration - 1;
    const breakLength = duration === 2 ? 6 : 8;
    const diagnosticTime = sampled || partialAttempt ? 4 : 0;
    const practiceTime = 8;
    const verifyTime = 6;
    const checklistTime = 5;
    const studyTime = duration * 60 - restCount * breakLength - diagnosticTime - checklistTime;
    // Protect a working minimum in all four subjects. Reading includes both in-site sets.
    const floors = [8, practiceTime + verifyTime + 4, 7, 7];
    const surplus = distribute(studyTime - floors.reduce((sum, value) => sum + value, 0), weights);
    const sessions = {};
    skills.forEach((skill, index) => {
      const reserved = skill === "reading" ? practiceTime + verifyTime : 0;
      sessions[skill] = distribute(floors[index] + surplus[index] - reserved, Array(rounds).fill(1));
    });

    const blocks = [];
    function add(kind, label, minutes, detail) {
      blocks.push({ kind, label, minutes, detail });
    }
    const addRest = () => add("break", "休息", breakLength, "放下题目，起身活动，喝点水。");
    function addSkill(skill, round) {
      const labels = {
        listening: ["听力 · 对照原文", "听力 · 抓转折", "听力 · 重听复述"],
        reading: ["阅读 · 回查依据", "阅读 · 段落大意", "阅读 · 错项复盘"],
        writing: ["写作 · 写一段建议", "写作 · 展开例子", "写作 · 重写检查"],
        translation: ["翻译 · 拆句试译", "翻译 · 核对细节", "翻译 · 连接句意"]
      };
      add(skill, labels[skill][round], sessions[skill][round], activities[skill][round]);
    }

    if (sampled) add("diagnostic", "阅读摸底（已完成）", diagnosticTime, "本段已计入今天的时间预算。");
    else if (partialAttempt) add("diagnostic", "阅读摸底（中途跳过）", diagnosticTime, "为已尝试的摸底预留 4 分钟。未完成的作答不用于判断阅读表现。");
    add("practice", "阅读 · 看一题怎么解", practiceTime, "对照正确项和原句，找出统计的是谁。再读最容易混淆的选项，圈出它改动的词。");
    add("verify", "阅读 · 独立做一道", verifyTime, "换一篇短文，自己选出有依据的一项。提交后核对原句，写下错项改动了什么。");
    for (let round = 0; round < rounds; round += 1) {
      addSkill("listening", round);
      addSkill("writing", round);
      addRest();
      addSkill("reading", round);
      addSkill("translation", round);
      if (round + 1 < rounds) addRest();
    }
    add("checklist", "临考检查", checklistTime, "对照准考证和本校通知，核对入场时间、考场、所需证件和听力设备。");

    const unknown = skills.filter(skill => profile[skill] === "unknown").map(skill => names[skill]);
    const weak = skills.filter(skill => profile[skill] === "weak").map(skill => names[skill]);
    const basis = [
      unknown.length === skills.length ? "四项历史自评均未知，先按笔试各项占比安排基础用时。" :
        "结合笔试占比和你填写的历史自评分配用时。",
      weak.length ? weak.join("、") + "自评偏弱，已增加练习比重。" : "",
      unknown.length && unknown.length < skills.length ? unknown.join("、") + "历史自评未知，保留基础用时。" : "",
      sampled ? "阅读摸底答对 " + diagnostic.correct + "/" + diagnostic.total + "，只用于微调阅读用时。" :
        "已跳过阅读摸底，判断阅读表现的依据不足。"
    ].join("");
    return { blocks, basis };
  }

  window.makePlan = makePlan;
})();
