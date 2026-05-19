# Secure V2I Communication

Secure V2I Communication is a Python proof of concept for secure vehicle-to-infrastructure messaging. It demonstrates mutual authentication, authenticated ephemeral ECDH key agreement, AES-GCM encrypted telemetry, RSA-PSS signatures, replay protection, and a React web dashboard for testing and visualising the protocol.

## Project Structure

```text
Secure_V2I_Communication/
|-- backend/
|   |-- api_server.py          # Flask REST API (port 5000)
|   |-- edge_server.py         # Threaded TCP edge server
|   |-- vehicle.py             # Vehicle client simulator
|   |-- keys_setup.py          # RSA key generation
|   `-- used_message_ids.json  # Replay protection state
|-- frontend/                  # React + Vite dashboard (port 5173)
|   |-- src/
|   |   |-- components/        # React components
|   |   |-- App.jsx
|   |   `-- index.css
|   |-- package.json
|   `-- vite.config.js
|-- keys/
|   |-- edge_server_private.pem
|   |-- edge_server_public.pem
|   |-- vehicle_private.pem
|   `-- vehicle_public.pem
|-- tests/
|   `-- test_system.py
|-- requirements.txt
|-- start_dashboard.py
|-- start_dashboard.bat
`-- README.md
```

## Requirements

### Python (Backend)

- Python 3.10 or newer
- `cryptography`
- `Flask`
- `Flask-Cors`

Install Python dependencies from the project root:

```powershell
python -m pip install -r requirements.txt
```

### Node.js (Frontend)

- Node.js 18 or newer
- npm

Install frontend dependencies:

```powershell
cd frontend
npm install
```

## Run the Web Dashboard

> **The dashboard requires two servers running at the same time:**
> - Flask API backend on port **5000**
> - React/Vite frontend on port **5173**

### Step 1 — Generate RSA keys (first time only)

```powershell
python backend\keys_setup.py
```

### Step 2 — Start the Flask API backend

Open a terminal and run:

```powershell
python backend\api_server.py
```

The API will be available at `http://127.0.0.1:5000`.

### Step 3 — Start the React frontend

Open a **second terminal** and run:

```powershell
cd frontend
npm run dev
```

### Step 4 — Open the dashboard

```text
http://localhost:5173
```

Then go to **Testing & Logs** and click **Run Full System Test**.

---

The dashboard shows:

- **Project Details**: overview of cryptographic mechanisms used.
- **Protocol Diagram**: interactive step-by-step animation of all 4 security stages (TCP handshake → Mutual Auth → ECDH Key Agreement → AES-GCM Telemetry).
- **Folder Structure**: live project file tree.
- **Testing & Logs**: real backend execution, edge server logs, vehicle logs, and received telemetry.

## Run Manually (without the dashboard)

Start the edge server in one terminal:

```powershell
cd backend
python edge_server.py
```

Run the vehicle client in another terminal:

```powershell
cd backend
python vehicle.py
```

## Run Multiple Vehicles

Start the edge server once, then run several vehicle clients:

```powershell
cd backend
1..5 | ForEach-Object { Start-Process python -ArgumentList "vehicle.py" }
```

The edge server creates one worker thread per vehicle connection.

## Run Test Script

```powershell
python tests\test_system.py
```

## Security Features

- **Communication**: TCP socket communication between vehicle client and edge server.
- **Authentication**: mutual challenge-response using RSA-PSS signatures.
- **Key agreement**: signed ephemeral ECDH public keys with HKDF-derived AES session keys.
- **Confidentiality**: AES-256-GCM encryption for telemetry.
- **Integrity**: AES-GCM authentication plus RSA-PSS payload signature verification.
- **Non-repudiation**: vehicle signs telemetry payloads with its private key.
- **Replay protection**: timestamp freshness and unique `message_id` tracking.
- **Thread model**: threaded edge server with one thread per vehicle connection.

## Notes

- Runtime replay state is stored in `backend/used_message_ids.json`.
- RSA key files are stored in `keys/`.
- This is a localhost demonstration project, not production infrastructure.
- Production use would need stronger private-key protection, certificate management, access control, rate limiting, logging, and DoS protections.
