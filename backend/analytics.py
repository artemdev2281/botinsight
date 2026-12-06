from collections import Counter, defaultdict
from datetime import UTC
from statistics import mean

from sqlalchemy import and_, select
from sqlalchemy.orm import Session

from models import Dialog, Message, Scenario


def percent(part: int, total: int) -> float | None:
    return round(part * 100 / total, 1) if total else None


def get_analytics(db: Session, project_id: int) -> dict:
    scenario_names = dict(db.execute(select(Scenario.id, Scenario.name).where(
        Scenario.project_id == project_id
    )).all())
    rows = db.execute(
        select(Dialog, Message, Scenario.name)
        .outerjoin(Message, and_(Message.dialog_id == Dialog.id, Message.role == "user"))
        .outerjoin(Scenario, Scenario.id == Dialog.scenario_id)
        .where(Dialog.project_id == project_id)
        .order_by(Message.sent_at.desc().nulls_last(), Message.id.desc())
    )

    dialogs = {}
    by_intent = defaultdict(list)
    by_day = defaultdict(Counter)
    fallbacks = []
    for dialog, message, scenario_name in rows:
        dialogs[dialog.id] = dialog
        if dialog.scenario_id is not None:
            scenario_names[dialog.scenario_id] = scenario_name
        if message is None:
            continue
        by_intent[message.intent or ""].append(message)
        date = message.sent_at.astimezone(UTC).date().isoformat()
        by_day[date]["requests"] += 1
        if message.is_fallback:
            by_day[date]["fallbacks"] += 1
            fallbacks.append({
                "id": message.id,
                "dialogId": message.dialog_id,
                "message": message.text,
                "intent": message.intent,
                "confidence": message.confidence,
                "scenario": scenario_name,
            })

    requests = []
    for intent, group in by_intent.items():
        scores = [message.confidence for message in group if message.confidence is not None]
        requests.append({
            "id": intent,
            "intent": intent or None,
            "requests": len(group),
            "confidence": mean(scores) if scores else None,
            "fallbackRate": percent(sum(message.is_fallback for message in group), len(group)),
        })
    requests.sort(key=lambda item: (-item["requests"], item["id"]))

    statuses = Counter(dialog.status for dialog in dialogs.values())
    by_scenario = defaultdict(list)
    for dialog in sorted(dialogs.values(), key=lambda dialog: dialog.id):
        by_scenario[dialog.scenario_id].append(dialog)

    scenario_stats = []
    for scenario_id, name in sorted(scenario_names.items(), key=lambda item: item[1]):
        group = by_scenario[scenario_id]
        counts = Counter(dialog.status for dialog in group)
        scenario_stats.append({
            "id": scenario_id,
            "name": name,
            "dialogs": [{"id": dialog.id, "label": dialog.external_id or str(dialog.id), "status": dialog.status}
                        for dialog in group],
            "completionRate": percent(counts["completed"], len(group)),
            "abandonedRate": percent(counts["abandoned"], len(group)),
            "fallbackRate": percent(counts["fallback"], len(group)),
            "operatorRate": percent(counts["operator"], len(group)),
        })

    fallback_rate = percent(len(fallbacks), sum(len(group) for group in by_intent.values()))
    return {
        "metrics": [
            {"key": "dialogs", "label": "Диалоги", "value": len(dialogs)},
            {"key": "fallback", "label": "Fallback rate", "value": fallback_rate, "suffix": "%"},
            {"key": "completion", "label": "Completion rate",
             "value": percent(statuses["completed"], len(dialogs)), "suffix": "%"},
            {"key": "operator", "label": "Operator rate",
             "value": percent(statuses["operator"], len(dialogs)), "suffix": "%"},
        ] if dialogs else [],
        "requests": requests,
        "fallbackMessages": fallbacks,
        "fallbackRate": fallback_rate,
        "scenarios": scenario_stats,
        "daily": [{"date": date, "requests": counts["requests"], "fallbacks": counts["fallbacks"]}
                  for date, counts in sorted(by_day.items(), reverse=True)],
    }
