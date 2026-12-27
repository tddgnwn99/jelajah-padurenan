#!/usr/bin/env python3
"""Bounded geographic-only Overture acquisition. No account; no deployment."""
import json, pathlib, subprocess, os, signal, time, resource
BBOXES={"arjuna":[106.9546431,-6.3397578,106.9575351,-6.336864],"rawatengah":[106.9892794,-6.339725,106.9921714,-6.3368312],"kteknik":[106.9868238,-6.3267083,106.9897158,-6.3238145]}
OUT=pathlib.Path("roofprint-sample")
CAP=128*1024*1024
def rx():
    with open("/proc/net/dev") as f:
        return sum(int(line.split(":")[1].split()[0]) for line in f.readlines()[2:] if line.split(":")[0].strip()!="lo")
base=rx()
for name,bbox in BBOXES.items():
    path=OUT/f"{name}.geojsonseq";start=time.monotonic()
    def guard():resource.setrlimit(resource.RLIMIT_FSIZE,(4*1024*1024,4*1024*1024))
    p=subprocess.Popen(["overturemaps","download","--bbox="+",".join(map(str,bbox)),"-f","geojsonseq","--type=building","-o",str(path)],start_new_session=True,preexec_fn=guard)
    while p.poll() is None:
        if time.monotonic()-start>50 or rx()-base>CAP:
            os.killpg(p.pid,signal.SIGKILL);p.wait();raise RuntimeError("Bounded acquisition time or received-byte monitor exceeded")
        time.sleep(.10)
    if p.returncode or not path.exists() or path.stat().st_size>4*1024*1024 or rx()-base>CAP:raise RuntimeError("Acquisition failed or exceeded cap")
    print(name,"output bytes",path.stat().st_size,"total monitored received",rx()-base)
(OUT/"acquisition.json").write_text(json.dumps({"pockets":BBOXES,"release":"2026-12-16.0","max_output_bytes_each":4*1024*1024,"max_seconds_each":50,"network_rx_monitor_limit":CAP,"network_rx_observed":rx()-base,"network_monitor_caveat":"100ms sampled interface aggregate; may include unrelated runner traffic and does not guarantee zero overshoot"}))
