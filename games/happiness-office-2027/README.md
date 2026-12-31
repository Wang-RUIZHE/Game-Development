# 好运弹弹乐 · Lucky Bounce

中英双语的新年弹球和好友礼物小站。红金配色、30 种礼物、6 张签卡，游戏结束后随机揭晓祝福及礼物。

## 正式版 / Friends edition

- 朋友无需登录 ChatGPT，通过专属邀请链接打开。
- 默认每条邀请一份礼物；可通过 `INVITE_RULES` 为指定邀请配置两份不同礼物及专属称呼。重复打开、刷新、换设备可找回已保存结果。
- 两份礼物的邀请在第一份揭晓后显示“再抽一份”；无需重玩游戏。抽完可切换“礼物 1 / 礼物 2”。
- 有效邀请由服务端运行时配置决定。当前活动由所有者配置 10 条邀请；真实邀请链接不在源码中。
- 礼物卡显示双语祝贺语、礼物编号，提示保存结果并联系瑞喆安排实物领取。
- 普通首页可分享游戏，但没有邀请的人不能新增礼物记录。
- 微信按钮复制普通游戏链接，WhatsApp 按钮打开预填分享文本。好友的专属邀请由所有者单独发送，不会被“分享游戏”按钮泄露。
- 页面和复制文字均不显示价格。没有支付、购物、短信、账号注册或自动给朋友发消息。

This is a public web app, not a registered WeChat Mini Program. WeChat sharing uses a copied webpage link; WhatsApp uses its click-to-chat share URL. Actual in-app access depends on the messaging app and network. Real gift fulfilment is arranged directly with Ruizhe; the app records draws, not physical delivery.

## 游戏 / Game

拖动挡板、鼠标移动，或方向键 / A、D 接球。最多 30 秒、三次机会；连续击中星星有加分和速度提升。分数和签卡选择不影响礼物池。系统减少动态效果偏好会关闭纸屑动画。

## 运行 / Run

需要 Node.js 24 或更新版本（本地预览使用内置 SQLite）：

```bash
npm run dev
```

预览会打印就绪信息。Sites 通过自己的预览命令设置地址。本地开发默认端口为 3000。

本地测试邀请使用 `#gift=00000000000000000000000000000001`，仅本地预览有效，不能占用正式名额。正式运行需要 D1 的 `DB` 绑定和 `INVITE_CODES` 运行时密钥。

```bash
npm test
npm run build
node scripts/validate-artifact.mjs
```

## 文件 / Files

- `index.html`：游戏、双语文案、礼物池、邀请状态和分享界面。
- `worker/index.js`：Worker 模板和邀请验证、抽签、结果找回 API。
- `scripts/build.mjs`：把页面和礼物数据嵌入单文件 Worker，并复制部署清单及迁移文件。
- `drizzle/0000_gift_claims.sql`：抽签记录的初始数据库结构。
- `drizzle/0001_second_gift.sql`：为旧记录追加可空的第二份礼物字段，保留首份结果。
- `scripts/preview.mjs`：本地 HTTP 和 SQLite 预览适配器，不包含正式邀请。
- `scripts/test-worker.mjs`：服务端功能测试，只使用合成测试邀请。

## 部署 / Deployment

本地运行可使用 `.openai/hosting.example.json`；部署到 Sites 时由所有者配置实际 `.openai/hosting.json` 和 Site ID。Sites 的 `.openai/hosting.json` 声明 `d1: "DB"`，不使用静态目录入口。平台在发布时处理 `dist/.openai/drizzle/` 的迁移。

仅在运行时密钥中配置 `INVITE_CODES`，其格式为 JSON 数组，每项包含一个不变的 `id` 和随机、不公开的 `token`。不得把真实 token、邀请清单或环境密钥提交到 GitHub。更改现有邀请的 id 会视为新的邀请，因此不要用轮换 id 作为日常编辑方式。

真实邀请链接通过 URL 片段传给页面，再通过同源 POST 请求提交；页面设置 no-referrer，不把片段放进分享元数据。数据库唯一键保证同一邀请只保存一个结果，重复或并发请求返回原结果。

Invitation links act as bearer invitations: send each to one friend and do not post the full list publicly. Forwarding an invitation shares access to the same gift; it does not create an extra gift. There is no identity verification tying a link to a named person. The owner tracks whom each invitation was sent to and checks gift codes when arranging delivery.

## 验证 / Validation

测试覆盖：无效邀请拒绝、跨来源写入拒绝、同一邀请 20 次并发请求只产生一个结果、结果找回、10 个配置邀请的名额上限、价格不显示、双语正式文案和分享入口。浏览器测试了游戏、服务器抽签、编号、刷新找回和微信复制；正式站点发布后检查公开访问及线上数据库状态。

## 专属双礼物 / Two-gift invitations

`INVITE_RULES` 是运行时 JSON 配置，以现有邀请 id 为键，规则支持 `limit: 2`、`nameZh`、`nameEn`；没有规则的邀请仍只有一份。真实规则和邀请凭证不提交到 GitHub。

请求 `/api/draw` 时通过 `drawNumber: 1` 或 `2` 标识本次抽取。每一次都独立防止重复提交；第二份强制排除第一份礼物，第三份被拒绝。默认不传序号时返回第一份，兼容旧页面。

新增测试包括：旧数据库升级后保留首份礼物、每份各 20 次并发请求只确定一个结果、两份礼物不同、全部结果找回、其他九条邀请仍只允许一份，以及新增界面元素和脚本语法。
