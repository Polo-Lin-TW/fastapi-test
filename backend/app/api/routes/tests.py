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