# 音乐馆桌面网页

使用 Vue 3、Vite 和 GSAP。解压后可直接打开 `dist/index.html`，请将旁边的 `images` 目录一同保留。开发时使用 Node.js 22 和 npm，在项目根目录运行以下命令。

```sh
npm ci
npm run dev
```

运行 `npm run build` 会重新生成 `dist`，运行 `npm run preview` 可预览构建结果。

## 功能与样式

- 左右拖动歌单可翻页。点击歌单后可以查看曲目，收藏歌曲或切换唱片。收藏和最近浏览保存在当前浏览器。
- 节拍工坊使用浏览器的 Web Audio 合成鼓声，独立于歌曲音源。
- 主题色为纯橙色 `#D94E16`。可在 `src/style.css` 的 `:root` 中调整主色、悬停色和浅色背景。
- `src/App.vue` 管理开场动画和页面过渡，`src/components/` 包含页面和交互组件，`src/library.js` 管理曲库、收藏、队列和媒体状态。系统启用减少动态效果时会跳过主要动画。

## 数据接口

当前使用 `src/data/catalog.json` 的示例数据，未连接数据库，未打包歌曲音频。榜单按曲目时长、节拍和歌单收录次数在浏览器内排序。示例顺序用于展示推荐位。

1. 后端读取数据库，提供返回 JSON 的 GET 接口。字段和层级可直接参照示例数据。
2. 复制 `.env.example` 为 `.env.local`，将 `VITE_CATALOG_URL` 设置为接口地址，如 `http://localhost:8080/api/catalog`。跨域时需由后端允许前端来源。数据库密码和密钥只放在服务端。
3. 重启开发服务或重新构建。使用接口时建议用 HTTP 服务访问网页。接口请求与校验在 `src/services/catalog.js`，清空该配置即可恢复本地示例。

| 数组 | 字段与用途 |
| --- | --- |
| tracks | id、title、artist、genre、bpm、duration（秒）、cover、audioUrl。audioUrl 为空时只浏览详情，提供可访问的音频 URL 后启用播放和进度控制。 |
| artists | id、name、cover。name 与曲目的 artist 一致。 |
| playlists | id、title、cover、categories（分类名数组）、trackIds（按顺序排列的曲目 ID 数组）。 |
| features（可选） | title、description、image、playlistId，关联精彩推荐和歌单。 |

各表的 ID 与引用它的字段应使用相同类型。封面和推荐图可以直接使用图片 URL。示例中的 `poster:`、`art:` 和 position 用于裁切本地图集，普通图片不需要 position。

## 设计与素材来源

页面结构参考 https://y.qq.com/
动效参考 https://snakeball.jiejoe.com/ 、 https://www.cosmicbroth.com/ 和 https://www.shadow-bling.com/
GSAP 来自 npm 的 gsap 包，具体版本见 package-lock.json。 https://gsap.com/standard-license/
posters.png 和 arts.png 为生成插画。人像仅作示意，与演示艺名无关。
Unsplash 照片来源
- pic1.jpg    https://images.unsplash.com/photo-1517841905240-472988babdf9
- pic2.jpg    https://images.unsplash.com/photo-1516280440614-37939bbacd81
- pic3.jpg    https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f
- pic4.jpg    https://images.unsplash.com/photo-1519699047748-de8e457a634e
- pic5.jpg    https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4
- pic6.jpg    https://images.unsplash.com/photo-1506157786151-b8491531f063
- pic7.jpg    https://images.unsplash.com/photo-1492562080023-ab3db95bfbce
- pic8.jpg    https://images.unsplash.com/photo-1514525253161-7a46d19cd819
- pic9.jpg    https://images.unsplash.com/photo-1511379938547-c1f69419868d
- pic10.jpg    https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b

