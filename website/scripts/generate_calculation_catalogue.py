"""Generate the public Docusaurus catalogue from the live Calculate contracts."""

from collections import defaultdict
import json
from pathlib import Path

from backend.calculations import registry
from frontend.calculations.catalog import CALCULATIONS
from frontend.calculations.reconciliation import reconcile_catalog


OUTPUT = Path(__file__).resolve().parents[1] / "src/components/calculation-catalogue.json"


def render_catalogue() -> str:
    report = reconcile_catalog(CALCULATIONS, registry)
    groups = defaultdict(list)
    for descriptor in report.descriptors:
        entry = descriptor.info
        backend = registry.get(entry.id) if registry.exists(entry.id) else None
        groups[entry.category].append({
            "id": entry.id,
            "name": entry.name,
            "backend_category": backend.category if backend else None,
            "status": entry.status.upper().replace("_", " "),
            "public": True,
            "backend_supported": descriptor.backend_supported,
        })

    # Keep each entry on one line so catalogue updates are easy to review.
    lines = [
        "{",
        '  "generated_by": "python -m website.scripts.generate_calculation_catalogue",',
        '  "public_groups": {',
    ]
    for index, (group, entries) in enumerate(groups.items(), start=1):
        lines.append(f"    {json.dumps(group, ensure_ascii=False)}: [")
        lines.append(",\n".join(
            "      " + json.dumps(entry, ensure_ascii=False) for entry in entries
        ))
        lines.append("    ]" + ("," if index < len(groups) else ""))
    lines.extend(["  }", "}", ""])
    return "\n".join(lines)


if __name__ == "__main__":
    OUTPUT.write_bytes(render_catalogue().encode("utf-8"))
