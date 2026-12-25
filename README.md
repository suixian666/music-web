# 音乐馆桌面网页

使用 Vue 3、Vite、Three.js 和 GSAP。解压后可直接打开 `dist/index.html`，请将旁边的 `images` 目录一同保留。开发时使用 Node.js 22 和 npm，在项目根目录运行以下命令。

```sh
npm ci
npm run dev
```

运行 `npm run build` 会重新生成 `dist`，运行 `npm run preview` 可预览构建结果。

## 登录与注册联调

开发时在项目根目录运行 `npm run dev`，前端地址为 `http://localhost:5173`。Vite 会把 `/api` 开头的请求代理到 `http://127.0.0.1:8081`，浏览器不需要直接跨端口请求，因此开发阶段不用配置 CORS。可通过环境变量 `VITE_PROXY_TARGET` 修改代理目标。

前端页面从页头的“登录”进入 `#login`，从登录页可以切换到 `#register`。登录成功后 JWT 和用户简要信息保存在当前标签页的 `sessionStorage` 中，退出登录时会清除。请求认证接口时使用统一响应中的 `code === 200` 判断成功。

如果设置了 `VITE_API_BASE_URL`，请求会直接发往该地址；这时需要由后端或网关配置 CORS。构建后的 `dist/index.html` 若直接通过 `file://` 打开，没有 Vite 代理，认证接口无法调用，请改用 `npm run preview` 或与后端同源部署。

## 功能与样式

- 左右拖动歌单可翻页。点击歌单后可以查看曲目，收藏歌曲或切换唱片。收藏和最近浏览保存在当前浏览器。
- 点击歌曲可进入详情页。九首示例曲使用原创演示歌词，按静音时间轴预览。点击歌词行或拖动进度条可跳转，点击中间按钮可暂停。接入音源后自动跟随实际音频进度。
- 选曲后播放器常驻底部。悬停在上沿进度条可查看时间，点击或拖动可跳转。点击右侧列表按钮从右侧展开播放列表，可直接切歌或收藏。再次点击列表按钮、点击列表外的页面或按 Esc 收起。
- 按住黑胶顺时针拨动可快进，逆时针可回退，松开恢复原来的播放状态。点击外圈可直接定位，十二点方向对应开头。唱片获得焦点后可用方向键调整 5 秒。外圈动效根据 BPM 生成，红色弧线表示进度。
- `src/vinyl.js` 使用 Three.js 渲染黑胶材质。浏览器没有 WebGL 2 时自动使用 CSS 纹理。唱臂、唱片和拖动交互在 `src/components/Turntable.vue`，声波在 `src/recordRing.js`。
- 点击唱片下方的评论按钮或向下滚动可进入评论区。示例评论来自曲库，新增的评论、回复、点赞按曲目保存在当前浏览器，不会提交到服务器。
- 节拍工坊使用浏览器的 Web Audio 合成鼓声，独立于歌曲音源。
- 主题色为红色 `#DC1F2E`。可在 `src/style.css` 的 `:root` 中调整主色、悬停色和浅色背景。
- `src/App.vue` 管理开场动画和页面过渡，`src/components/` 包含页面和交互组件，`src/library.js` 管理曲库、收藏、队列和媒体状态。系统启用减少动态效果时会跳过主要动画。

## 数据接口

当前使用 `src/data/catalog.json` 的示例数据，未连接数据库，未打包歌曲音频。榜单按曲目时长、节拍和歌单收录次数在浏览器内排序。示例顺序用于展示推荐位。

1. 后端读取数据库，提供返回 JSON 的 GET 接口。字段和层级可直接参照示例数据。
2. 复制 `.env.example` 为 `.env.local`，将 `VITE_CATALOG_URL` 设置为接口地址，如 `http://localhost:8080/api/catalog`。跨域时需由后端允许前端来源。数据库密码和密钥只放在服务端。
3. 重启开发服务或重新构建。使用接口时建议用 HTTP 服务访问网页。接口请求与校验在 `src/services/catalog.js`，清空该配置即可恢复本地示例。

| 数组 | 字段与用途 |
| --- | --- |
| tracks | id、title、artist、genre、bpm、duration（秒）、cover、audioUrl。可选字段包括 album、lyrics、instrumental、comments。audioUrl 为空且提供歌词时启用静音预览。 |
| artists | id、name、cover。name 与曲目的 artist 一致。 |
| playlists | id、title、cover、categories（分类名数组）、trackIds（按顺序排列的曲目 ID 数组）。 |
| features（可选） | title、description、image、playlistId，关联精彩推荐和歌单。 |

每首歌的 `lyrics` 是按起始秒数升序排列的数组，如 `[[0, "第一句"], [4.3, "第二句"]]`。没有歌词时可用 `instrumental: true` 标明纯音乐。可选的 `comments` 数组中，每条评论包含 id、author、avatar、body、createdAt（ISO 时间）和 likes。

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
