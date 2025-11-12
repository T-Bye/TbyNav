# TbyeNas - FastAPI + SQLite + JWT

FastAPI + SQLAlchemy 2 + SQLite 的后端，包含用户、分类、内容、站点配置模块，内置 JWT 登录与管理员校验。

## 功能
- SQLAlchemy 2 Declarative Base + `select()` 写法。
- 启动/测试自动建表并种子默认管理员 `admin / admin123`。
- OAuth2 + JWT 授权，管理员写接口统一在 `/api/*`。
- 覆盖 Auth/Users/Categories/Contents/Settings 的端到端测试。

## 启动
```bash
python -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt

uvicorn main:app --reload --port 8000
```
健康检查：`GET /health` ；文档：`/docs`

## 测试
```bash
uv run pytest   # 每条用例前会清理 app.db 并重新种子管理员
```

## 数据库模型
| 表 | 关键字段 | 说明 |
| --- | --- | --- |
| `users` | `username`、`email`、`password_hash`、`is_admin`、`created_at` | 管理后台用户，默认管理员 `admin / admin123` |
| `categories` | `name`、`description` | 内容分类，名称唯一 |
| `contents` | `title`、`slug`、`summary`、`body`、`category_id`、`author_id`、`created_at/updated_at` | 文章内容，可关联分类与作者 |
| `settings` | `key`、`value` | 站点配置项，key 唯一 |

## REST
- Auth: `/api/auth/login`, `/api/auth/me`, `/api/auth/register`
- Users: `/api/users`（管理员）
- Categories: `/api/categories`（读公开，写管理员）
- Contents: `/api/contents`（读公开，写管理员）
- Settings: `/api/settings`（管理员）
