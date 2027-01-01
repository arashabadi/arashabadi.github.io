#!/usr/bin/env bash
#SBATCH --job-name=comet-notebook
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=4
#SBATCH --mem=16G
#SBATCH --time=02:00:00
#SBATCH --output=%x-%j.log

set -euo pipefail
if [[ $# -ne 3 ]]; then
    echo "Usage: sbatch run-notebook.sbatch /path/to/notebook.ipynb /path/to/settings.json /path/to/python" >&2
    exit 2
fi
export OMP_NUM_THREADS="${SLURM_CPUS_PER_TASK:-1}"
export OPENBLAS_NUM_THREADS="$OMP_NUM_THREADS"
export MPLBACKEND=module://matplotlib_inline.backend_inline

exec "$3" -u - "$1" "$2" <<'PY'
from datetime import datetime, timezone
from pathlib import Path
import fcntl
import hashlib
import json
import os
import shutil
import subprocess
import sys
import threading
import time

import nbformat
from nbclient import NotebookClient
import psutil

source, configuration = (Path(p).expanduser().resolve(strict=True) for p in sys.argv[1:3])
config = json.loads(configuration.read_text())
for key in ("image", "output_dir", "tissue_geojson", "anatomy_geojson"):
    if config.get(key):
        config[key] = str((configuration.parent / config[key]).resolve())
run = Path(config["output_dir"])
run.mkdir(parents=True, exist_ok=True)
lock = (run / ".notebook-batch.lock").open("a")
try:
    fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
except BlockingIOError:
    raise SystemExit("Another batch notebook is using this output directory.")

job = os.environ.get("SLURM_JOB_ID", "local")
attempt = run / f"{source.stem}-{job}-{time.time_ns()}"
attempt.mkdir()
shutil.copyfile(source, attempt / "input.ipynb")
snapshot = attempt / "settings.json"
snapshot.write_text(json.dumps(config, indent=2) + "\n")
os.environ["COMET_SETTINGS"] = str(snapshot)
os.environ["JUPYTER_PATH"] = str(attempt / "kernel/share/jupyter") + os.pathsep + os.environ.get("JUPYTER_PATH", "")
subprocess.run([sys.executable, "-m", "ipykernel", "install", "--prefix", str(attempt / "kernel"),
                "--name", "comet-workshop"], check=True)
nb = nbformat.read(attempt / "input.ipynb", as_version=4)
current_cell = None

def log(message):
    print(datetime.now(timezone.utc).isoformat(timespec="seconds"), message, flush=True)

def save(status, error=None):
    progress = {
        "utc": datetime.now(timezone.utc).isoformat(), "status": status, "job": job,
        "notebook": source.name, "cell_index": current_cell, "error": error,
        "notebook_sha256": hashlib.sha256((attempt / "input.ipynb").read_bytes()).hexdigest(),
        "settings_sha256": hashlib.sha256(snapshot.read_bytes()).hexdigest(),
    }
    temporary = attempt / "progress.tmp"
    temporary.write_text(json.dumps(progress, indent=2) + "\n")
    temporary.replace(attempt / "progress.json")
    temporary = attempt / "executed.tmp"
    nbformat.write(nb, temporary)
    temporary.replace(attempt / "executed.ipynb")

def cell_start(cell, cell_index):
    global current_cell
    if cell.cell_type == "code":
        current_cell = cell_index
        log(f"cell {cell_index} start")
        save("RUNNING")

def cell_done(cell, cell_index, execute_reply):
    log(f"cell {cell_index} finished ({execute_reply['content']['status']})")
    save("RUNNING")

class LiveClient(NotebookClient):
    def process_message(self, msg, cell, cell_index):
        if msg["msg_type"] == "stream":
            output = sys.stderr if msg["content"]["name"] == "stderr" else sys.stdout
            print(msg["content"]["text"], file=output, end="", flush=True)
        return super().process_message(msg, cell, cell_index)

stop = threading.Event()

def heartbeat():
    process = psutil.Process()
    while not stop.wait(30):
        rss = 0
        cpu_s = 0.0
        for p in [process, *process.children(recursive=True)]:
            try:
                rss += p.memory_info().rss
                cpu_s += sum(p.cpu_times()[:2])
            except (psutil.NoSuchProcess, psutil.AccessDenied):
                continue
        log(f"heartbeat cell={current_cell} process-tree RSS={rss / 2**20:.0f} MiB CPU={cpu_s:.1f}s")

thread = threading.Thread(target=heartbeat, daemon=True)
thread.start()
log(f"running {source.name}; artifacts {attempt}")
save("RUNNING")
try:
    LiveClient(nb, kernel_name="comet-workshop", timeout=3600,
               on_cell_start=cell_start, on_cell_executed=cell_done).execute(cwd=str(source.parent))
except BaseException as error:
    save("FAILED", type(error).__name__)
    raise
else:
    save("COMPLETED")
    log("completed")
finally:
    stop.set()
PY
