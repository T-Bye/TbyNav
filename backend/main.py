from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, select, text
from sqlalchemy.orm import Session
from database import engine, Base
from settings import settings
from utils.security import hash_password
from models.user import User
from models.category import Category
from models.content import Content
from models.setting import Setting
from routers.user_router import router as user_router
from routers.category_router import router as category_router
from routers.content_router import router as content_router
from routers.setting_router import router as setting_router
from routers.auth_router import router as auth_router
from routers.navigation_router import router as navigation_router


SAMPLE_NAVIGATION = [
    {
        "name": "工作效率",
        "description": "常用的效率与团队协同工具",
        "links": [
            {
                "title": "飞书",
                "summary": "团队沟通与日程管理平台",
                "url": "https://www.feishu.cn/",
                "icon_url": "https://logo.clearbit.com/feishu.cn",
            },
            {
                "title": "Notion",
                "summary": "集文档、数据库与协作的知识库",
                "url": "https://www.notion.so/",
                "icon_url": "https://logo.clearbit.com/notion.so",
            },
            {
                "title": "Slack",
                "summary": "现代团队即时通讯",
                "url": "https://slack.com/",
                "icon_url": "https://logo.clearbit.com/slack.com",
            },
        ],
    },
    {
        "name": "创意精选",
        "description": "灵感站点与设计社区",
        "links": [
            {
                "title": "Dribbble",
                "summary": "设计师灵感社区",
                "url": "https://dribbble.com/",
                "icon_url": "https://logo.clearbit.com/dribbble.com",
            },
            {
                "title": "Behance",
                "summary": "高质量创意作品展示",
                "url": "https://www.behance.net/",
                "icon_url": "https://logo.clearbit.com/behance.net",
            },
            {
                "title": "Figma Community",
                "summary": "共享 UI 组件与模板",
                "url": "https://www.figma.com/community",
                "icon_url": "https://logo.clearbit.com/figma.com",
            },
        ],
    },
    {
        "name": "学习成长",
        "description": "精选内容与资讯平台",
        "links": [
            {
                "title": "稀土掘金",
                "summary": "中文开发者社区",
                "url": "https://juejin.cn/",
                "icon_url": "https://logo.clearbit.com/juejin.cn",
            },
            {
                "title": "Product Hunt",
                "summary": "发现全球最新产品",
                "url": "https://www.producthunt.com/",
                "icon_url": "https://logo.clearbit.com/producthunt.com",
            },
            {
                "title": "Coursera",
                "summary": "知名高校在线课程",
                "url": "https://www.coursera.org/",
                "icon_url": "https://logo.clearbit.com/coursera.org",
            },
        ],
    },
]

DEFAULT_SETTINGS = {
    "blog_title": "To Be Your Eyes",
    "blog_description": "测试开发技术分享",
    "blog_url": "https://example.com",
    "record_info": "京ICP备123456789号-1",
    "footer_text": "© 2024 TbyNav · MIT License",
    "footer_link": "https://github.com/T-Bye/TbyNav",
}


def _add_column_if_missing(table: str, column: str, ddl: str) -> None:
    with engine.begin() as conn:
        info = conn.exec_driver_sql(f"PRAGMA table_info({table})").fetchall()
        columns = {row[1] for row in info}
        if column not in columns:
            conn.exec_driver_sql(f"ALTER TABLE {table} ADD COLUMN {column} {ddl}")


def apply_sqlite_migrations() -> None:
    # SQLite (used in this project) does not support automatic migrations, so we add columns lazily.
    _add_column_if_missing("categories", "sort_order", "INTEGER NOT NULL DEFAULT 0")
    _add_column_if_missing("categories", "is_admin_only", "BOOLEAN NOT NULL DEFAULT 0")
    _add_column_if_missing("contents", "url", "VARCHAR(500)")
    _add_column_if_missing("contents", "icon_url", "VARCHAR(500)")
    _add_column_if_missing("contents", "is_admin_only", "BOOLEAN NOT NULL DEFAULT 0")
    _add_column_if_missing("contents", "sort_order", "INTEGER NOT NULL DEFAULT 0")


def ensure_admin(db: Session) -> User:
    admin = db.scalar(select(User).where(User.username == "admin"))
    if not admin:
        admin = User(
            username="admin",
            email="admin@example.com",
            password_hash=hash_password("admin123"),
            is_admin=True,
        )
        db.add(admin)
        db.commit()
        db.refresh(admin)
    return admin


def seed_settings(db: Session) -> None:
    existing = {item.key: item for item in db.execute(select(Setting)).scalars()}
    created = False
    for key, value in DEFAULT_SETTINGS.items():
        if key not in existing:
            db.add(Setting(key=key, value=value))
            created = True
    if created:
        db.commit()


def seed_navigation(db: Session, admin: User | None) -> None:
    category_total = db.scalar(select(func.count()).select_from(Category)) or 0
    content_total = db.scalar(select(func.count()).select_from(Content)) or 0
    if category_total > 0 or content_total > 0:
        return
    for idx, item in enumerate(SAMPLE_NAVIGATION):
        category = Category(
            name=item["name"],
            description=item["description"],
            sort_order=idx,
            is_admin_only=False,
        )
        db.add(category)
        db.flush()
        for order, link in enumerate(item["links"]):
            content = Content(
                title=link["title"],
                summary=link["summary"],
                url=link["url"],
                icon_url=link["icon_url"],
                category_id=category.id,
                author_id=admin.id if admin else None,
                sort_order=order,
            )
            db.add(content)
    db.commit()


def init_db() -> None:
    Base.metadata.create_all(bind=engine)
    apply_sqlite_migrations()
    with Session(bind=engine) as db:
        admin = ensure_admin(db)
        seed_settings(db)
        seed_navigation(db, admin)


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    yield


app = FastAPI(title=settings.APP_NAME, version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    with engine.connect() as conn:
        conn.execute(text("SELECT 1"))
    return {"status": "ok"}


# include routers
init_db()
app.include_router(auth_router)
app.include_router(user_router)
app.include_router(category_router)
app.include_router(content_router)
app.include_router(setting_router)
app.include_router(navigation_router)
