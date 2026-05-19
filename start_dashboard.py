#!/usr/bin/env python3
"""
Launcher script for the Secure V2I Communication Dashboard.
Starts:
  1. Flask API backend  → http://127.0.0.1:5000
  2. React/Vite frontend → http://localhost:5173
"""
import subprocess
import webbrowser
import time
import sys
import shutil
from pathlib import Path

BASE_DIR = Path(__file__).parent.absolute()
API_PATH  = BASE_DIR / "backend" / "api_server.py"
FRONT_DIR = BASE_DIR / "frontend"
DASHBOARD_URL = "http://localhost:5173"


def check_requirements():
    if not API_PATH.exists():
        print("ERROR: backend/api_server.py not found!")
        sys.exit(1)
    if not (FRONT_DIR / "package.json").exists():
        print("ERROR: frontend/package.json not found! Run 'npm install' inside frontend/")
        sys.exit(1)
    if not (FRONT_DIR / "node_modules").exists():
        print("frontend/node_modules not found — running 'npm install' first...")
        result = subprocess.run(["npm", "install"], cwd=FRONT_DIR, shell=True)
        if result.returncode != 0:
            print("ERROR: npm install failed. Make sure Node.js is installed.")
            sys.exit(1)


def main():
    print("=" * 60)
    print("  Secure V2I Communication Dashboard Launcher")
    print("=" * 60)
    print()

    check_requirements()

    # ── 1. Start Flask API backend ──────────────────────────────
    print("[1/2] Starting Flask API backend (port 5000)...")
    flask_proc = subprocess.Popen(
        [sys.executable, "api_server.py"],
        cwd=API_PATH.parent,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )

    time.sleep(2)
    if flask_proc.poll() is not None:
        stdout, stderr = flask_proc.communicate()
        print("ERROR: Flask API failed to start!")
        print(stderr or stdout)
        sys.exit(1)
    print("  ✓ Flask API running at http://127.0.0.1:5000")
    print()

    # ── 2. Start Vite dev server ────────────────────────────────
    print("[2/2] Starting React/Vite frontend (port 5173)...")
    npm_cmd = "npm.cmd" if sys.platform == "win32" else "npm"
    vite_proc = subprocess.Popen(
        [npm_cmd, "run", "dev"],
        cwd=FRONT_DIR,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )

    time.sleep(3)
    if vite_proc.poll() is not None:
        stdout, stderr = vite_proc.communicate()
        print("ERROR: Vite frontend failed to start!")
        print(stderr or stdout)
        flask_proc.terminate()
        sys.exit(1)
    print("  ✓ React dashboard running at http://localhost:5173")
    print()

    # ── 3. Open browser ─────────────────────────────────────────
    print("Opening dashboard in browser...")
    webbrowser.open(DASHBOARD_URL)

    print()
    print("=" * 60)
    print("  Dashboard is now running!")
    print("  Flask API  →  http://127.0.0.1:5000")
    print("  Dashboard  →  http://localhost:5173   ← open this")
    print("  Press Ctrl+C to stop both servers.")
    print("=" * 60)
    print()

    try:
        flask_proc.wait()
    except KeyboardInterrupt:
        print("\n\nShutting down...")
        flask_proc.terminate()
        vite_proc.terminate()
        try:
            flask_proc.wait(timeout=5)
            vite_proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            flask_proc.kill()
            vite_proc.kill()
        print("Both servers stopped. Goodbye!")


if __name__ == "__main__":
    main()
