import math

# Copied from: sacct -j <job-id> --format=JobID,State,Elapsed,ReqMem,MaxRSS (invented numbers)
report = """\
JobID         State          Elapsed     ReqMem     MaxRSS
4401          COMPLETED      00:21:40    16G
4401.batch    COMPLETED      00:21:40               6291456K
4402          OUT_OF_MEMORY  00:03:12    4G
4402.batch    OUT_OF_MEMORY  00:03:12               4194304K
"""
for line in report.splitlines()[1:]:
    if ".batch" not in line:
        job, state, elapsed, asked = line.split()
        continue
    used = int(line.split()[-1].rstrip("K")) / 1024**2       # KB to GB
    hours, minutes, seconds = map(int, elapsed.split(":"))
    worked = hours * 60 + minutes + seconds / 60
    print(f"job {job}: {state}, used {used:.0f} GB of {asked}, {worked:.0f} minutes")
    if state == "COMPLETED":
        print(f"  next time: --mem={math.ceil(used * 1.3)}G --time={math.ceil(worked * 1.5)}")
    else:
        print("  the real need is unknown: it was stopped at the limit. Ask for twice as much")
