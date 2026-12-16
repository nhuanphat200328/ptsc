import json
from pathlib import Path

from graphify.extract import collect_files, extract

workspace = Path(__file__).resolve().parents[1]
output = workspace / "docs" / "graphs"
output.mkdir(parents=True, exist_ok=True)
for name, folder in {"pullcode": "pullcode", "industry": "template/industry"}.items():
    source = workspace.parent / folder
    files = collect_files(source)
    result = extract(files, root=source, cache_root=output / name, parallel=False)
    (output / f"{name}.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    print(name, len(files), len(result["nodes"]), len(result["edges"]))

for name, folders in {"rebuild": ["src", "scripts"]}.items():
    files = [file for folder in folders for file in collect_files(workspace / folder)]
    result = extract(files, root=workspace, cache_root=output / name, parallel=False)
    (output / f"{name}.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    print(name, len(files), len(result["nodes"]), len(result["edges"]))
