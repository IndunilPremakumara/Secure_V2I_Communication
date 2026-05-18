import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path

from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS


BACKEND_DIR = Path(__file__).resolve().parent
BASE_DIR = BACKEND_DIR.parent
APP_DIR = BACKEND_DIR
KEYS_DIR = BASE_DIR / "keys"
UI_DIR = BASE_DIR / "UI"
PYTHON = sys.executable

app = Flask(__name__, static_folder=str(UI_DIR), static_url_path="")
CORS(app)


def run_command(args, timeout=15):
    completed = subprocess.run(
        args,
        cwd=APP_DIR,
        capture_output=True,
        text=True,
        timeout=timeout,
    )
    return {
        "returncode": completed.returncode,
        "stdout": completed.stdout,
        "stderr": completed.stderr,
    }


def split_logs(output):
    return [line.rstrip() for line in output.splitlines() if line.strip()]


def ensure_keys():
    required = [
        KEYS_DIR / "edge_server_private.pem",
        KEYS_DIR / "edge_server_public.pem",
        KEYS_DIR / "vehicle_private.pem",
        KEYS_DIR / "vehicle_public.pem",
    ]
    if all(path.exists() for path in required):
        return None
    return run_command([PYTHON, "keys_setup.py"], timeout=10)


def parse_telemetry(server_output):
    match = re.search(
        r"--- SECURE VEHICLE STATE RECEIVED.*?---\s*(\{.*?\})\s*-{5,}",
        server_output,
        flags=re.DOTALL,
    )
    if not match:
        return None
    try:
        return json.loads(match.group(1))
    except json.JSONDecodeError:
        return None


def build_folder_tree(path, ignore_names=None):
    ignore_names = ignore_names or {".git", "__pycache__", ".venv", "venv"}
    tree = {}
    for item in sorted(path.iterdir(), key=lambda entry: (entry.is_file(), entry.name.lower())):
        if item.name in ignore_names:
            continue
        if item.is_dir():
            tree[item.name] = build_folder_tree(item, ignore_names)
        else:
            tree[item.name] = "file"
    return tree


@app.get("/")
def index():
    return send_from_directory(UI_DIR, "index.html")


@app.get("/<path:filename>")
def static_files(filename):
    return send_from_directory(UI_DIR, filename)


@app.get("/api/health")
def health():
    return jsonify({"success": True, "status": "ok"})


@app.get("/api/folder-structure")
def folder_structure():
    return jsonify({"success": True, "structure": build_folder_tree(BASE_DIR)})


@app.post("/api/run-full-test")
def run_full_test():
    key_result = ensure_keys()
    if key_result and key_result["returncode"] != 0:
        return jsonify(
            {
                "success": False,
                "message": "Failed to generate RSA keys.",
                "server_logs": [],
                "vehicle_logs": split_logs(key_result["stdout"] + key_result["stderr"]),
            }
        ), 500

    replay_file = APP_DIR / "used_message_ids.json"
    if replay_file.exists():
        replay_file.unlink()

    server_process = subprocess.Popen(
        [PYTHON, "edge_server.py"],
        cwd=APP_DIR,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        bufsize=1,
        env={**os.environ, "PYTHONUNBUFFERED": "1"},
    )

    try:
        time.sleep(1.5)
        if server_process.poll() is not None:
            server_stdout, server_stderr = server_process.communicate(timeout=5)
            return jsonify(
                {
                    "success": False,
                    "message": "Edge server failed to start.",
                    "server_logs": split_logs(server_stdout + server_stderr),
                    "vehicle_logs": [],
                }
            ), 500

        vehicle_result = run_command([PYTHON, "vehicle.py"], timeout=15)
        time.sleep(1)

        server_process.terminate()
        try:
            server_stdout, server_stderr = server_process.communicate(timeout=5)
        except subprocess.TimeoutExpired:
            server_process.kill()
            server_stdout, server_stderr = server_process.communicate(timeout=5)

        server_output = server_stdout + server_stderr
        vehicle_output = vehicle_result["stdout"] + vehicle_result["stderr"]
        telemetry = parse_telemetry(server_output)
        success = vehicle_result["returncode"] == 0 and telemetry is not None

        return jsonify(
            {
                "success": success,
                "message": "Full system test completed." if success else "Full system test failed.",
                "server_logs": split_logs(server_output),
                "vehicle_logs": split_logs(vehicle_output),
                "telemetry": telemetry,
            }
        ), 200 if success else 500
    except subprocess.TimeoutExpired as exc:
        server_process.terminate()
        return jsonify({"success": False, "message": f"Command timed out: {exc}"}), 500
    except Exception as exc:
        server_process.terminate()
        return jsonify({"success": False, "message": str(exc)}), 500


@app.post("/api/run-vehicle")
def run_vehicle():
    result = run_command([PYTHON, "vehicle.py"], timeout=15)
    return jsonify(
        {
            "success": result["returncode"] == 0,
            "vehicle_logs": split_logs(result["stdout"] + result["stderr"]),
        }
    )


@app.post("/api/start-server")
def start_server():
    return jsonify(
        {
            "success": False,
            "message": "Use Run Full System Test in this demo. The API starts and stops the edge server automatically.",
        }
    ), 400


@app.post("/api/stop-server")
def stop_server():
    return jsonify({"success": True, "message": "No persistent edge server is running."})


@app.get("/api/server-logs")
def server_logs():
    return jsonify({"success": True, "server_logs": []})


@app.get("/api/telemetry")
def telemetry():
    return jsonify({"success": True, "telemetry": None})


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
