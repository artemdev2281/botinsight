import csv
import json
from collections import defaultdict
from io import StringIO
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, ValidationError, field_validator
from sqlalchemy import select
from sqlalchemy.orm import Session

from models import Dialog, Message, Scenario
from schemas import MessageContent
from services import BusinessError


class ImportFile(BaseModel):
    model_config = ConfigDict(extra="forbid")

    format: Literal["csv", "json"]
    content: str = Field(min_length=1, max_length=2_000_000)


class ImportResult(BaseModel):
    dialogs: int
    messages: int


class LogRow(MessageContent):
    dialog_id: str = Field(max_length=255, pattern=r"\S")
    scenario: str | None = Field(default=None, max_length=150, pattern=r"\S")
    status: Literal["completed", "abandoned", "fallback", "operator"]

    @field_validator("dialog_id", "scenario", "text", "intent")
    @classmethod
    def reject_null_characters(cls, value: str | None) -> str | None:
        if value is not None and "\x00" in value:
            raise ValueError("Поле содержит недопустимый символ")
        return value


def read_csv(content: str):
    reader = csv.DictReader(StringIO(content), strict=True)
    if not reader.fieldnames or len(set(reader.fieldnames)) != len(reader.fieldnames):
        raise BusinessError("В CSV нужны заголовки с уникальными именами столбцов.")

    for row in reader:
        if None in row or None in row.values():
            raise BusinessError(f"Строка CSV {reader.line_num}: число значений не совпадает с заголовком.")
        values = {key: value for key, value in row.items() if value != ""}
        try:
            if "confidence" in values:
                values["confidence"] = float(values["confidence"])
        except ValueError:
            raise BusinessError(f"Строка CSV {reader.line_num}: confidence должен быть числом.") from None
        if "is_fallback" in values:
            value = values["is_fallback"].lower()
            values["is_fallback"] = {"true": True, "false": False, "1": True, "0": False}.get(value, value)
        yield values


def read_rows(file: ImportFile) -> list[LogRow]:
    content = file.content.removeprefix("\ufeff")
    try:
        records = json.loads(content) if file.format == "json" else list(read_csv(content))
    except (csv.Error, ValueError, RecursionError):
        raise BusinessError("Не удалось прочитать файл. Проверьте формат CSV или JSON.") from None

    if not isinstance(records, list) or not records:
        raise BusinessError("Файл должен содержать список сообщений.")

    rows = []
    for index, record in enumerate(records, start=1):
        try:
            rows.append(LogRow.model_validate(record))
        except ValidationError as error:
            problem = error.errors(include_input=False)[0]
            field = ".".join(map(str, problem["loc"])) or "сообщение"
            raise BusinessError(f"Запись {index}, поле {field}: {problem['msg']}") from None
    return rows


def import_logs(db: Session, project_id: int, file: ImportFile) -> ImportResult:
    rows = read_rows(file)
    groups = defaultdict(list)
    for row in rows:
        groups[row.dialog_id].append(row)

    scenarios = {
        scenario.name: scenario
        for scenario in db.scalars(select(Scenario).where(Scenario.project_id == project_id))
    }

    for dialog_id, messages in groups.items():
        first = messages[0]
        if any((row.scenario, row.status) != (first.scenario, first.status) for row in messages):
            raise BusinessError(f"У сообщений диалога {dialog_id} должны совпадать scenario и status.")

        scenario = None
        if first.scenario:
            scenario = scenarios.get(first.scenario)
            if scenario is None:
                scenario = Scenario(project_id=project_id, name=first.scenario)
                scenarios[first.scenario] = scenario
                db.add(scenario)

        messages.sort(key=lambda row: row.sent_at)
        dialog = Dialog(
            project_id=project_id,
            external_id=dialog_id,
            scenario=scenario,
            status=first.status,
            started_at=messages[0].sent_at,
            ended_at=messages[-1].sent_at,
        )
        dialog.messages = [
            Message(position=position, **row.model_dump(exclude={"dialog_id", "scenario", "status"}))
            for position, row in enumerate(messages, start=1)
        ]
        db.add(dialog)

    db.commit()
    return ImportResult(dialogs=len(groups), messages=len(rows))
