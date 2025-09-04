# FastAPI API 開發指南

本文檔記錄了在 FastAPI 專案中新增 API 端點的完整流程，以新增 Tests API 為範例。

## 新增 API 的完整流程

### 1. 確認資料模型已存在

首先確認對應的資料模型已在 `backend/app/models.py` 中定義：

```python
# Test table models
class TestBase(SQLModel):
    name: str = Field(max_length=255)
    description: str | None = Field(default=None, max_length=600)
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

### 2. 建立 API 路由檔案

建立新的路由檔案 `backend/app/api/routes/tests.py`：

```python
import uuid
from typing import Any

from fastapi import APIRouter, HTTPException
from sqlmodel import func, select

from app.api.deps import CurrentUser, SessionDep
from app.models import Test, TestCreate, TestPublic, TestsPublic, TestUpdate, Message

router = APIRouter(prefix="/tests", tags=["tests"])


@router.get("/", response_model=TestsPublic)
def read_tests(
    session: SessionDep, current_user: CurrentUser, skip: int = 0, limit: int = 100
) -> Any:
    """
    Retrieve tests.
    """
    count_statement = select(func.count()).select_from(Test)
    count = session.exec(count_statement).one()
    statement = select(Test).offset(skip).limit(limit)
    tests = session.exec(statement).all()
    return TestsPublic(data=tests, count=count)


@router.get("/{id}", response_model=TestPublic)
def read_test(session: SessionDep, current_user: CurrentUser, id: uuid.UUID) -> Any:
    """
    Get test by ID.
    """
    test = session.get(Test, id)
    if not test:
        raise HTTPException(status_code=404, detail="Test not found")
    return test


@router.post("/", response_model=TestPublic)
def create_test(
    *, session: SessionDep, current_user: CurrentUser, test_in: TestCreate
) -> Any:
    """
    Create new test.
    """
    test = Test.model_validate(test_in)
    session.add(test)
    session.commit()
    session.refresh(test)
    return test


@router.put("/{id}", response_model=TestPublic)
def update_test(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    id: uuid.UUID,
    test_in: TestUpdate,
) -> Any:
    """
    Update a test.
    """
    test = session.get(Test, id)
    if not test:
        raise HTTPException(status_code=404, detail="Test not found")
    update_dict = test_in.model_dump(exclude_unset=True)
    test.sqlmodel_update(update_dict)
    session.add(test)
    session.commit()
    session.refresh(test)
    return test


@router.delete("/{id}")
def delete_test(
    session: SessionDep, current_user: CurrentUser, id: uuid.UUID
) -> Message:
    """
    Delete a test.
    """
    test = session.get(Test, id)
    if not test:
        raise HTTPException(status_code=404, detail="Test not found")
    session.delete(test)
    session.commit()
    return Message(message="Test deleted successfully")
```

### 3. 註冊路由到主路由器

在 `backend/app/api/main.py` 中註冊新的路由：

```python
# 修改 import 語句
from app.api.routes import items, login, private, tests, users, utils

# 在路由器中註冊
api_router.include_router(login.router)
api_router.include_router(users.router)
api_router.include_router(utils.router)
api_router.include_router(items.router)
api_router.include_router(tests.router)  # 新增這行
```

## API 端點說明

新建的 Tests API 提供以下 5 個端點：

| 方法 | 端點 | 說明 | 回應模型 |
|------|------|------|----------|
| GET | `/api/v1/tests/` | 查詢所有測試記錄 (支援分頁) | TestsPublic |
| POST | `/api/v1/tests/` | 建立新的測試記錄 | TestPublic |
| GET | `/api/v1/tests/{id}` | 根據 ID 查詢特定測試記錄 | TestPublic |
| PUT | `/api/v1/tests/{id}` | 更新指定的測試記錄 | TestPublic |
| DELETE | `/api/v1/tests/{id}` | 刪除指定的測試記錄 | Message |

## 測試與驗證

### 1. 啟動開發伺服器

```bash
# 確保資料庫運行
docker compose up -d db

# 啟動 FastAPI 開發伺服器
uv run fastapi dev app/main.py
```

### 2. 驗證 API 端點

```bash
# 檢查 OpenAPI 規格中是否包含 tests 端點
curl -s http://127.0.0.1:8000/api/v1/openapi.json | python3 -c "
import json, sys
data = json.load(sys.stdin)
print([path for path in data['paths'].keys() if 'test' in path])
"

# 測試 API 端點 (需要身份驗證)
curl -s http://127.0.0.1:8000/api/v1/tests/
# 預期回應: {"detail":"Not authenticated"}
```

### 3. 查看 API 文檔

訪問 http://localhost:8000/docs 查看自動生成的 API 文檔，應該可以看到新的 "tests" 標籤。

## 常見問題與解決方案

### 問題 1: API 文檔中看不到新的端點

**現象**: 訪問 `/docs` 時看不到新建的 API 端點

**可能原因**:
1. 路由檔案中有語法錯誤
2. 沒有在主路由器中正確註冊
3. 模型導入錯誤

**解決步驟**:
1. 檢查伺服器啟動日誌是否有錯誤
2. 確認 OpenAPI 規格中是否包含端點：
   ```bash
   curl -s http://127.0.0.1:8000/api/v1/openapi.json | python3 -c "
   import json, sys
   data = json.load(sys.stdin)
   tests_paths = {k:v for k,v in data['paths'].items() if k.startswith('/api/v1/tests')}
   for path, methods in tests_paths.items():
       for method, details in methods.items():
           print(f'{method.upper()} {path}: {details.get(\"summary\", \"No summary\")}')
   "
   ```
3. 重新整理瀏覽器快取 (Ctrl+F5)

### 問題 2: 資料庫連接失敗

**現象**: 啟動時出現 PostgreSQL 連接錯誤

**解決方案**:
```bash
# 啟動 PostgreSQL 資料庫
docker compose up -d db

# 等待資料庫完全啟動後再啟動應用程式
```

### 問題 3: 401 未授權錯誤

**現象**: 測試 API 端點時返回 401 錯誤

**說明**: 這是正常現象，因為所有 API 端點都需要身份驗證。需要先登入取得 token。

## 開發模式與生產模式差異

**開發模式**:
- 使用 `uv run fastapi dev app/main.py`
- 支援熱重載
- 詳細錯誤資訊

**生產模式**:
- 使用 `docker compose up backend`
- 性能最佳化
- 錯誤資訊最小化

## 最佳實務

1. **遵循現有模式**: 參考 `items.py` 等既有路由檔案的結構
2. **錯誤處理**: 適當使用 HTTPException 處理錯誤情況
3. **身份驗證**: 使用 `CurrentUser` 依賴確保安全性
4. **資料驗證**: 利用 Pydantic 模型自動驗證輸入資料
5. **文檔字串**: 為每個端點提供清楚的文檔說明
6. **分頁支援**: 對於清單端點提供 skip/limit 分頁參數

## 檔案位置總覽

- **路由檔案**: `backend/app/api/routes/tests.py`
- **主路由器**: `backend/app/api/main.py`
- **資料模型**: `backend/app/models.py`
- **API 文檔**: `http://localhost:8000/docs`
- **OpenAPI 規格**: `http://localhost:8000/api/v1/openapi.json`