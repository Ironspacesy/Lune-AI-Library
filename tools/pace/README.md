# PACE · 训练日志

[打开 PACE](https://pace-training-journal.lunelab.workers.dev/) · [免登录打开肌群图谱](https://pace-training-journal.lunelab.workers.dev/#muscles) · [动作图解](https://pace-training-journal.lunelab.workers.dev/#moves) · [本地运行](#本地运行) · [自行部署](#自行部署)

**把在健身房里最常做的事放到一屏。** 今天练什么、上一组多重、还要休息多久，都能在手机上完成。支持月青浅色和深色外观。

PACE is a mobile-first training journal for strength workouts, GPS runs and guided mobility. Explore the illustrated exercise library without signing in. Create an account to sync your plan and completed workouts. This folder contains the standalone React, TypeScript and Cloudflare Workers + D1 edition.

## Lune训练计划大礼包

[预览三天训练和小骨动画](https://pace-training-journal.lunelab.workers.dev/#lune) · [进入训练日志](https://pace-training-journal.lunelab.workers.dev/)

在「训练计划」打开礼包，选周六或周日，再点「导入每周计划」。预览不写入账号。登录后确认才启用，从当天开始，保留单日改期、训练记录、步数和进行中的草稿。重新打开礼包可调整组数、切换周末，或在底部恢复导入前的固定周计划。恢复时保留单日调整，替换当前固定动作。

| 每周安排 | 主项和辅助动作 | 含热身和拉伸 | 加核心后 |
| --- | --- | ---: | ---: |
| 周二 · 胸和肱二头 | 杠铃卧推、哑铃卧推、坐姿器械推胸、蝴蝶机夹胸、杠铃弯举、锤式弯举 | 61 分 | 71 分 |
| 周四 · 肩背 | 引体向上、坐姿哑铃推举、坐姿绳索划船、高位下拉、器械侧平举、单臂哑铃划船、反向蝴蝶机飞鸟 | 69 分 | 78 分 |
| 周六或周日 · 臀腿和肱三头 | 传统杠铃硬拉、史密斯深蹲、保加利亚分腿蹲、高脚杯深蹲、坐姿负重提踵、绳索下压 | 67 分 | 76 分 |

- 跟练从 6 分钟动态热身开始，主要动作前另留约 5 分钟轻重量准备。练过热身可以直接进力量训练。打卡后可按训练部位拉伸。热身、力量和拉伸分别记时。
- 表内是默认配置的估计时长，包含每次约 3 秒、单侧两边、换器械和 45、90 或 150 秒的组间休息。训练中可单独调整当前组的倒计时。主项通常 4 组，部分辅助动作 3 组。可按当天状态减量，引体可换成辅助引体，反向飞鸟可换成绳索面拉。
- 「核心大礼包」加入平板支撑、卷腹、自行车卷腹和死虫式，默认各 2 组。可放进固定日或单日清单，也能在训练中临时追加。已有的动作不会重复，超过单日 15 个动作时保留原清单。快速打卡只带入动作名，组数按实际填写。
- 「小骨试练」在内存中模拟跟练三周、再休息十天或连续重复同一套动作。动画用于比较方案，只有实际记录会改变首页小骨。系统开启减少动态效果时直接显示结果。

The optional Lune program combines three weekly gym sessions, a reusable core circuit, warm-ups and guided stretches. Preview the plan and character without writing a workout. Import keeps the prior weekly schedule available for restoration and preserves dated overrides. The character is a game and does not measure muscle mass or diagnose fatigue.

## 小骨和肌群恢复图

[免登录试一试小骨和恢复时间轴](https://pace-training-journal.lunelab.workers.dev/#buddy) · [进入个人训练日志](https://pace-training-journal.lunelab.workers.dev/)

![小骨的骨架、胸臂疲劳、只练上身和全身训练四种状态](buddy.png)

- **快速打卡**　只选部位，或从当天计划和动作库中勾选实际做过的动作。可以单独填约几组、约几分钟、整体强度和结束时刻。没填组数会标为未知，没填总时长且每个动作都记了用时才会自动合计。精确记录的重量和次数记忆会保留。
- **肌群恢复图**　在首页小骨旁切换，点正面、背面或分区列表中的 25 个肌群，查看主练、辅助、距上次训练和剩余参考时间。无记录为灰色，刚训练后优先休息为红色，到参考区间下限转黄，到上限转绿。展开「查看全部」并点选肌群可对比三档强度。
- **制定计划**　可先点星期和训练部位，也可以直接从身体图多选。按每次 10–180 分钟、器材、组数和目标强度自动安排，优先考虑目标覆盖和当前恢复情况。选择日期进入单日动作编辑也能点图追加或重排，保存单日不会修改固定周计划。
- **调整建议**　常规自动排课留出 5 分钟准备，按切换动作、组间 90 秒、每次约 3 秒及计时动作的目标秒数估算，单侧动作计两边。超时、单次训练量大、同一肌群间隔短会提示。出现建议仍可保存。器材不适用或超过单日 15 个动作导致目标未覆盖时，请调整选择。
- **角色成长**　按最近 42 天的日志重算，胸、臂、背、肩、臀腿、核心各自变化。同一部位前 3 天休息不扣进度，第 4 天开始变细。恢复窗口内重复主练同一肌群可能触发疲劳表情，暂停该部位的本次增长。步数与跑步有助于保持活力，同日仅取较大的游戏奖励，不计作力量训练。角色仅用于娱乐。

参考间隔是应用的排课预设，不能判断组织损伤、实际增肌或是否完全恢复。实际打卡优先，没打卡的计划不会计入。只勾部位时整片粗估，没有结束时刻时按北京时间中午估算，未选强度按适中计算。时间重叠时保留剩余间隔最长的记录。重练同一肌群之间尽量留一个完整休息日。如仍明显酸痛、发力不稳，可延长休息。参考 [Mayo Clinic](https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/weight-training/art-20045842) 和[力竭训练与短期恢复研究](https://pubmed.ncbi.nlm.nih.gov/26667923/)，具体时长与颜色阈值见 [readiness.ts](app/readiness.ts)。

### 旅行时带入步数

打开「训练记录 → 步数与导入」，按天填总数，或导入最多 31 天的每日汇总。支持两列 CSV 或粘贴文本。

```csv
日期,步数
2026-12-14,8420
2026-12-15,12030
```

手机上的快捷指令也可将已去重的每日总数用「打开 URL」带入，例如 `https://你的域名/#steps=2026-12-15,12030`。使用日期和整数变量替换示例数字。在 PACE 确认账号、日期和总数后再保存。步数出现在链接片段中，请勿分享带数据的链接。无需给快捷指令账号密码或 API 密钥。网页不会在后台读取 Apple 健康或 Health Connect，不要直接汇总手机和手表的重复样本。

## 先看动作练到哪里

[![反向蝴蝶机飞鸟的两步图解，正背面标出三角肌后束和辅助肌群](muscle-map.png)](https://pace-training-journal.lunelab.workers.dev/#muscles)

- **从位置找动作**　进入「动作库 → 肌群图谱」，点正面或背面，或用下方按钮选择肌群，再查看匹配的主练动作。
- **从动作看位置**　打开动作详情，月青色表示主练，琥珀色表示辅助。点图或下方肌群名称可放大，点「全身」还原。虚线标注部分深层肌肉的大致位置。
- **把图用在计划里**　展开「细分肌群」后可以直接点选或取消。可选范围随训练部位和器材变化。周报按已记录动作高亮，同一肌群同时主练和辅助时优先展示主练，表格保留两列组数。

## 从一次肩臂训练开始

1. 在动作库选「肩部 → 三角肌后束」，可以看到哑铃反向飞鸟、反向蝴蝶机飞鸟、绳索面拉和绳索反向飞鸟。点进动作看起止图、器材、主练与辅助肌群、操作要领和注意事项。
2. 注册后打开「训练计划 → 制定计划」，选择肩部、手臂，再展开「细分肌群」。例如勾选三角肌中束、三角肌后束和肱二头肌，设定训练日、器材和组数，预览后保存。只选大类也能排课。
3. 在「训练打卡」开始训练。滚动调整重量或点数字输入，后续组沿用上一组，还可以临时加组。下次训练会参考上一次记录。杠铃模式输入单侧片重，例如空杆 20 kg、每侧 7.5 kg，最终记为 35 kg。空杆和步长均可调整。
4. 在首页点「本周训练」查看周报。主练和辅助分开统计。一次动作可能涉及多个肌群，逐行相加会重复计算。只打卡、没填动作时，周报不会猜测具体练了几组。

### 124 个动作 · 6 个部位 · 25 个细分肌群

| 部位 | 可选重点 |
| --- | --- |
| 肩部 | 三角肌前束、三角肌中束、三角肌后束、肩袖肌群、肩胛稳定肌 |
| 手臂 | 肱二头肌、肱三头肌、肱肌、前臂 |
| 胸部 | 胸大肌锁骨部、胸大肌胸肋部 |
| 背部 | 背阔肌、斜方肌、菱形肌、竖脊肌 |
| 臀腿 | 股四头肌、腘绳肌、臀大肌、臀中肌、髋内收肌群、小腿肌群 |
| 核心 | 腹直肌、腹斜肌、腹横肌、髋屈肌群 |

训练重点描述常见动作形式。手臂路径、握法和器械设置都可能改变实际发力。周报不估算肌肉增长或流失量。恢复提醒可以跳过，训练时按自己的状态调整。

## 其他使用场景

- **某天有事**　将这一次训练挪到休息日，或交换、复制、撤销单日安排。每周模板可以保留。
- **户外和跑步机**　户外授权定位后显示距离、计时、配速和分段。室内可计时补距离，也可手动录入。GPS 漂移、遮挡和锁屏可能影响结果，跑步时建议保持页面在前台。
- **热身、拉伸和组间休息**　跟随示意图与倒计时完成训练前后的动作，组间单独计时。播放器支持本机音频和 HTTPS 音频直链。后台播放取决于浏览器和系统。
- **复盘**　在「训练记录 → 导出数据」选择 Markdown、CSV 或 JSON。Markdown 带分析问题，CSV 适合表格，JSON 保留结构。文件在本机生成，应用不会自动把记录发送给 AI。发送前请检查笔记和日期。
- **手机使用**　在手机浏览器打开网站，可通过浏览器菜单添加到主屏幕。同步需要联网。

## 账号和数据

- 网站公开注册。用户名为 3–24 位英文字母、数字或下划线，忽略大小写。密码为 12–128 位。无需邮箱，目前没有邮箱找回密码功能，请使用密码管理器保存独立密码。
- 登录有效期最长 14 天。点击头像可以退出。已完成记录和计划按账号保存在 D1，未完成训练保存在当前浏览器，退出时清除本账号的训练草稿。公开站与其他部署的数据互相独立。
- 跑步记录同步距离、用时、分段及自填备注，不同步 GPS 路线。请避免在笔记里输入敏感身份信息。站点运营者具备数据库管理权限。
- 浏览器用 PBKDF2-SHA256 派生登录凭据，服务端再用每个账号的随机盐派生校验值。登录凭据等同密码，只能通过 HTTPS 传输，本地回环开发除外。D1 保存会话摘要，生产 Cookie 使用 Secure、HttpOnly 和 SameSite=Lax。服务端根据会话确定数据归属，使用版本号检测并发修改。
- 登录凭据绑定站点源。自建时先确定长期使用的域名，不要让不同域名随意共用同一批账号。更换域名需要事先规划账号迁移。公开运营前请自行评估注册限流、备份、用户数据删除与隐私告知需求。

## 本地运行

需要 Node.js 22.13 或更高版本。以下命令在仓库根目录执行。

```sh
cd tools/pace
npm ci
npm test
npm run dev
```

打开 Wrangler 输出的本地地址。在同一个地址注册和登录。开发脚本会先编译前端，初始化本地 D1，再启动 Worker。修改前端后重新构建。开发数据仅存于本地的 `.wrangler/`，不需要线上数据库。

## 自行部署

原 ChatGPT 体验站单独发布。Cloudflare 版使用自己的数据库。在 Workers Builds 关联此仓库并启用生产分支自动部署后，向 `main` 推送会触发构建。根目录设为 `tools/pace`，构建命令留空，部署命令为 `npm run deploy`。部署成功后刷新网页即可。此版沿用原有 journal 表，无需重建 D1。

本目录可独立部署到自己的 Cloudflare 账号。线上托管版使用相同的训练界面和账号逻辑，构建入口不同。仓库不含实际用户记录或部署密钥。复用仓库时务必替换自己的 D1 数据库 ID，令牌仅保存在 Cloudflare。

1. 在本目录完成依赖安装和测试，登录自己的 Cloudflare 账户并创建 D1。

   ```sh
   npx wrangler login
   npx wrangler d1 create pace-training
   ```

2. 在 [wrangler.jsonc](wrangler.jsonc) 已有的 `d1_databases[0]` 内填入返回的 `database_id`，保留 `binding` 为 `DB`，迁移目录为 `migrations`。如需改数据库名，同步调整 `database_name`。顶层 `name` 为 Worker 名称。
3. 核对目标账号与数据库后，运行 `npm run deploy`。该命令会构建项目、应用远程数据库迁移并部署 Worker。已有数据先备份。保持网页和 API 同源，确保代理保留 Cookie 和来源信息。
4. 打开部署地址，验证动作库、注册、保存计划、退出和重新登录。可在第二个测试账号确认记录隔离。

参考 [Cloudflare D1 文档](https://developers.cloudflare.com/d1/) 与 [Workers 静态资源文档](https://developers.cloudflare.com/workers/static-assets/)。

## 代码与验证

| 路径 | 内容 |
| --- | --- |
| [app/figure.ts](app/figure.ts) · [app/anatomy.tsx](app/anatomy.tsx) | 正背面矢量图、肌群定位和主辅高亮 |
| [app/fitness.ts](app/fitness.ts) · [app/muscles.ts](app/muscles.ts) | 动作、肌群标签、常用别名和计划生成 |
| [app/planner.tsx](app/planner.tsx) · [app/calendar-plan.ts](app/calendar-plan.ts) | 每周计划、器材过滤和单次调整 |
| [app/training.tsx](app/training.tsx) · [app/loads.ts](app/loads.ts) | 训练流程、滚轮、器材与重量记忆 |
| [app/track.ts](app/track.ts) · [app/running.tsx](app/running.tsx) | 定位采样、距离计算和跑步交互 |
| [worker/](worker/) · [migrations/](migrations/) | 账号、会话、记录校验和数据库表 |
| [scripts/](scripts/) | 构建前校验并解包 248 张 SVG 示意图，生成示例音轨 |
| [tests/](tests/) | 账号隔离、计划、负重、肌群覆盖、模拟 GPS 和数据导出等测试 |

`npm test` 使用合成记录和内存 SQLite，不接触线上账号。`npm run build` 做类型检查和生产构建。定位测试使用模拟采样，实际手机的锁屏、后台音频与定位精度仍需实机验证。

图谱按常见体表位置绘制，部分肌群采用代表区域。参考 [OpenStax 上肢肌群](https://openstax.org/books/anatomy-and-physiology/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs)、[Cleveland Clinic 三角肌](https://my.clevelandclinic.org/health/body/21875-deltoid-muscles)和[腹部肌群](https://my.clevelandclinic.org/health/body/21755-abdominal-muscles)。

[返回 Lune's AI Library](../../README.md)
