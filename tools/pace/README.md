# PACE · 训练日志

[打开 PACE](https://pace-journal.iron-cold.chatgpt.site/) · [免登录打开肌群图谱](https://pace-journal.iron-cold.chatgpt.site/#muscles) · [动作图解](https://pace-journal.iron-cold.chatgpt.site/#moves) · [本地运行](#本地运行) · [自行部署](#自行部署)

**把在健身房里最常做的事放到一屏。** 今天练什么、上一组多重、还要休息多久，都能在手机上完成。支持月青浅色和深色外观。

PACE is a mobile-first training journal for strength workouts, GPS runs and guided mobility. Explore the illustrated exercise library without signing in. Create an account to sync your plan and completed workouts. This folder contains the standalone React, TypeScript and Cloudflare Workers + D1 edition.

## 先看动作练到哪里

[![反向蝴蝶机飞鸟的两步图解，正背面标出三角肌后束和辅助肌群](muscle-map.png)](https://pace-journal.iron-cold.chatgpt.site/#muscles)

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

当前公开体验站单独发布。提交本仓库不会自动更新体验站，自行部署会使用你自己的数据库。

本目录可独立部署到自己的 Cloudflare 账号。线上托管版使用相同的训练界面和账号逻辑，构建入口不同。仓库不含实际用户记录、数据库 ID 或部署密钥。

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
