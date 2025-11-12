# Unified-Frontend

多入口 Vite + React 前端，`/` 为前台，`/admin` 为后台（带登录鉴权）。

## 启动
```bash
npm install
npm run dev
# 访问 / 和 /admin
```

## 构建
```bash
npm run build
npm run preview
```

## 环境变量
`.env`/`.env.example` 中已包含常用配置：

| 变量 | 说明 |
| --- | --- |
| `VITE_API_BASE` | 后端 API 根路径 |
| `VITE_LOGO_DEV_PUBLIC_KEY` | [logo.dev](https://logo.dev/) 公共 Token，用于在创建卡片时按域名自动拉取站点图标（留空则回退到内置 SVG 图标） |

## 其他说明
- `public/404.html` 使用 `/home/demo/Documents/404.html` 提供的设计，任意未知路由都会跳转到该页面。
- 新增卡片时如果未填写 Icon URL，会根据站点域名使用 logo.dev 自动生成，失败时回退到默认矢量图标。
- Admin 页面在未登录时自动显示登录表单，登录后进入后台。
