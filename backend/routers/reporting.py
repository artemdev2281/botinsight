from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from analytics import get_analytics
from database import get_db
from log_import import ImportFile, ImportResult, import_logs
from models import Project
from routers.helpers import get_owned_project

router = APIRouter(prefix="/projects/{project_id}", tags=["Reporting"])


@router.get("/analytics")
def read_analytics(project: Project = Depends(get_owned_project), db: Session = Depends(get_db)):
    return get_analytics(db, project.id)


@router.post("/import", response_model=ImportResult, status_code=201)
def upload_logs(
    file: ImportFile, project: Project = Depends(get_owned_project), db: Session = Depends(get_db)
):
    return import_logs(db, project.id, file)
