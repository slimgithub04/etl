from app.schemas.ingestion import ValidationAnomaly


def _to_float(value) -> float | None:
    if value in (None, ""):
        return None
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def validate_grades(records: list[dict]) -> list[ValidationAnomaly]:
    anomalies: list[ValidationAnomaly] = []
    seen_ids: set[str] = set()
    valid_grades: list[float] = []

    for idx, record in enumerate(records):
        student_id = str(record.get("student_id") or "").strip()
        if not student_id:
            anomalies.append(
                ValidationAnomaly(
                    row_index=idx,
                    field="student_id",
                    value=record.get("student_id"),
                    expected=f"non-empty student_id at row {idx + 1}",
                    severity="error",
                )
            )
        elif student_id in seen_ids:
            anomalies.append(
                ValidationAnomaly(
                    row_index=idx,
                    field="student_id",
                    value=student_id,
                    expected="unique student_id",
                    severity="error",
                )
            )
        else:
            seen_ids.add(student_id)

        if not str(record.get("subject") or "").strip():
            anomalies.append(
                ValidationAnomaly(
                    row_index=idx,
                    field="subject",
                    value=record.get("subject"),
                    expected=f"non-empty subject at row {idx + 1}",
                    severity="error",
                )
            )

        grade = _to_float(record.get("grade"))
        if grade is None:
            anomalies.append(
                ValidationAnomaly(
                    row_index=idx,
                    field="grade",
                    value=record.get("grade"),
                    expected="numeric value between 0 and 20",
                    severity="error",
                )
            )
            continue
        if grade < 0 or grade > 20:
            anomalies.append(
                ValidationAnomaly(
                    row_index=idx,
                    field="grade",
                    value=grade,
                    expected="0-20",
                    severity="error",
                )
            )
        else:
            valid_grades.append(grade)

    if valid_grades:
        mean_grade = sum(valid_grades) / len(valid_grades)
        variance = sum((x - mean_grade) ** 2 for x in valid_grades) / len(valid_grades)
        std_dev = variance ** 0.5
        high_ratio = sum(1 for g in valid_grades if g >= 18) / len(valid_grades)
        low_ratio = sum(1 for g in valid_grades if g <= 2) / len(valid_grades)

        if std_dev < 1.0 and len(valid_grades) >= 10:
            anomalies.append(
                ValidationAnomaly(
                    row_index=None,
                    field="grade_distribution",
                    value={"mean": round(mean_grade, 2), "std": round(std_dev, 2)},
                    expected="normal variation across grades",
                    severity="warning",
                )
            )
        if high_ratio > 0.6:
            anomalies.append(
                ValidationAnomaly(
                    row_index=None,
                    field="grade_distribution",
                    value={"high_grade_ratio": round(high_ratio, 2)},
                    expected="high grades ratio <= 0.60",
                    severity="warning",
                )
            )
        if low_ratio > 0.4:
            anomalies.append(
                ValidationAnomaly(
                    row_index=None,
                    field="grade_distribution",
                    value={"very_low_grade_ratio": round(low_ratio, 2)},
                    expected="very low grades ratio <= 0.40",
                    severity="warning",
                )
            )

    return anomalies


def validate_budget(records: list[dict]) -> list[ValidationAnomaly]:
    anomalies: list[ValidationAnomaly] = []

    for idx, record in enumerate(records):
        institution = str(record.get("institution") or "").strip()
        if not institution:
            anomalies.append(
                ValidationAnomaly(
                    row_index=idx,
                    field="institution",
                    value=record.get("institution"),
                    expected=f"non-empty institution at row {idx + 1}",
                    severity="error",
                )
            )

        allocated = _to_float(record.get("allocated"))
        spent = _to_float(record.get("spent"))
        if allocated is None or allocated < 0:
            anomalies.append(
                ValidationAnomaly(
                    row_index=idx,
                    field="allocated",
                    value=record.get("allocated"),
                    expected="allocated >= 0",
                    severity="error",
                )
            )
        if spent is None or spent < 0:
            anomalies.append(
                ValidationAnomaly(
                    row_index=idx,
                    field="spent",
                    value=record.get("spent"),
                    expected="spent >= 0",
                    severity="error",
                )
            )

        if allocated is not None and spent is not None and spent > allocated:
            anomalies.append(
                ValidationAnomaly(
                    row_index=idx,
                    field="spent",
                    value=spent,
                    expected="spent <= allocated",
                    severity="error",
                )
            )

    return anomalies


def validate_generic(records: list[dict]) -> list[ValidationAnomaly]:
    anomalies: list[ValidationAnomaly] = []
    for idx, record in enumerate(records):
        if not isinstance(record, dict) or not record:
            anomalies.append(
                ValidationAnomaly(
                    row_index=idx,
                    field="row",
                    value=record,
                    expected=f"non-empty object at row {idx + 1}",
                    severity="error",
                )
            )
    return anomalies


def validate_by_document_type(
    document_type: str, records: list[dict]
) -> list[ValidationAnomaly]:
    normalized = document_type.strip().lower()
    if normalized == "grades":
        return validate_grades(records)
    if normalized == "budget":
        return validate_budget(records)
    return validate_generic(records)
