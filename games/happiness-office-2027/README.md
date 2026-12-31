# 好运弹弹乐 · Lucky Bounce

中英双语的新年弹球小游戏。Move the paddle, break the stars, and draw a little fortune from Ruizhe.

## 玩法 / How to play

1. 打开就是弹球画面，点“开始游戏 / Tap to play”。
2. 用手指拖动、鼠标移动，或方向键 / A、D 控制挡板。
3. 把小球弹回去击碎星星；连续击中三颗有加分和连击提示，小球会逐渐加速。
4. 每局最多 30 秒、三次机会；全部星星被击碎也会提前结束。
5. 游戏结束后，从六张签卡里选一张，揭晓中英文祝福及随机小礼物。

礼物与分数、选中哪张卡无关，没有输赢门槛。页面、礼物卡和复制文字均不显示金额。揭晓页和复制文字包含“恭喜您获得瑞喆赞助的小礼物一份”及对应英文。

The game ends after 30 seconds, after losing three balls, or after clearing all stars. Every completed game can draw from the same 30-gift pool, regardless of score. The interface, fortunes, gifts, and copied text are bilingual. No prices are displayed.

## 不重复抽取 / No consecutive repeats

礼物池扩展到 30 种，抽签卡片增为 6 张。每次排除同一浏览器上一次抽到的礼物，再从其余礼物中随机抽取。浏览器 localStorage 只记录上一次的礼物 ID，因此刷新或重新打开同一站点后仍能避开它。

清除站点数据、换浏览器或换设备会重置历史。浏览器禁止本地保存时，当前页面内仍会避免连续重复，但无法保证刷新后保留历史。这里保证的是连续两次不同，并非整轮礼物不重复。

Each draw excludes the previous gift. The last gift ID is saved locally in the same browser; if storage is unavailable, an in-memory fallback works until refresh. Clearing site data or changing browsers/devices resets this history.

## 本地运行 / Run locally

直接打开 `index.html`，或启动本地静态服务器：

```bash
python3 -m http.server 8000
```

然后访问 `http://localhost:8000`。无需安装依赖或构建，不加载外部图片、字体、音频或网络资源。剪贴板在 localhost 或 HTTPS 下更稳定，无法自动复制时会提供手动复制文本。

## 实现 / Implementation

所有代码在 `index.html`：

- `GIFTS`：30 份礼物及完整中英文文案。
- `newState()` / `advance()`：独立游戏状态与弹球物理，可在 Node 中验证。
- Canvas：星星、挡板、小球拖尾、命中粒子和连击反馈。
- 按实际时间推进，物理模拟以小时间步运行，降低低帧率时穿透碰撞的风险。
- 切换窗口或隐藏页面自动暂停；支持触屏、鼠标、键盘、高分屏和减少动态效果设置。

目录路径保留不变，方便沿用旧链接。The existing folder path is preserved for link compatibility.

## 试玩边界 / Preview limits

当前为可重复试玩的界面，无账号、支付、真实兑换登记或好友限次；刷新回到游戏。保存源码到 GitHub 不会自动启用 GitHub Pages 或注册微信小程序。

This is a replayable UI preview with no payments or real gift redemption. It does not create a WeChat Mini Program or automatically enable GitHub Pages.

## 验证 / Validation

已检查语法、30 份礼物的双语完整性和随机可达性、墙壁反弹、挡板接球、击中星星、掉球扣机会及倒计时结束。已在浏览器检查开始、键盘操作、计分、结束抽签、双语结果、复制和重玩。

新增验证：已穷举每一种上次礼物，确认其自身不可再次抽到，其余 29 种均可达；检查跨重载保存和禁用存储回退。浏览器实测刷新后的第二次抽取、6 张签卡、祝贺语和复制。

## 新年外观 / Festive appearance

暖红背景、金线灯笼、红金签卡和奶油色礼物卡。礼物揭晓时播放短暂的纸屑庆祝效果；系统开启减少动态效果时不播放纸屑。装饰不拦截游戏操作，手机上会缩小灯笼。

A red-and-gold New Year theme with lanterns, warm gift cards, and brief confetti on reveal. Confetti is skipped for reduced-motion preferences. All game rules, gift choices, and last-gift exclusion are preserved.
