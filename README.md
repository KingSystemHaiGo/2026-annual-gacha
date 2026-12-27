# 2026 年度抽卡总结 · 你的今年出金了吗？

纯前端静态互动小游戏，打开即玩、零后端、零外部联网依赖、零自由文本输入（本地仅用 `localStorage` 保存图鉴进度与音效开关）。

## 玩法亮点

- **物理撕包手感**：240Hz 子步进弹簧求解器、摇包透光验欧非、96 段锯齿铝箔可控撕裂（撕一半松手弹性回弹）、碎金银箔与棱镜星芒爆发。
- **双模式开玩**：支持「开始测试（8 道轻松吐槽题）」或首页「直接盲撕 →」，连非 2 包第 3 包触发真·大保底。
- **20 张年度主卡 + 切片卡 + 2027 跨年转运签**：画窗与票根卡框分离，3D 倾斜棱镜闪膜带人脸避让遮罩；支持单点悬念翻牌、横扫连翻、一键翻开与 9:16 结案海报本地导出。
- **纯离线实时音效**：Web Audio API 程序化合成铝箔揉捏、撕纸音与五阶稀有度翻牌和弦，无外部音频文件。

## 本地预览

直接双击 `index.html`，或在项目根目录启动任意静态服务：

```bash
python -m http.server 8765
```

## 静态托管（推荐国内访问速度）

本仓库为纯静态站点，根目录即 `dist`（无需构建命令）：

- **Vercel / Cloudflare Pages**：直接导入本仓库，Build Command 留空，Output Directory 设为 `.`
- **腾讯云 EdgeOne Pages / 阿里云 ESA Pages**：直接导入本仓库或上传静态 ZIP 包即可一键分发国内节点
- **GitHub Pages**：`Settings → Pages → Deploy from a branch (main / root)`（仓库已附 `.nojekyll`）

## 开源许可与致谢

- 物理撕包引擎与实时 Web Audio 声效改编自 [`Lone3m-tech/prism-holo-pack`](https://github.com/Lone3m-tech/prism-holo-pack)（**MIT License**），完整声明见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。
- **未包含**原仓库 `assets/brand/` 或 `assets/characters/` 专有资产；**未使用**任何 GPL-3.0 源码。
- 相关视频：[B站 `BV1MF27zFEm4`](https://www.bilibili.com/video/BV1MF27zFEm4)
