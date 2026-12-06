from fastapi import Depends, HTTPException, Path
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt import InvalidTokenError
from sqlalchemy.orm import Session

import crud
from database import get_db
from models import Project, User
from security import read_access_token

bearer_scheme = HTTPBearer(bearerFormat="JWT")


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    unauthorized = HTTPException(
        status_code=401,
        detail="Invalid or expired access token",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        user_id = read_access_token(credentials.credentials)
    except (InvalidTokenError, ValueError):
        raise unauthorized from None

    user = crud.get_user(db, user_id)
    if user is None:
        raise unauthorized
    return user


def get_owned_project(
    project_id: int = Path(gt=0, le=2_147_483_647),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Project:
    project = crud.get_project(db, project_id, current_user.id)
    if project is None:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


def get_scenario_or_404(db: Session, project_id: int, scenario_id: int):
    scenario = crud.get_scenario(db, project_id, scenario_id)
    if scenario is None:
        raise HTTPException(status_code=404, detail="Scenario not found")
    return scenario


def get_dialog_or_404(
    db: Session, project_id: int, dialog_id: int, lock: bool = False
):
    dialog = crud.get_dialog(db, project_id, dialog_id, lock=lock)
    if dialog is None:
        raise HTTPException(status_code=404, detail="Dialog not found")
    return dialog


def get_message_or_404(db: Session, dialog_id: int, message_id: int):
    message = crud.get_message(db, dialog_id, message_id)
    if message is None:
        raise HTTPException(status_code=404, detail="Message not found")
    return message


def get_backlog_item_or_404(db: Session, project_id: int, item_id: int):
    item = crud.get_backlog_item(db, project_id, item_id)
    if item is None:
        raise HTTPException(status_code=404, detail="Backlog item not found")
    return item
