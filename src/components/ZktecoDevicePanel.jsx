import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import zktecoService from "@services/zktecoService";
import { fetchLocations } from "@services/ApiDataService";

const emptyForm = {
  name: "",
  model: "SenseFP M2",
  serial_number: "",
  connection_mode: "liveu",
  api_key: "",
  ip_address: "",
  port: 443,
  company_id: "",
  location_id: "",
  branch_name: "",
  is_active: true,
  adms_enabled: false,
};

const toDateInput = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

export default function ZktecoDevicePanel({
  companies = [],
  companyId = null,
  adminMode = false,
  defaultExpanded = false,
  onChanged = null,
}) {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingDeviceId, setEditingDeviceId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [expanded, setExpanded] = useState(Boolean(adminMode || defaultExpanded));
  const [locations, setLocations] = useState([]);
  const [filterCompanyId, setFilterCompanyId] = useState(companyId ? String(companyId) : "");
  const [syncingAll, setSyncingAll] = useState(false);

  const loadDevices = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterCompanyId) params.company_id = filterCompanyId;
      let rows = await zktecoService.listDevices(params, { admin: adminMode });
      if (adminMode && filterCompanyId) {
        rows = rows.filter((d) => String(d.company_id || "") === String(filterCompanyId));
      }
      setDevices(rows);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const loadLocations = async (cid) => {
    if (!cid) {
      setLocations([]);
      return;
    }
    try {
      const rows = adminMode
        ? await zktecoService.listAdminLocations(cid)
        : await fetchLocations(cid);
      setLocations(Array.isArray(rows) ? rows : []);
    } catch {
      setLocations([]);
    }
  };

  useEffect(() => {
    if (expanded) loadDevices();
  }, [expanded, filterCompanyId]);

  useEffect(() => {
    loadLocations(form.company_id);
  }, [form.company_id]);

  const resetForm = () => {
    setEditingDeviceId(null);
    setForm({ ...emptyForm, company_id: filterCompanyId || "" });
    setShowForm(false);
  };

  const startEdit = (device) => {
    setEditingDeviceId(device.id);
    setForm({
      name: device.name || "",
      model: device.model || "SenseFP M2",
      serial_number: device.serial_number || "",
      connection_mode: device.connection_mode || "liveu",
      api_key: "",
      ip_address: device.ip_address || "",
      port: device.port || 443,
      company_id: device.company_id ? String(device.company_id) : "",
      location_id: device.location_id ? String(device.location_id) : "",
      branch_name: "",
      is_active: device.is_active !== false,
      adms_enabled: Boolean(device.adms_enabled),
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.serial_number) {
      Swal.fire({ icon: "warning", title: "Missing fields", text: "Device Name and Serial Number (SN) are required." });
      return;
    }
    if (form.connection_mode === "liveu" && !form.company_id) {
      Swal.fire({ icon: "warning", title: "Company required", text: "Select a company for LiveU / ZKTeco branch setup." });
      return;
    }
    if (!editingDeviceId && form.connection_mode === "liveu" && !form.api_key.trim()) {
      Swal.fire({ icon: "warning", title: "API key required", text: "Paste the LiveU Branch API key (x-api-key)." });
      return;
    }

    const payload = {
      ...form,
      company_id: form.company_id || null,
      location_id: form.branch_name.trim() ? null : (form.location_id || null),
      branch_name: form.branch_name.trim() || undefined,
      port: Number(form.port) || (form.connection_mode === "liveu" ? 443 : 4370),
      ip_address: form.ip_address || null,
      api_key: form.api_key.trim() || undefined,
    };

    try {
      const res = editingDeviceId
        ? await zktecoService.updateDevice(editingDeviceId, payload, { admin: adminMode })
        : await zktecoService.createDevice(payload, { admin: adminMode });

      Swal.fire({
        icon: "success",
        title: editingDeviceId ? "Device updated" : "Device added",
        text: res.message || "Saved",
      });
      resetForm();
      await loadDevices();
      onChanged?.();
    } catch (err) {
      Swal.fire({ icon: "error", title: "Save failed", text: err.response?.data?.message || err.message });
    }
  };

  const removeDevice = async (id) => {
    const ok = await Swal.fire({
      icon: "warning",
      title: "Remove device?",
      text: "Punches already imported stay on the Time Card.",
      showCancelButton: true,
      confirmButtonText: "Remove",
      confirmButtonColor: "#e11d48",
    });
    if (!ok.isConfirmed) return;
    try {
      await zktecoService.deleteDevice(id, { admin: adminMode });
      await loadDevices();
      onChanged?.();
    } catch (err) {
      Swal.fire({ icon: "error", title: "Remove failed", text: err.response?.data?.message || err.message });
    }
  };

  const runTest = async (id) => {
    try {
      const res = await zktecoService.testConnection(id, { admin: adminMode });
      Swal.fire({ icon: "success", title: "LiveU Test OK", text: res.message || "Connected" });
      loadDevices();
    } catch (err) {
      Swal.fire({ icon: "error", title: "Test failed", text: err.response?.data?.message || err.message });
      loadDevices();
    }
  };

  const syncWithRange = async (device) => {
    const today = toDateInput(new Date());
    const weekAgo = toDateInput(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000));
    const result = await Swal.fire({
      title: `Sync ${device.name}`,
      width: 440,
      html: `
        <div class="text-left text-sm space-y-3">
          <p class="text-slate-600">Pull attendances from <code>${device.liveu_base || "https://attapi.liveucloud.com/api/v1"}</code> (SN <b>${device.serial_number}</b>).</p>
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-xs font-semibold text-slate-600 mb-1">From date</label>
              <input id="lu-from" type="date" value="${weekAgo}" class="w-full border rounded px-2 py-1.5 text-sm" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-600 mb-1">To date</label>
              <input id="lu-to" type="date" value="${today}" class="w-full border rounded px-2 py-1.5 text-sm" />
            </div>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Member ID filter (optional)</label>
            <input id="lu-member" type="text" placeholder="Leave blank for all members" class="w-full border rounded px-2 py-1.5 text-sm" />
          </div>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: "Sync to Time Card",
      preConfirm: () => {
        const from_date = document.getElementById("lu-from").value;
        const to_date = document.getElementById("lu-to").value;
        const member_id = document.getElementById("lu-member").value?.trim() || undefined;
        if (!from_date || !to_date) {
          Swal.showValidationMessage("Choose both From and To dates.");
          return false;
        }
        return { from_date, to_date, member_id };
      },
    });
    if (!result.isConfirmed || !result.value) return;

    Swal.fire({ title: "Syncing LiveU attendance…", didOpen: () => Swal.showLoading(), allowOutsideClick: false });
    try {
      const res = await zktecoService.syncNow(device.id, result.value, { admin: adminMode });
      const d = res.data || {};
      const errHtml = (d.errors || []).length
        ? `<ul class="text-left text-xs text-rose-700 mt-2 max-h-32 overflow-auto">${d.errors.map((e) => `<li>• ${e}</li>`).join("")}</ul>`
        : "";
      Swal.fire({
        icon: "success",
        title: "Sync finished",
        html: `<p class="text-sm">${res.message || ""}</p>${errHtml}`,
      });
      loadDevices();
    } catch (err) {
      Swal.fire({ icon: "error", title: "Sync failed", text: err.response?.data?.message || err.message });
      loadDevices();
    }
  };

  const syncAllLiveU = async () => {
    const today = toDateInput(new Date());
    const weekAgo = toDateInput(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000));
    const result = await Swal.fire({
      title: "Sync All Active LiveU Branches",
      width: 440,
      html: `
        <div class="text-left text-sm space-y-3">
          <p class="text-slate-600">Pull attendances from all active LiveU devices into Time Card.</p>
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-xs font-semibold text-slate-600 mb-1">From date</label>
              <input id="lu-all-from" type="date" value="${weekAgo}" class="w-full border rounded px-2 py-1.5 text-sm" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-600 mb-1">To date</label>
              <input id="lu-all-to" type="date" value="${today}" class="w-full border rounded px-2 py-1.5 text-sm" />
            </div>
          </div>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: "Sync All Now",
      preConfirm: () => {
        const from_date = document.getElementById("lu-all-from").value;
        const to_date = document.getElementById("lu-all-to").value;
        if (!from_date || !to_date) {
          Swal.showValidationMessage("Choose both dates.");
          return false;
        }
        return { from_date, to_date, company_id: filterCompanyId ? Number(filterCompanyId) : undefined };
      },
    });
    if (!result.isConfirmed || !result.value) return;

    setSyncingAll(true);
    Swal.fire({ title: "Syncing all LiveU devices…", didOpen: () => Swal.showLoading(), allowOutsideClick: false });
    try {
      const res = await zktecoService.syncAll(result.value, { admin: adminMode });
      const rows = (res.data?.devices || [])
        .map(
          (r) =>
            `<tr class="border-b"><td class="py-1 pr-2">${r.name}${r.location_name ? ` (${r.location_name})` : ""}</td><td class="py-1 pr-2">${r.imported}</td><td class="py-1 pr-2">${r.skipped}</td><td class="py-1">${r.ok ? "OK" : "ERR"}</td></tr>`
        )
        .join("");
      Swal.fire({
        icon: "success",
        width: 560,
        title: res.message || "Sync complete",
        html: `<table class="w-full text-left text-xs mt-2"><thead><tr class="border-b"><th>Device</th><th>Imported</th><th>Skipped</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>`,
      });
      loadDevices();
    } catch (err) {
      Swal.fire({ icon: "error", title: "Sync all failed", text: err.response?.data?.message || err.message });
    } finally {
      setSyncingAll(false);
    }
  };

  const openMembers = async (device) => {
    Swal.fire({ title: "Loading LiveU members…", didOpen: () => Swal.showLoading(), allowOutsideClick: false });
    try {
      const members = await zktecoService.listMembers(device.id, { admin: adminMode });
      const rows = members
        .slice(0, 60)
        .map(
          (m) =>
            `<tr class="border-b text-xs"><td class="py-1 pr-2 font-mono">${m.memberId || ""}</td><td class="py-1 pr-2">${m.name || ""}</td><td class="py-1 pr-2">${m.uid || "—"}</td><td class="py-1">${m.status || "Active"}</td></tr>`
        )
        .join("");
      const action = await Swal.fire({
        title: `${device.name} — LiveU Members (${members.length})`,
        width: 620,
        html: members.length
          ? `<div class="max-h-72 overflow-auto text-left"><table class="w-full"><thead><tr class="border-b text-xs text-slate-500"><th>Member ID</th><th>Name</th><th>UID</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></div>`
          : `<p class="text-sm text-slate-600">No members registered on this LiveU branch yet.</p>`,
        showDenyButton: true,
        showCancelButton: true,
        confirmButtonText: "Push HR Employees to LiveU",
        denyButtonText: "+ Add Single Member",
        cancelButtonText: "Close",
      });

      if (action.isConfirmed) {
        Swal.fire({ title: "Pushing HR employees to LiveU…", didOpen: () => Swal.showLoading(), allowOutsideClick: false });
        const pushed = await zktecoService.registerMember(device.id, { sync_employees: true }, { admin: adminMode });
        Swal.fire({ icon: "success", title: "LiveU Members Updated", text: pushed.message });
      } else if (action.isDenied) {
        const formRes = await Swal.fire({
          title: "Register LiveU Member",
          html: `
            <div class="text-left text-sm space-y-2">
              <label class="block text-xs font-semibold">Member ID (Attendance No) *<input id="lu-mid" class="mt-1 w-full border rounded px-2 py-1.5" /></label>
              <label class="block text-xs font-semibold">Full Name *<input id="lu-mname" class="mt-1 w-full border rounded px-2 py-1.5" /></label>
              <label class="block text-xs font-semibold">UID / Card / NIC<input id="lu-muid" class="mt-1 w-full border rounded px-2 py-1.5" /></label>
            </div>
          `,
          showCancelButton: true,
          preConfirm: () => {
            const memberId = document.getElementById("lu-mid").value?.trim();
            const name = document.getElementById("lu-mname").value?.trim();
            const uid = document.getElementById("lu-muid").value?.trim();
            if (!memberId || !name) {
              Swal.showValidationMessage("Member ID and Name are required.");
              return false;
            }
            return { memberId, name, uid: uid || undefined, status: "Active" };
          },
        });
        if (formRes.isConfirmed && formRes.value) {
          await zktecoService.registerMember(device.id, formRes.value, { admin: adminMode });
          Swal.fire({ icon: "success", title: "Registered on LiveU" });
        }
      }
    } catch (err) {
      Swal.fire({ icon: "error", title: "Members failed", text: err.response?.data?.message || err.message });
    }
  };

  const viewLogs = async (device) => {
    try {
      const logs = await zktecoService.getLogs(device.id, 30, { admin: adminMode });
      const rows = logs
        .map(
          (l) =>
            `<tr class="border-b text-xs"><td class="py-1 pr-2 font-mono">${l.employee_no || ""}</td><td class="py-1 pr-2">${l.event_time ? new Date(l.event_time).toLocaleString() : ""}</td><td class="py-1 pr-2">${l.status || ""}</td><td class="py-1 text-slate-600">${l.message || ""}</td></tr>`
        )
        .join("");
      Swal.fire({
        title: `${device.name} — Recent Logs`,
        width: 660,
        html: logs.length
          ? `<div class="max-h-80 overflow-auto text-left"><table class="w-full"><thead><tr class="border-b text-xs text-slate-500"><th>Emp No</th><th>Event Time</th><th>Status</th><th>Note</th></tr></thead><tbody>${rows}</tbody></table></div>`
          : `<p class="text-sm text-slate-500">No sync logs yet.</p>`,
      });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Could not load logs", text: err.response?.data?.message || err.message });
    }
  };

  const runProvisionBdc = async () => {
    try {
      const res = await zktecoService.provisionBdcLiveu(filterCompanyId ? Number(filterCompanyId) : null);
      Swal.fire({ icon: "success", title: "BDC Branches Ready", text: res.message });
      await loadDevices();
      onChanged?.();
    } catch (err) {
      Swal.fire({ icon: "error", title: "Provision failed", text: err.response?.data?.message || err.message });
    }
  };

  return (
    <div className="mb-6 rounded-2xl border border-teal-200 bg-white shadow-sm overflow-hidden">
      <div
        className="flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-teal-900 to-slate-800 px-5 py-3 text-white cursor-pointer"
        onClick={() => setExpanded((v) => !v)}
      >
        <div className="flex items-center gap-3">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          <span className="font-semibold text-sm sm:text-base">
            ZKTeco / LiveU Cloud Fingerprint Sync (LiveU Attendance API v1)
          </span>
          <span className="text-xs bg-white/15 px-2 py-0.5 rounded-full">{devices.length} device(s)</span>
        </div>
        <span className="text-xs text-teal-200">{expanded ? "Hide ▲" : "Open ▼"}</span>
      </div>

      {expanded && (
        <div className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {companies.length > 0 && (
                <select
                  value={filterCompanyId}
                  onChange={(e) => setFilterCompanyId(e.target.value)}
                  className="rounded-lg border px-2.5 py-1.5 text-xs bg-white"
                >
                  <option value="">All companies</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              )}
              <button
                type="button"
                disabled={syncingAll || devices.length === 0}
                onClick={syncAllLiveU}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50"
              >
                {syncingAll ? "Syncing..." : "Sync All LiveU"}
              </button>
              {adminMode && (
                <button
                  type="button"
                  onClick={runProvisionBdc}
                  className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700"
                >
                  Ensure BDC 5 Branches
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={loadDevices}
                className="px-3 py-1.5 rounded-lg border text-xs font-medium hover:bg-slate-50"
              >
                {loading ? "Refreshing..." : "Refresh"}
              </button>
              <button
                type="button"
                onClick={() => (showForm ? resetForm() : setShowForm(true))}
                className="px-3 py-1.5 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800"
              >
                {showForm ? "Cancel" : "+ Add ZKTeco / LiveU Device"}
              </button>
            </div>
          </div>

          {showForm && (
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 border">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Connection Mode</label>
                <select
                  value={form.connection_mode}
                  onChange={(e) => {
                    const connection_mode = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      connection_mode,
                      model: connection_mode === "liveu" ? "SenseFP M2" : "K40 Pro",
                      port: connection_mode === "liveu" ? 443 : 4370,
                      adms_enabled: connection_mode === "adms",
                    }));
                  }}
                  className="w-full border rounded-lg px-2.5 py-1.5 text-sm bg-white"
                >
                  <option value="liveu">LiveU Cloud (https://attapi.liveucloud.com/api/v1)</option>
                  <option value="adms">ADMS Push (K40 Pro)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Device Name *</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Test Beats Tech 2"
                  className="w-full border rounded-lg px-2.5 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Serial Number (SN) *</label>
                <input
                  value={form.serial_number}
                  onChange={(e) => setForm({ ...form, serial_number: e.target.value })}
                  placeholder="e.g. FQQ2254700019"
                  className="w-full border rounded-lg px-2.5 py-1.5 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Company *</label>
                <select
                  value={form.company_id}
                  onChange={(e) => setForm({ ...form, company_id: e.target.value, location_id: "" })}
                  className="w-full border rounded-lg px-2.5 py-1.5 text-sm bg-white"
                >
                  <option value="">Select company</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Branch / Location</label>
                <select
                  value={form.location_id}
                  onChange={(e) => setForm({ ...form, location_id: e.target.value })}
                  className="w-full border rounded-lg px-2.5 py-1.5 text-sm bg-white"
                >
                  <option value="">Select branch (or type below)</option>
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id}>{loc.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Or New Branch Name</label>
                <input
                  value={form.branch_name}
                  onChange={(e) => setForm({ ...form, branch_name: e.target.value })}
                  placeholder="e.g. Monaragala Branch"
                  className="w-full border rounded-lg px-2.5 py-1.5 text-sm"
                />
              </div>
              {form.connection_mode === "liveu" && (
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    LiveU Branch API Key (x-api-key) {editingDeviceId ? "(leave blank to keep existing)" : "*"}
                  </label>
                  <input
                    value={form.api_key}
                    onChange={(e) => setForm({ ...form, api_key: e.target.value })}
                    placeholder="Paste branch x-api-key from LiveU"
                    className="w-full border rounded-lg px-2.5 py-1.5 text-sm font-mono"
                  />
                </div>
              )}
              <div className="flex items-end gap-2">
                <button type="submit" className="px-4 py-1.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800">
                  {editingDeviceId ? "Update Device" : "Save Device"}
                </button>
              </div>
            </form>
          )}

          {devices.length === 0 ? (
            <div className="rounded-xl border border-dashed p-5 text-center text-xs text-slate-500">
              No ZKTeco / LiveU devices registered yet. Click <b>Ensure BDC 5 Branches</b> or <b>+ Add ZKTeco / LiveU Device</b>.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {devices.map((d) => (
                <div key={d.id} className="rounded-xl border p-3.5 bg-slate-50/70 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-sm text-slate-900">{d.name}</div>
                      <div className="text-xs text-slate-600 font-mono">
                        SN {d.serial_number} · {d.connection_mode === "liveu" ? "LiveU Cloud" : "ADMS"}
                        {d.has_api_key ? " · Key saved" : ""}
                      </div>
                      <div className="text-xs text-teal-800 mt-0.5">
                        {d.company_name || "Unassigned"}{d.location_name ? ` — ${d.location_name}` : ""}
                      </div>
                    </div>
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${d.is_active ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"}`}>
                      {d.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>
                  {d.last_sync_at && (
                    <div className="text-[11px] text-slate-500">
                      Last sync: {new Date(d.last_sync_at).toLocaleString()}
                    </div>
                  )}
                  {d.last_error && (
                    <div className="text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded px-2 py-1">
                      {d.last_error}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <button type="button" onClick={() => runTest(d.id)} className="px-2.5 py-1 rounded border bg-white text-xs hover:bg-slate-100">
                      Test
                    </button>
                    {d.connection_mode === "liveu" && (
                      <>
                        <button type="button" onClick={() => syncWithRange(d)} className="px-2.5 py-1 rounded bg-teal-700 text-white text-xs font-medium hover:bg-teal-800">
                          Sync Now
                        </button>
                        <button type="button" onClick={() => openMembers(d)} className="px-2.5 py-1 rounded border bg-white text-xs hover:bg-slate-100">
                          Members
                        </button>
                      </>
                    )}
                    <button type="button" onClick={() => viewLogs(d)} className="px-2.5 py-1 rounded border bg-white text-xs hover:bg-slate-100">
                      Logs
                    </button>
                    <button type="button" onClick={() => startEdit(d)} className="px-2.5 py-1 rounded border bg-white text-xs hover:bg-slate-100">
                      Edit
                    </button>
                    <button type="button" onClick={() => removeDevice(d.id)} className="px-2.5 py-1 rounded border border-rose-200 text-rose-700 bg-white text-xs hover:bg-rose-50">
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
