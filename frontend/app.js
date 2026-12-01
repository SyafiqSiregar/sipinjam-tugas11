const API_BASE = window.SIPINJAM_API || "http://127.0.0.1:8000";

const state = {
  user: null,
  activeView: "rooms",
  rooms: [],
  bookings: [],
  users: [],
};

const el = (id) => document.getElementById(id);

function showAlert(message, type = "success", showRetry = false) {
  const box = el("global-alert");
  el("global-alert-text").textContent = message;
  box.className = `alert ${type === "error" ? "is-error" : "is-success"}`;
  el("retry-btn").hidden = !showRetry;
  box.hidden = false;
}

function clearAlert() {
  el("global-alert").hidden = true;
}

async function apiRequest(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Permintaan gagal (HTTP ${res.status})`);
  }
  return data;
}

function setStateBox(id, message) {
  const box = el(id);
  if (!message) {
    box.hidden = true;
    box.textContent = "";
  } else {
    box.textContent = message;
    box.hidden = false;
  }
}

function updateKpi() {
  el("kpi-total-rooms").textContent = String(state.rooms.length);
  el("kpi-avail-rooms").textContent = String(
    state.rooms.filter((r) => r.status === "tersedia").length
  );
  el("kpi-pending-bookings").textContent = String(
    state.bookings.filter((b) => b.status === "pending").length
  );
  el("kpi-approved-bookings").textContent = String(
    state.bookings.filter((b) => b.status === "disetujui").length
  );
}

function switchView(view) {
  state.activeView = view;
  for (const name of ["rooms", "bookings", "users"]) {
    el(`view-${name}`).hidden = name !== view;
  }
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.view === view);
  });
  if (view === "bookings") {
    loadSlots();
  }
}

function syncAuthUI() {
  const loggedIn = Boolean(state.user);
  el("auth-section").hidden = loggedIn;
  el("app-section").hidden = !loggedIn;
  el("main-nav").hidden = !loggedIn;
  el("user-bar").hidden = !loggedIn;
  if (!loggedIn) return;

  const isAdmin = state.user.role === "admin";
  el("current-user-name").textContent = state.user.nama;
  el("current-user-role").textContent = state.user.role;
  el("open-room-modal-btn").hidden = !isAdmin;
  el("nav-users-btn").hidden = !isAdmin;
  el("bookings-subtitle").textContent = isAdmin
    ? "Admin dapat menyetujui, menolak, atau menghapus pengajuan."
    : "Riwayat pengajuan peminjaman Anda.";
}

async function loadAllData() {
  clearAlert();
  setStateBox("rooms-state", "Memuat data ruangan...");
  setStateBox("bookings-state", "Memuat data peminjaman...");
  try {
    const q = encodeURIComponent(el("room-search").value.trim());
    const status = encodeURIComponent(el("room-status-filter").value);
    const bookingQuery = state.user.role === "admin" ? "" : `?user_id=${state.user.id}`;
    const requests = [
      apiRequest(`/rooms?q=${q}&status=${status}`),
      apiRequest(`/bookings${bookingQuery}`),
    ];
    if (state.user.role === "admin") {
      requests.push(apiRequest("/users"));
    }
    const [roomsRes, bookingsRes, usersRes] = await Promise.all(requests);
    state.rooms = roomsRes.data;
    state.bookings = bookingsRes.data;
    state.users = usersRes ? usersRes.data : [];

    renderRooms();
    renderBookingRoomOptions();
    renderBookings();
    if (state.user.role === "admin") renderUsers();
    updateKpi();
    await loadSlots();
  } catch (err) {
    setStateBox("rooms-state", "Gagal memuat data ruangan.");
    setStateBox("bookings-state", "Gagal memuat data peminjaman.");
    showAlert(`Tidak dapat terhubung ke server API (${API_BASE}): ${err.message}`, "error", true);
  }
}

function renderRooms() {
  const tbody = el("rooms-tbody");
  tbody.innerHTML = "";
  if (!state.rooms.length) {
    setStateBox("rooms-state", "Belum ada ruangan yang cocok dengan pencarian.");
    return;
  }
  setStateBox("rooms-state", "");
  const isAdmin = state.user.role === "admin";
  for (const room of state.rooms) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${room.id}</strong></td>
      <td>${room.nama_ruangan}</td>
      <td>${room.lokasi}</td>
      <td>${room.kapasitas} orang</td>
      <td><span class="badge badge-${room.status}">${room.status}</span></td>
      <td>
        <div class="action-group">
          <button type="button" class="btn btn-primary btn-sm" data-book-room="${room.id}">Pinjam</button>
          ${isAdmin ? `<button type="button" class="btn btn-secondary btn-sm" data-edit-room="${room.id}">Edit</button>` : ""}
          ${isAdmin ? `<button type="button" class="btn btn-danger btn-sm" data-delete-room="${room.id}">Hapus</button>` : ""}
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  }
}

function renderBookingRoomOptions() {
  const select = el("booking-room");
  const prev = select.value;
  select.innerHTML = "";
  for (const room of state.rooms) {
    const opt = document.createElement("option");
    opt.value = room.id;
    opt.textContent = `${room.id} - ${room.nama_ruangan} (${room.kapasitas} orang)`;
    select.appendChild(opt);
  }
  if (prev && state.rooms.some((r) => r.id === prev)) {
    select.value = prev;
  }
}

async function loadSlots() {
  const roomId = el("booking-room").value;
  const tanggal = el("booking-date").value;
  const grid = el("slot-grid");
  if (!roomId || !tanggal) {
    grid.innerHTML = "";
    return;
  }
  grid.innerHTML = '<div class="muted">Memeriksa slot...</div>';
  try {
    const res = await apiRequest(`/rooms/${roomId}/availability?tanggal=${encodeURIComponent(tanggal)}`);
    grid.innerHTML = "";
    for (const slot of res.data.slots) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `slot-chip ${slot.tersedia ? "is-free" : "is-busy"}`;
      btn.disabled = !slot.tersedia;
      btn.innerHTML = `<span>${slot.jam_mulai}-${slot.jam_selesai}</span><span>${slot.tersedia ? "Kosong" : "Terisi"}</span>`;
      if (slot.tersedia) {
        btn.addEventListener("click", () => {
          el("booking-start").value = slot.jam_mulai;
          el("booking-end").value = slot.jam_selesai;
        });
      }
      grid.appendChild(btn);
    }
  } catch (err) {
    grid.innerHTML = `<div class="muted">${err.message}</div>`;
  }
}

function renderBookings() {
  const tbody = el("bookings-tbody");
  tbody.innerHTML = "";
  if (!state.bookings.length) {
    setStateBox("bookings-state", "Belum ada data peminjaman ruangan.");
    return;
  }
  setStateBox("bookings-state", "");
  const isAdmin = state.user.role === "admin";
  for (const b of state.bookings) {
    const tr = document.createElement("tr");
    const adminBtns = isAdmin && b.status === "pending"
      ? `<button type="button" class="btn btn-success btn-sm" data-approve-booking="${b.id}">Setujui</button>
         <button type="button" class="btn btn-danger btn-sm" data-reject-booking="${b.id}">Tolak</button>`
      : "";
    const cancelBtn = isAdmin || b.user_id === state.user.id
      ? `<button type="button" class="btn btn-secondary btn-sm" data-delete-booking="${b.id}">Batalkan</button>`
      : "";
    tr.innerHTML = `
      <td><strong>${b.id}</strong></td>
      <td>${b.nama_peminjam}</td>
      <td>${b.nama_ruangan}<div class="muted">${b.keperluan}</div></td>
      <td>${b.tanggal}<div class="muted">${b.jam_mulai} - ${b.jam_selesai}</div></td>
      <td><span class="badge badge-${b.status}">${b.status}</span></td>
      <td><div class="action-group">${adminBtns}${cancelBtn}</div></td>
    `;
    tbody.appendChild(tr);
  }
}

function renderUsers() {
  const tbody = el("users-tbody");
  tbody.innerHTML = "";
  if (!state.users.length) {
    setStateBox("users-state", "Belum ada data pengguna.");
    return;
  }
  setStateBox("users-state", "");
  for (const u of state.users) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${u.id}</strong></td>
      <td>${u.nama}</td>
      <td>${u.nim_nip}</td>
      <td>${u.email}</td>
      <td><span class="badge badge-tersedia">${u.role}</span></td>
      <td>
        <div class="action-group">
          <button type="button" class="btn btn-secondary btn-sm" data-edit-user="${u.id}">Edit</button>
          <button type="button" class="btn btn-danger btn-sm" data-delete-user="${u.id}">Hapus</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  }
}

function bindEvents() {
  el("tab-login").addEventListener("click", () => {
    el("tab-login").classList.add("is-active");
    el("tab-register").classList.remove("is-active");
    el("login-form").hidden = false;
    el("register-form").hidden = true;
    clearAlert();
  });

  el("tab-register").addEventListener("click", () => {
    el("tab-register").classList.add("is-active");
    el("tab-login").classList.remove("is-active");
    el("register-form").hidden = false;
    el("login-form").hidden = true;
    clearAlert();
  });

  document.querySelectorAll("[data-fill-email]").forEach((btn) => {
    btn.addEventListener("click", () => {
      el("login-email").value = btn.dataset.fillEmail;
      el("login-password").value = btn.dataset.fillPass;
    });
  });

  el("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    clearAlert();
    try {
      const res = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: el("login-email").value,
          password: el("login-password").value,
        }),
      });
      state.user = res.data;
      syncAuthUI();
      switchView("rooms");
      await loadAllData();
    } catch (err) {
      showAlert(err.message, "error");
    }
  });

  el("register-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    clearAlert();
    try {
      const res = await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          nama: el("reg-nama").value,
          nim_nip: el("reg-nim").value,
          email: el("reg-email").value,
          role: el("reg-role").value,
          password: el("reg-password").value,
        }),
      });
      state.user = res.data;
      el("register-form").reset();
      syncAuthUI();
      switchView("rooms");
      await loadAllData();
      showAlert(`Akun ${state.user.nama} berhasil didaftarkan.`);
    } catch (err) {
      showAlert(err.message, "error");
    }
  });

  el("logout-btn").addEventListener("click", () => {
    state.user = null;
    syncAuthUI();
    clearAlert();
  });

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  el("retry-btn").addEventListener("click", loadAllData);
  el("room-search").addEventListener("input", loadAllData);
  el("room-status-filter").addEventListener("change", loadAllData);
  el("booking-room").addEventListener("change", loadSlots);
  el("booking-date").addEventListener("change", loadSlots);

  el("booking-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    clearAlert();
    try {
      const res = await apiRequest("/bookings", {
        method: "POST",
        body: JSON.stringify({
          user_id: state.user.id,
          room_id: el("booking-room").value,
          tanggal: el("booking-date").value,
          jam_mulai: el("booking-start").value,
          jam_selesai: el("booking-end").value,
          keperluan: el("booking-purpose").value,
        }),
      });
      el("booking-purpose").value = "";
      await loadAllData();
      showAlert(`Peminjaman ${res.data.id} berhasil diajukan (status: pending).`);
    } catch (err) {
      showAlert(err.message, "error");
    }
  });

  el("rooms-tbody").addEventListener("click", async (e) => {
    const bookId = e.target.dataset.bookRoom;
    const editId = e.target.dataset.editRoom;
    const delId = e.target.dataset.deleteRoom;
    if (bookId) {
      el("booking-room").value = bookId;
      switchView("bookings");
    } else if (editId) {
      const room = state.rooms.find((r) => r.id === editId);
      if (!room) return;
      el("room-modal-title").textContent = `Edit Ruangan ${room.id}`;
      el("room-id").value = room.id;
      el("room-name").value = room.nama_ruangan;
      el("room-location").value = room.lokasi;
      el("room-capacity").value = room.kapasitas;
      el("room-status").value = room.status;
      el("room-modal").showModal();
    } else if (delId) {
      try {
        await apiRequest(`/rooms/${delId}`, { method: "DELETE" });
        await loadAllData();
        showAlert(`Ruangan ${delId} berhasil dihapus.`);
      } catch (err) {
        showAlert(err.message, "error");
      }
    }
  });

  el("bookings-tbody").addEventListener("click", async (e) => {
    const approveId = e.target.dataset.approveBooking;
    const rejectId = e.target.dataset.rejectBooking;
    const delId = e.target.dataset.deleteBooking;
    try {
      if (approveId) {
        await apiRequest(`/bookings/${approveId}`, {
          method: "PUT",
          body: JSON.stringify({ status: "disetujui" }),
        });
        await loadAllData();
        showAlert(`Peminjaman ${approveId} disetujui.`);
      } else if (rejectId) {
        await apiRequest(`/bookings/${rejectId}`, {
          method: "PUT",
          body: JSON.stringify({ status: "ditolak" }),
        });
        await loadAllData();
        showAlert(`Peminjaman ${rejectId} ditolak.`);
      } else if (delId) {
        await apiRequest(`/bookings/${delId}`, { method: "DELETE" });
        await loadAllData();
        showAlert(`Peminjaman ${delId} dibatalkan.`);
      }
    } catch (err) {
      showAlert(err.message, "error");
    }
  });

  el("open-room-modal-btn").addEventListener("click", () => {
    el("room-modal-title").textContent = "Tambah Ruangan";
    el("room-form").reset();
    el("room-id").value = "";
    el("room-modal").showModal();
  });

  el("room-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = el("room-id").value;
    const payload = {
      nama_ruangan: el("room-name").value,
      lokasi: el("room-location").value,
      kapasitas: Number(el("room-capacity").value),
      status: el("room-status").value,
    };
    try {
      await apiRequest(id ? `/rooms/${id}` : "/rooms", {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });
      el("room-modal").close();
      await loadAllData();
      showAlert(id ? `Ruangan ${id} diperbarui.` : "Ruangan baru ditambahkan.");
    } catch (err) {
      showAlert(err.message, "error");
    }
  });

  el("open-user-modal-btn").addEventListener("click", () => {
    el("user-modal-title").textContent = "Tambah Pengguna";
    el("user-form").reset();
    el("user-id").value = "";
    el("user-modal").showModal();
  });

  el("users-tbody").addEventListener("click", async (e) => {
    const editId = e.target.dataset.editUser;
    const delId = e.target.dataset.deleteUser;
    if (editId) {
      const u = state.users.find((item) => item.id === editId);
      if (!u) return;
      el("user-modal-title").textContent = `Edit Pengguna ${u.id}`;
      el("user-id").value = u.id;
      el("user-name").value = u.nama;
      el("user-nim").value = u.nim_nip;
      el("user-email").value = u.email;
      el("user-role").value = u.role;
      el("user-modal").showModal();
    } else if (delId) {
      try {
        await apiRequest(`/users/${delId}`, { method: "DELETE" });
        await loadAllData();
        showAlert(`Pengguna ${delId} dihapus.`);
      } catch (err) {
        showAlert(err.message, "error");
      }
    }
  });

  el("user-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = el("user-id").value;
    const payload = {
      nama: el("user-name").value,
      nim_nip: el("user-nim").value,
      email: el("user-email").value,
      role: el("user-role").value,
    };
    try {
      await apiRequest(id ? `/users/${id}` : "/users", {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });
      el("user-modal").close();
      await loadAllData();
      showAlert(id ? `Pengguna ${id} diperbarui.` : "Pengguna baru ditambahkan.");
    } catch (err) {
      showAlert(err.message, "error");
    }
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => el(btn.dataset.closeModal).close());
  });
}

bindEvents();
syncAuthUI();
