window.readingSets = {
  "diagnostic": {
    "title": "A second life for the tool shelf",
    "passage": [
      "At West Lane College, the student union kept a shelf of tools for anyone who wanted to borrow one. Few students used it. When the union asked why, several students said they had noticed the shelf but could not tell which tool they needed. One student had spent an afternoon looking for a tool to fix a loose chair leg. The right one had been on the shelf all along.",
      "Instead of buying more tools, the union attached a card to each one. On the front was a picture of a common problem, such as a loose screw. On the back were the tool’s name and a few lines explaining how to use it. The shelf stayed in the same place, and the borrowing rules stayed the same.",
      "In the month after the cards appeared, the union recorded twice as many loans as in the month before. Its records counted each loan separately, however. They did not show whether ten different people had borrowed a tool or one person had come back ten times."
    ],
    "questions": [
      {
        "stem": "What difficulty did several students report?",
        "options": [
          "They could not find the shelf in the building.",
          "They could not match a problem to the right tool.",
          "They had too little time to return a tool.",
          "They found that some tools were missing."
        ],
        "answer": 1,
        "reasons": [
          "第 1 段说几名学生已经注意到工具架。找不到的是该用哪件工具。",
          "第 1 段的 could not tell which tool they needed 点出了困难。椅子腿松了的例子说明，他们知道要修什么，却选不出工具。",
          "第 1 段的 an afternoon 指一名学生找工具花的时间。文中没有提到归还期限造成困难。",
          "椅子维修所需的工具一直在架上。个别学生没认出它，不能说明工具遗失。"
        ]
      },
      {
        "stem": "What could a student find on the front of a card?",
        "options": [
          "A few instructions for using the tool.",
          "The name of the student who owned the tool.",
          "A picture of a problem the tool could help solve.",
          "A list of other tools on the same shelf."
        ],
        "answer": 2,
        "reasons": [
          "第 2 段确实提到使用说明，但位置是 on the back。题干限定了 front。",
          "第 2 段提到的是工具名称，位于背面。文章没有提到所有者姓名。",
          "第 2 段直接描述正面有 a picture of a common problem，并以螺丝松动为例。",
          "第 2 段描述的是每件工具各有一张卡。卡片正面展示问题，未列出架上的其他工具。"
        ]
      },
      {
        "stem": "What can the union conclude from its records?",
        "options": [
          "The number of first-time borrowers doubled.",
          "Most borrowers came back for a second tool.",
          "Students completed twice as many repairs.",
          "Tools were borrowed more often in the later month."
        ],
        "answer": 3,
        "reasons": [
          "第 3 段统计的是借用次数。记录没有区分首次借用者，也无法计算新增人数。",
          "同一个人来十次只是作者用来说明局限的例子。实际有多少人重复借用仍未知。",
          "借出工具和完成维修是两件事。第 3 段只给了借用记录。",
          "第 3 段说后一个月的 loans 数量翻倍，所以可以确定借用次数增加。它不能回答借用人数是否增加。"
        ]
      }
    ]
  },
  "verify": {
    "title": "An extra choir rehearsal",
    "passage": [
      "A choir asked all 80 members to choose either Friday or Sunday for an extra rehearsal. Of the 40 replies received by noon, 30 named Sunday. The conductor had to book a room that afternoon."
    ],
    "questions": [
      {
        "stem": "What can the conductor conclude from the poll?",
        "options": [
          "Half the choir had voted for Sunday.",
          "Sunday was the first choice of most choir members.",
          "More respondents preferred Sunday than Friday.",
          "Ten members could attend only on Friday."
        ],
        "answer": 2,
        "evidence": "Of the 40 replies received by noon, 30 named Sunday.",
        "reason": "40 份回复中有 30 份选周日。在已回复的人里，选周日的人更多。",
        "trap": 1,
        "trapType": "把回复者扩大到全团",
        "trapReason": "B 把“多数人”的范围换成全团 80 人。已知选周日的只有 30 人，其余 40 名未回复者的意愿还不知道。",
        "reasons": [
          "全团一半是 40 人。40 是回复人数，选周日的有 30 人。",
          "30 人占回复者的多数。要判断全团的多数，还缺另外 40 人的意见。",
          "40 份回复中有 30 份选周日。在已回复的人里，选周日的人更多。",
          "10 人选了周五。偏好周五，不能说明他们周日一定来不了。"
        ]
      }
    ]
  }
};

window.readingExample = {
  "title": "The evening bus service",
  "passage": [
    "For two weeks, a college displayed its evening bus timetable beside the station ticket machine. During the trial, more passengers took the last two buses than in the previous two weeks. The buses ran to the usual timetable."
  ],
  "stem": "What change do the figures show during the trial?",
  "options": [
    "The evening service carried more passengers in total.",
    "The final two departures together carried more passengers.",
    "Fewer passengers chose the earlier departures.",
    "The college ran more buses at the end of the evening."
  ],
  "answer": 1,
  "evidence": "During the trial, more passengers took the last two buses than in the previous two weeks.",
  "reason": "圈出 the last two buses。把最后两班合起来看，乘客人数比前两周多。",
  "trap": 0,
  "trapType": "把两班扩大到整晚",
  "trapReason": "A 保留了“乘客增加”，却把对象换成整晚的班次。如果早几班少了乘客，整晚总数未必增加。"
};
