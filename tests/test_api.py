"""End-to-end HTTP verification for SIPINJAM REST API (stdlib only)."""

import json
import os
import sys
import threading
import urllib.error
import urllib.request

os.environ["SIPINJAM_QUIET"] = "1"
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "backend"))

import server  # noqa: E402


def http_json(base, method, path, payload=None):
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    req = urllib.request.Request(
        f"{base}{path}",
        data=data,
        method=method,
        headers={"Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(req) as resp:
            return resp.status, json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as err:
        return err.code, json.loads(err.read().decode("utf-8"))


def run_checks():
    server.reset_state()
    httpd = server.create_server("127.0.0.1", 0)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    base = f"http://127.0.0.1:{port}"

    try:
        code, res = http_json(base, "GET", "/health")
        assert code == 200 and res["status"] == "ok"

        code, res = http_json(
            base, "POST", "/auth/login",
            {"email": "budi@telkomuniversity.ac.id", "password": "password123"},
        )
        assert code == 200 and res["data"]["id"] == "U01"

        code, res = http_json(
            base, "POST", "/rooms",
            {"nama_ruangan": "Lab Cloud B", "kapasitas": 35, "lokasi": "TULT Lt. 8", "status": "tersedia"},
        )
        assert code == 201 and res["data"]["id"] == "R05"

        code, res = http_json(base, "GET", "/rooms/R01/availability?tanggal=2026-11-18")
        assert code == 200 and res["data"]["slots"][0]["tersedia"] is False

        # Conflict check against existing B01 (08:00-10:00 on R01)
        code, res = http_json(
            base, "POST", "/bookings",
            {
                "user_id": "U01",
                "room_id": "R01",
                "tanggal": "2026-11-18",
                "jam_mulai": "09:00",
                "jam_selesai": "11:00",
                "keperluan": "Tes Bentrok",
            },
        )
        assert code == 409, f"Expected 409 conflict, got {code}: {res}"

        # Non-conflicting booking + admin approval syncs room status
        code, res = http_json(
            base, "POST", "/bookings",
            {
                "user_id": "U01",
                "room_id": "R05",
                "tanggal": "2026-11-19",
                "jam_mulai": "10:00",
                "jam_selesai": "12:00",
                "keperluan": "Rapat Proyek",
            },
        )
        assert code == 201
        bid = res["data"]["id"]

        code, res = http_json(base, "PUT", f"/bookings/{bid}", {"status": "disetujui"})
        assert code == 200 and res["data"]["status"] == "disetujui"

        code, res = http_json(base, "GET", "/rooms/R05")
        assert code == 200 and res["data"]["status"] == "dipakai"

        code, _ = http_json(base, "DELETE", f"/bookings/{bid}")
        assert code == 200
        code, res = http_json(base, "GET", "/rooms/R05")
        assert code == 200 and res["data"]["status"] == "tersedia"

        code, _ = http_json(base, "DELETE", "/rooms/R05")
        assert code == 200
        print("ALL SIPINJAM API CHECKS PASSED")
    finally:
        httpd.shutdown()
        httpd.server_close()


if __name__ == "__main__":
    run_checks()
