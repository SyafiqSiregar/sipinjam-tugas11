"""SIPINJAM REST API server using Python stdlib only (no database, in-memory dicts)."""

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse
import json
import os
import threading

HOST = os.environ.get("SIPINJAM_HOST", "127.0.0.1")
PORT = int(os.environ.get("SIPINJAM_PORT", "8000"))

TIME_SLOTS = [
    ("08:00", "10:00"),
    ("10:00", "12:00"),
    ("13:00", "15:00"),
    ("15:00", "17:00"),
]

VALID_ROLES = {"mahasiswa", "dosen", "admin"}
VALID_ROOM_STATUS = {"tersedia", "dipakai", "perawatan"}
VALID_BOOKING_STATUS = {"pending", "disetujui", "ditolak"}

# ponytail: global lock for in-memory dicts; replace with per-room locks or DB if concurrency grows
STATE_LOCK = threading.Lock()


def initial_state():
    return {
        "users": {
            "U01": {
                "id": "U01",
                "nama": "Budi Santoso",
                "nim_nip": "103012400001",
                "email": "budi@telkomuniversity.ac.id",
                "role": "mahasiswa",
                "password": "password123",
            },
            "U02": {
                "id": "U02",
                "nama": "Dr. Sari Wijaya",
                "nim_nip": "19850412002",
                "email": "sari@telkomuniversity.ac.id",
                "role": "dosen",
                "password": "password123",
            },
            "A01": {
                "id": "A01",
                "nama": "Admin Sarpras",
                "nim_nip": "ADM-001",
                "email": "admin@telkomuniversity.ac.id",
                "role": "admin",
                "password": "admin123",
            },
        },
        "rooms": {
            "R01": {
                "id": "R01",
                "nama_ruangan": "Lab Komputasi Awan",
                "kapasitas": 40,
                "lokasi": "Gedung TULT Lt. 6",
                "status": "tersedia",
            },
            "R02": {
                "id": "R02",
                "nama_ruangan": "Ruang Seminar A",
                "kapasitas": 80,
                "lokasi": "Gedung Tokong Nanas Lt. 2",
                "status": "dipakai",
            },
            "R03": {
                "id": "R03",
                "nama_ruangan": "Ruang Diskusi 3",
                "kapasitas": 12,
                "lokasi": "Gedung Cacuk Sudarijanto Lt. 1",
                "status": "tersedia",
            },
            "R04": {
                "id": "R04",
                "nama_ruangan": "Aula Gedung Tel-U",
                "kapasitas": 200,
                "lokasi": "Gedung Manterawu Lt. 1",
                "status": "tersedia",
            },
        },
        "bookings": {
            "B01": {
                "id": "B01",
                "user_id": "U01",
                "room_id": "R01",
                "tanggal": "2026-11-18",
                "jam_mulai": "08:00",
                "jam_selesai": "10:00",
                "keperluan": "Praktikum Komputasi Awan",
                "status": "disetujui",
            },
            "B02": {
                "id": "B02",
                "user_id": "U02",
                "room_id": "R02",
                "tanggal": "2026-11-18",
                "jam_mulai": "15:00",
                "jam_selesai": "17:00",
                "keperluan": "Seminar Proposal Tugas Akhir",
                "status": "pending",
            },
        },
    }


STATE = initial_state()


def reset_state():
    with STATE_LOCK:
        fresh = initial_state()
        STATE["users"] = fresh["users"]
        STATE["rooms"] = fresh["rooms"]
        STATE["bookings"] = fresh["bookings"]


def next_id(prefix, store):
    nums = [int(k[len(prefix):]) for k in store if k.startswith(prefix) and k[len(prefix):].isdigit()]
    return f"{prefix}{(max(nums, default=0) + 1):02d}"


def public_user(user):
    return {k: v for k, v in user.items() if k != "password"}


def times_overlap(start_a, end_a, start_b, end_b):
    return start_a < end_b and start_b < end_a


def has_conflict(room_id, tanggal, jam_mulai, jam_selesai, exclude_booking_id=None):
    for bid, b in STATE["bookings"].items():
        if bid == exclude_booking_id or b["status"] == "ditolak":
            continue
        if b["room_id"] == room_id and b["tanggal"] == tanggal:
            if times_overlap(jam_mulai, jam_selesai, b["jam_mulai"], b["jam_selesai"]):
                return b
    return None


def enrich_booking(b):
    user = STATE["users"].get(b["user_id"], {})
    room = STATE["rooms"].get(b["room_id"], {})
    return {
        **b,
        "nama_peminjam": user.get("nama", "Tidak diketahui"),
        "nama_ruangan": room.get("nama_ruangan", "Tidak diketahui"),
    }


def sync_room_status(room_id):
    room = STATE["rooms"].get(room_id)
    if not room or room["status"] == "perawatan":
        return
    active = any(
        b["room_id"] == room_id and b["status"] == "disetujui"
        for b in STATE["bookings"].values()
    )
    room["status"] = "dipakai" if active else "tersedia"


class SipinjamHandler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        if os.environ.get("SIPINJAM_QUIET") != "1":
            super().log_message(fmt, *args)

    def send_json(self, status, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(body)

    def read_json(self):
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0:
            return {}
        raw = self.rfile.read(length)
        return json.loads(raw.decode("utf-8"))

    def do_OPTIONS(self):
        self.send_json(204, {})

    def do_GET(self):
        parsed = urlparse(self.path)
        parts = [p for p in parsed.path.strip("/").split("/") if p]
        qs = parse_qs(parsed.query)

        with STATE_LOCK:
            if parts == ["health"]:
                return self.send_json(200, {"status": "ok", "service": "sipinjam-api"})

            if parts == ["users"]:
                return self.send_json(200, {"data": [public_user(u) for u in STATE["users"].values()]})

            if len(parts) == 2 and parts[0] == "users":
                user = STATE["users"].get(parts[1])
                if not user:
                    return self.send_json(404, {"error": "Pengguna tidak ditemukan"})
                return self.send_json(200, {"data": public_user(user)})

            if parts == ["rooms"]:
                q = qs.get("q", [""])[0].strip().lower()
                status_filter = qs.get("status", [""])[0].strip().lower()
                rooms = list(STATE["rooms"].values())
                if q:
                    rooms = [
                        r for r in rooms
                        if q in r["nama_ruangan"].lower()
                        or q in r["lokasi"].lower()
                        or q in r["id"].lower()
                    ]
                if status_filter:
                    rooms = [r for r in rooms if r["status"].lower() == status_filter]
                return self.send_json(200, {"data": rooms})

            if len(parts) == 2 and parts[0] == "rooms":
                room = STATE["rooms"].get(parts[1])
                if not room:
                    return self.send_json(404, {"error": "Ruangan tidak ditemukan"})
                return self.send_json(200, {"data": room})

            if len(parts) == 3 and parts[0] == "rooms" and parts[2] == "availability":
                room_id = parts[1]
                if room_id not in STATE["rooms"]:
                    return self.send_json(404, {"error": "Ruangan tidak ditemukan"})
                tanggal = qs.get("tanggal", [""])[0].strip()
                if not tanggal:
                    return self.send_json(400, {"error": "Parameter tanggal wajib diisi (YYYY-MM-DD)"})
                slots = []
                for start, end in TIME_SLOTS:
                    conflict = has_conflict(room_id, tanggal, start, end)
                    slots.append({
                        "jam_mulai": start,
                        "jam_selesai": end,
                        "tersedia": conflict is None,
                        "booking_id": conflict["id"] if conflict else None,
                        "status_booking": conflict["status"] if conflict else None,
                    })
                return self.send_json(200, {"data": {"room_id": room_id, "tanggal": tanggal, "slots": slots}})

            if parts == ["bookings"]:
                user_id = qs.get("user_id", [""])[0].strip()
                bookings = [enrich_booking(b) for b in STATE["bookings"].values()]
                if user_id:
                    bookings = [b for b in bookings if b["user_id"] == user_id]
                return self.send_json(200, {"data": bookings})

            if len(parts) == 2 and parts[0] == "bookings":
                booking = STATE["bookings"].get(parts[1])
                if not booking:
                    return self.send_json(404, {"error": "Peminjaman tidak ditemukan"})
                return self.send_json(200, {"data": enrich_booking(booking)})

        self.send_json(404, {"error": "Endpoint tidak ditemukan"})

    def do_POST(self):
        parsed = urlparse(self.path)
        parts = [p for p in parsed.path.strip("/").split("/") if p]
        try:
            body = self.read_json()
        except json.JSONDecodeError:
            return self.send_json(400, {"error": "Payload JSON tidak valid"})

        with STATE_LOCK:
            if parts == ["auth", "login"]:
                email = str(body.get("email", "")).strip().lower()
                password = str(body.get("password", ""))
                for user in STATE["users"].values():
                    if user["email"].lower() == email and user["password"] == password:
                        return self.send_json(200, {"data": public_user(user)})
                return self.send_json(401, {"error": "Email atau kata sandi salah"})

            if parts == ["auth", "register"] or parts == ["users"]:
                nama = str(body.get("nama", "")).strip()
                email = str(body.get("email", "")).strip().lower()
                role = str(body.get("role", "mahasiswa")).strip().lower()
                nim_nip = str(body.get("nim_nip", "")).strip()
                password = str(body.get("password", "password123"))
                if not nama or not email or "@" not in email:
                    return self.send_json(400, {"error": "Nama dan email valid wajib diisi"})
                if role not in VALID_ROLES:
                    return self.send_json(400, {"error": "Role harus mahasiswa, dosen, atau admin"})
                if any(u["email"].lower() == email for u in STATE["users"].values()):
                    return self.send_json(409, {"error": "Email sudah terdaftar"})
                prefix = "A" if role == "admin" else "U"
                uid = next_id(prefix, STATE["users"])
                user = {
                    "id": uid,
                    "nama": nama,
                    "nim_nip": nim_nip or uid,
                    "email": email,
                    "role": role,
                    "password": password,
                }
                STATE["users"][uid] = user
                return self.send_json(201, {"data": public_user(user)})

            if parts == ["rooms"]:
                nama = str(body.get("nama_ruangan", "")).strip()
                lokasi = str(body.get("lokasi", "")).strip()
                status = str(body.get("status", "tersedia")).strip().lower()
                try:
                    kapasitas = int(body.get("kapasitas", 0))
                except (TypeError, ValueError):
                    return self.send_json(400, {"error": "Kapasitas harus berupa angka"})
                if not nama or not lokasi or kapasitas <= 0:
                    return self.send_json(400, {"error": "Nama ruangan, lokasi, dan kapasitas > 0 wajib diisi"})
                if status not in VALID_ROOM_STATUS:
                    return self.send_json(400, {"error": "Status ruangan tidak valid"})
                rid = next_id("R", STATE["rooms"])
                room = {
                    "id": rid,
                    "nama_ruangan": nama,
                    "kapasitas": kapasitas,
                    "lokasi": lokasi,
                    "status": status,
                }
                STATE["rooms"][rid] = room
                return self.send_json(201, {"data": room})

            if parts == ["bookings"]:
                user_id = str(body.get("user_id", "")).strip()
                room_id = str(body.get("room_id", "")).strip()
                tanggal = str(body.get("tanggal", "")).strip()
                jam_mulai = str(body.get("jam_mulai", "")).strip()
                jam_selesai = str(body.get("jam_selesai", "")).strip()
                keperluan = str(body.get("keperluan", "")).strip()
                if user_id not in STATE["users"]:
                    return self.send_json(400, {"error": "Pengguna tidak ditemukan"})
                if room_id not in STATE["rooms"]:
                    return self.send_json(400, {"error": "Ruangan tidak ditemukan"})
                if not tanggal or not jam_mulai or not jam_selesai or jam_mulai >= jam_selesai:
                    return self.send_json(400, {"error": "Tanggal dan rentang jam peminjaman tidak valid"})
                if not keperluan:
                    return self.send_json(400, {"error": "Keperluan peminjaman wajib diisi"})
                conflict = has_conflict(room_id, tanggal, jam_mulai, jam_selesai)
                if conflict:
                    return self.send_json(
                        409,
                        {
                            "error": (
                                f"Jadwal bentrok dengan peminjaman {conflict['id']} "
                                f"({conflict['jam_mulai']}-{conflict['jam_selesai']})"
                            )
                        },
                    )
                bid = next_id("B", STATE["bookings"])
                booking = {
                    "id": bid,
                    "user_id": user_id,
                    "room_id": room_id,
                    "tanggal": tanggal,
                    "jam_mulai": jam_mulai,
                    "jam_selesai": jam_selesai,
                    "keperluan": keperluan,
                    "status": "pending",
                }
                STATE["bookings"][bid] = booking
                return self.send_json(201, {"data": enrich_booking(booking)})

        self.send_json(404, {"error": "Endpoint tidak ditemukan"})

    def do_PUT(self):
        parsed = urlparse(self.path)
        parts = [p for p in parsed.path.strip("/").split("/") if p]
        try:
            body = self.read_json()
        except json.JSONDecodeError:
            return self.send_json(400, {"error": "Payload JSON tidak valid"})

        with STATE_LOCK:
            if len(parts) == 2 and parts[0] == "users":
                user = STATE["users"].get(parts[1])
                if not user:
                    return self.send_json(404, {"error": "Pengguna tidak ditemukan"})
                if "nama" in body and str(body["nama"]).strip():
                    user["nama"] = str(body["nama"]).strip()
                if "nim_nip" in body:
                    user["nim_nip"] = str(body["nim_nip"]).strip()
                if "email" in body and "@" in str(body["email"]):
                    user["email"] = str(body["email"]).strip().lower()
                if "role" in body:
                    role = str(body["role"]).strip().lower()
                    if role not in VALID_ROLES:
                        return self.send_json(400, {"error": "Role tidak valid"})
                    user["role"] = role
                return self.send_json(200, {"data": public_user(user)})

            if len(parts) == 2 and parts[0] == "rooms":
                room = STATE["rooms"].get(parts[1])
                if not room:
                    return self.send_json(404, {"error": "Ruangan tidak ditemukan"})
                if "nama_ruangan" in body and str(body["nama_ruangan"]).strip():
                    room["nama_ruangan"] = str(body["nama_ruangan"]).strip()
                if "lokasi" in body and str(body["lokasi"]).strip():
                    room["lokasi"] = str(body["lokasi"]).strip()
                if "kapasitas" in body:
                    try:
                        kap = int(body["kapasitas"])
                    except (TypeError, ValueError):
                        return self.send_json(400, {"error": "Kapasitas harus angka"})
                    if kap <= 0:
                        return self.send_json(400, {"error": "Kapasitas harus > 0"})
                    room["kapasitas"] = kap
                if "status" in body:
                    st = str(body["status"]).strip().lower()
                    if st not in VALID_ROOM_STATUS:
                        return self.send_json(400, {"error": "Status ruangan tidak valid"})
                    room["status"] = st
                return self.send_json(200, {"data": room})

            if len(parts) == 2 and parts[0] == "bookings":
                booking = STATE["bookings"].get(parts[1])
                if not booking:
                    return self.send_json(404, {"error": "Peminjaman tidak ditemukan"})
                new_status = body.get("status", booking["status"]).strip().lower()
                if new_status not in VALID_BOOKING_STATUS:
                    return self.send_json(400, {"error": "Status peminjaman tidak valid"})
                new_tanggal = str(body.get("tanggal", booking["tanggal"])).strip()
                new_mulai = str(body.get("jam_mulai", booking["jam_mulai"])).strip()
                new_selesai = str(body.get("jam_selesai", booking["jam_selesai"])).strip()
                if new_mulai >= new_selesai:
                    return self.send_json(400, {"error": "Rentang jam tidak valid"})
                if new_status != "ditolak":
                    conflict = has_conflict(
                        booking["room_id"], new_tanggal, new_mulai, new_selesai, exclude_booking_id=booking["id"]
                    )
                    if conflict:
                        return self.send_json(409, {"error": f"Bentrok dengan peminjaman {conflict['id']}"})
                booking["tanggal"] = new_tanggal
                booking["jam_mulai"] = new_mulai
                booking["jam_selesai"] = new_selesai
                if "keperluan" in body and str(body["keperluan"]).strip():
                    booking["keperluan"] = str(body["keperluan"]).strip()
                booking["status"] = new_status
                sync_room_status(booking["room_id"])
                return self.send_json(200, {"data": enrich_booking(booking)})

        self.send_json(404, {"error": "Endpoint tidak ditemukan"})

    def do_DELETE(self):
        parsed = urlparse(self.path)
        parts = [p for p in parsed.path.strip("/").split("/") if p]
        with STATE_LOCK:
            if len(parts) == 2 and parts[0] == "users":
                if parts[1] not in STATE["users"]:
                    return self.send_json(404, {"error": "Pengguna tidak ditemukan"})
                deleted = STATE["users"].pop(parts[1])
                return self.send_json(200, {"data": public_user(deleted)})

            if len(parts) == 2 and parts[0] == "rooms":
                if parts[1] not in STATE["rooms"]:
                    return self.send_json(404, {"error": "Ruangan tidak ditemukan"})
                deleted = STATE["rooms"].pop(parts[1])
                return self.send_json(200, {"data": deleted})

            if len(parts) == 2 and parts[0] == "bookings":
                if parts[1] not in STATE["bookings"]:
                    return self.send_json(404, {"error": "Peminjaman tidak ditemukan"})
                deleted = STATE["bookings"].pop(parts[1])
                sync_room_status(deleted["room_id"])
                return self.send_json(200, {"data": deleted})

        self.send_json(404, {"error": "Endpoint tidak ditemukan"})


def create_server(host=HOST, port=PORT):
    return ThreadingHTTPServer((host, port), SipinjamHandler)


if __name__ == "__main__":
    server = create_server()
    print(f"SIPINJAM API berjalan di http://{HOST}:{PORT}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        server.server_close()
