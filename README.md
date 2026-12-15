# Lune's AI Library

**From Imagination to Implementation.**　从想象，到实现。

[简体中文](#简体中文)　·　[English](#english)　·　[更新日志 / Changelog](CHANGELOG.md)

## 简体中文

我把和 AI 一起做过的项目整理在这里。你可以直接使用工具，也可以打开源码或工作流，看看一个具体问题是怎么解决的。

| 想做什么 | 从这里开始 | 继续了解 |
| --- | --- | --- |
| 找到练某块肌肉的动作 | [打开 PACE 肌群图谱](https://pace-journal.iron-cold.chatgpt.site/#muscles) | [训练日志](https://pace-journal.iron-cold.chatgpt.site/) · [源码与部署](tools/pace/README.md) |
| 把采访素材剪成短片 | [AI 辅助影视创作](workflows/ai-filmmaking/README.md#简体中文) | [中文主提示词](workflows/ai-filmmaking/master-prompt.zh-CN.md) · [局部修改模板](workflows/ai-filmmaking/revision-template.md) |
| 用自己的课件和笔记复习 | [Codex 学习与备考](https://github.com/Ironspacesy/codex-study-exam) | [查看技能文件](https://github.com/Ironspacesy/codex-study-exam/blob/main/SKILL.md) · 独立仓库 |

### PACE · 从肌肉位置找到动作

想练肩后侧，却想不起动作名？打开图谱，点背面肩膀外侧，再选「查看主练动作」。打开反向蝴蝶机飞鸟，就能把手臂的运动方向和肌肉位置对照起来。

[![PACE 反向蝴蝶机飞鸟的准备和展开姿势，月青色标出三角肌后束，琥珀色标出辅助肌群](tools/pace/muscle-map.png)](https://pace-journal.iron-cold.chatgpt.site/#muscles)

图谱和 [124 个动作图解](https://pace-journal.iron-cold.chatgpt.site/#moves) 可以免登录浏览。注册后可安排每周训练，记录组数、重量和跑步配速，导出数据自行分析。

### 影视创作 · 先把采访剪顺

这套工作流来自一次人物采访纪录短片的制作。先让 AI 梳理素材和时间码，整理出仅靠采访原声也能听懂的粗剪。确认故事顺序后，再加入补充画面、声音和字幕。

修改时可以直接写「以第 3 版为准，保留开头的停顿，把 00:42–00:49 的空镜换成受访者整理资料的镜头，原声不动」。[修改模板](workflows/ai-filmmaking/revision-template.md)里列出了基准版本、时间码、保留项和验收方式。

<details>
<summary>收录、维护与许可</summary>

- 每个条目说明问题、用法、验证范围与已知限制。公开前检查个人信息、素材授权和署名。
- 可运行项目放在 `tools/`，完整流程放在 `workflows/`。单条提示词、技能、项目复盘分别按需放在 `prompts/`、`skills/`、`case-studies/`。
- 更新中英文目录和相关日志，检查差异与相对链接，按项目运行测试，再提交相关文件。正式发布时为验证过的提交打标签，附双语说明。
- Lune 有权授权的文档、工作流和提示词采用 [CC BY 4.0](LICENSE)。使用时请署名 Lune、链接许可并标明修改。第三方素材和独立仓库沿用各自条款。

</details>

---

## English

I keep projects I’ve built with AI here, together with the instructions and decisions that made them work. Try a tool, inspect its source or adapt a workflow to your own material.

| Goal | Start here | Go further |
| --- | --- | --- |
| Find exercises for a specific muscle | [PACE muscle map](https://pace-journal.iron-cold.chatgpt.site/#muscles) | [Training journal](https://pace-journal.iron-cold.chatgpt.site/) · [Source and deployment](tools/pace/README.md) |
| Edit an interview into a short film | [AI-assisted filmmaking](workflows/ai-filmmaking/README.md#english) | [Master prompt](workflows/ai-filmmaking/master-prompt.en.md) · [Revision template](workflows/ai-filmmaking/revision-template.md) |
| Study from lecture notes and past exams | [Codex Study Exam](https://github.com/Ironspacesy/codex-study-exam) | [Skill file](https://github.com/Ironspacesy/codex-study-exam/blob/main/SKILL.md) · Separate repository |

**PACE** pairs exercise illustrations with a front and back muscle map. Select the back of the shoulder to find rear-delt exercises. The map and all 124 exercises are open to visitors. Sign in to save plans, log workouts and runs, and export your data. The interface is in Chinese.

**AI-assisted filmmaking** grew out of an interview documentary. Cut the interview audio into a coherent story first. Review the sequence before adding cutaways, music or subtitles. Use the revision template to name the baseline cut, the time range and what must stay unchanged.

<details>
<summary>Contributing and licensing</summary>

Describe the problem, usage, verification and limits. Check permissions, attribution and privacy. Keep runnable projects in `tools/` and workflows in `workflows/`. Add `prompts/`, `skills/` and `case-studies/` when needed. Update both indexes and the changelog, review the diff, check links and run relevant tests. Tag verified releases and include bilingual notes.

Documentation, workflows and prompts are available under [CC BY 4.0](LICENSE) where Lune holds the rights. Credit Lune, link the license and indicate changes. Third-party materials and linked repositories retain their own terms.

</details>

Maintained by **Lune** · Since November 24, 2026
