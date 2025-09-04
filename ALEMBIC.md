# Alembic 遷移指令參考

## 基本概念

Alembic 是 SQLAlchemy 的資料庫遷移工具，用於管理資料庫結構變更的版本控制。

## 常用指令

### 查看遷移狀態

```bash
# 查看目前遷移版本
uv run alembic current

# 查看遷移歷史
uv run alembic history

# 查看遷移歷史（詳細版本）
uv run alembic history --verbose
```

### 生成遷移檔案

```bash
# 自動生成遷移檔案（推薦）
uv run alembic revision --autogenerate -m "描述變更內容"

# 手動建立空的遷移檔案
uv run alembic revision -m "描述變更內容"
```

### 執行遷移

```bash
# 升級到最新版本
uv run alembic upgrade head

# 升級到指定版本
uv run alembic upgrade <revision_id>

# 升級一個版本
uv run alembic upgrade +1

# 降級一個版本
uv run alembic downgrade -1

# 降級到指定版本
uv run alembic downgrade <revision_id>

# 降級到初始狀態
uv run alembic downgrade base
```

### 查看 SQL 預覽

```bash
# 查看升級 SQL（不執行）
uv run alembic upgrade head --sql

# 查看從目前版本到指定版本的 SQL
uv run alembic upgrade <revision_id> --sql
```

## 完整工作流程範例

### 1. 新增表格到現有 Model

以新增 Test 表格為例：

#### 步驟 1: 修改 models.py

在 `backend/app/models.py` 中新增：

```python
# Test table models
class TestBase(SQLModel):
    name: str = Field(max_length=255)
    description: str | None = Field(default=None, max_length=500)
    status: str = Field(default="active", max_length=50)

class TestCreate(TestBase):
    pass

class TestUpdate(TestBase):
    name: str | None = Field(default=None, max_length=255)
    status: str | None = Field(default=None, max_length=50)

class Test(TestBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)

class TestPublic(TestBase):
    id: uuid.UUID

class TestsPublic(SQLModel):
    data: list[TestPublic]
    count: int
```

#### 步驟 2: 確保資料庫執行中

```bash
# 啟動 PostgreSQL 資料庫
docker compose up -d db
```

#### 步驟 3: 生成遷移檔案

```bash
cd backend
uv run alembic revision --autogenerate -m "Add test table"
```

#### 步驟 4: 檢視生成的遷移檔案

檢查 `backend/app/alembic/versions/` 中新生成的檔案內容是否正確。

#### 步驟 5: 執行遷移

```bash
uv run alembic upgrade head
```

#### 步驟 6: 驗證遷移

```bash
# 確認目前版本
uv run alembic current

# 查看遷移歷史
uv run alembic history
```

### 2. 修改現有欄位

#### 步驟 1: 修改 Model 定義

例如修改 Test 表格的 name 欄位長度：

```python
class TestBase(SQLModel):
    name: str = Field(max_length=500)  # 從 255 改為 500
    description: str | None = Field(default=None, max_length=500)
    status: str = Field(default="active", max_length=50)
```

#### 步驟 2-6: 重複上述步驟 2-6

```bash
uv run alembic revision --autogenerate -m "Increase test name field length"
uv run alembic upgrade head
```

## 重要注意事項

### 前置條件
- 確保 PostgreSQL 資料庫正在運行
- 在 `backend` 目錄下執行所有 alembic 指令

### 安全實務
1. **備份資料庫**: 在生產環境執行遷移前務必備份
2. **檢視遷移檔案**: 自動生成的遷移檔案可能需要手動調整
3. **測試遷移**: 在開發環境先測試遷移是否正確
4. **版本控制**: 將遷移檔案納入 Git 版本控制

### 常見問題解決

#### 連接資料庫失敗
```bash
# 錯誤: connection to server at "127.0.0.1", port 5432 failed
# 解決: 啟動資料庫服務
docker compose up -d db
```

#### 遷移衝突
```bash
# 查看分支情況
uv run alembic branches

# 合併分支
uv run alembic merge <revision1> <revision2> -m "merge message"
```

#### 重置遷移歷史（謹慎使用）
```bash
# 降級到基礎狀態
uv run alembic downgrade base

# 刪除遷移檔案後重新開始
uv run alembic revision --autogenerate -m "Initial migration"
```

## 檔案位置

- **遷移檔案目錄**: `backend/app/alembic/versions/`
- **Alembic 設定**: `backend/app/alembic/alembic.ini`
- **環境設定**: `backend/app/alembic/env.py`
- **模型定義**: `backend/app/models.py`