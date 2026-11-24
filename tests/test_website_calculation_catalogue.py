"""Verify the checked-in website catalogue against live Calculate metadata."""

from collections import Counter
import json

from website.scripts.generate_calculation_catalogue import OUTPUT, render_catalogue


def test_website_calculation_catalogue_matches_authoritative_sources():
    snapshot = OUTPUT.read_text(encoding="utf-8")
    assert snapshot == render_catalogue(), (
        "Regenerate with python -m website.scripts.generate_calculation_catalogue"
    )

    groups = json.loads(snapshot)["public_groups"]
    entries = [entry for group in groups.values() for entry in group]
    by_id = {entry["id"]: entry for entry in entries}
    assert len(groups) == 10
    assert len(entries) == len(by_id) == len({entry["name"] for entry in entries}) == 148
    assert all(entry["public"] for entry in entries)
    assert Counter(entry["status"] for entry in entries) == {
        "READY": 29, "PARTIAL": 17, "PLANNED": 101, "EXTERNAL BACKEND REQUIRED": 1,
    }
    assert by_id["scf"]["backend_category"] == "Electronic Properties"
    assert by_id["scf"] in groups["Structural & Ground State"]
    assert by_id["mulliken_population"]["name"] == "L\u00f6wdin Population Analysis"
