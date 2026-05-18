# Secure V2I Communication

Secure V2I Communication is a Python proof of concept for secure vehicle-to-infrastructure messaging. It demonstrates mutual authentication, authenticated ephemeral ECDH key agreement, AES-GCM encrypted telemetry, RSA-PSS signatures, replay protection, and a small web dashboard for testing the protocol.

## Project Structure

```text
Secure_V2I_Communication/
|-- backend/
|   |-- api_server.py          # Flask API and static UI server
|   |-- edge_server.py         # Threaded TCP edge server
|   |-- vehicle.py             # Vehicle client simulator
|   |-- keys_setup.py          # RSA key generation
|   `-- used_message_ids.json  # Replay protection state
|-- keys/
|   |-- edge_server_private.pem
|   |-- edge_server_public.pem
|   |-- vehicle_private.pem
|   `-- vehicle_public.pem
|-- tests/
|   `-- test_system.py
|-- UI/
|   |-- index.html
|   |-- script.js
|   |-- styles.css
|   `-- README.md
|-- requirements.txt
|-- start_dashboard.py
|-- start_dashboard.bat
`-- README.md
```

## Requirements

- Python 3.10 or newer
- `cryptography`
- `Flask`
- `Flask-Cors`

Install dependencies from the project root:

```powershell
cd C:\Users\Hp\Desktop\Secure_V2I_Communication
python -m pip install -r requirements.txt
```

## Run the Web Dashboard

Generate keys if needed:

```powershell
python backend\keys_setup.py
```

Start the Flask backend and frontend server:

```powershell
python backend\api_server.py
```

Open:

```text
http://127.0.0.1:5000
```

Then go to **Testing & Logs** and click **Run Full System Test**.

The dashboard shows:

- **Protocol Diagram**: explanation-only animation of the intended protocol flow.
- **Testing & Logs**: real backend execution, edge server logs, vehicle logs, real protocol status, and telemetry.

You can also start the dashboard with:

```powershell
python start_dashboard.py
```

## Run Manually

Start the edge server in one terminal:

```powershell
cd C:\Users\Hp\Desktop\Secure_V2I_Communication\backend
python edge_server.py
```

Run the vehicle client in another terminal:

```powershell
cd C:\Users\Hp\Desktop\Secure_V2I_Communication\backend
python vehicle.py
```

## Run Multiple Vehicles

Start the edge server once, then run several vehicle clients:

```powershell
cd C:\Users\Hp\Desktop\Secure_V2I_Communication\backend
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
