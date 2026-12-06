from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

import crud
from database import get_db
from models import Project, User
from routers.helpers import get_current_user, get_owned_project
from schemas import ProjectCreate, ProjectRead, ProjectUpdate

router = APIRouter(prefix="/projects", tags=["Projects"])


@router.get("", response_model=list[ProjectRead])
def read_projects(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    return crud.get_projects(db, current_user.id)


@router.post("", response_model=ProjectRead, status_code=201)
def create_project(
    data: ProjectCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return crud.create_project(db, data, current_user.id)


@router.get("/{project_id}", response_model=ProjectRead)
def read_project(project: Project = Depends(get_owned_project)):
    return project


@router.put("/{project_id}", response_model=ProjectRead)
def update_project(
    data: ProjectUpdate,
    project: Project = Depends(get_owned_project),
    db: Session = Depends(get_db),
):
    return crud.update_project(db, project, data)


@router.delete("/{project_id}", status_code=204)
def delete_project(
    project: Project = Depends(get_owned_project),
    db: Session = Depends(get_db),
):
    crud.delete_project(db, project)
    return Response(status_code=204)
