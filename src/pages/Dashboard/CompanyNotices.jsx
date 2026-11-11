import React, { useEffect, useMemo, useState } from "react";
import { Bell, Megaphone, Trash2 } from "lucide-react";
import { createHrNotice, deleteHrNotice, listHrNotices } from "../../services/BenefitPackService";
import { fetchDepartments, fetchLocations } from "../../services/ApiDataService";
import axios from "@utils/axios";

const emptyForm = {
  title: "",
  body: "",
  scope: "all",
  department_id: "",
  location_id: "",
  employee_ids: [],
};

function scopeLabel(row) {
  if (row.scope === "department") return row.department?.name || "Department";
  if (row.scope === "location") return row.location?.name || "Location / branch";
  if (row.scope === "employees") {
    const n = Array.isArray(row.employee_ids) ? row.employee_ids.length : 0;
    return n ? `${n} selected staff` : "Selected staff";
  }
  return "All employees";
}

export default function CompanyNotices() {
  const [items, setItems] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [locations, setLocations] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [staffSearch, setStaffSearch] = useState("");
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const load = async () => {
    try {
      const data = await listHrNotices();
      setItems(data.items || []);
    } catch (e) {
      setMsg(e?.response?.data?.message || "Could not load notices");
    }
  };

  useEffect(() => {
    load();
    fetchDepartments()
      .then((rows) => setDepartments(Array.isArray(rows) ? rows : []))
      .catch(() => setDepartments([]));
    fetchLocations()
      .then((rows) => setLocations(Array.isArray(rows) ? rows : []))
      .catch(() => setLocations([]));
    axios
      .get("/employees/active")
      .then((r) => {
        const rows = Array.isArray(r.data) ? r.data : r.data?.data || [];
        setEmployees(rows);
      })
      .catch(() =>
        axios
          .get("/employees")
          .then((r) => {
            const rows = Array.isArray(r.data) ? r.data : r.data?.data || [];
            setEmployees(rows);
          })
          .catch(() => setEmployees([]))
      );
  }, []);

  const filteredStaff = useMemo(() => {
    const q = staffSearch.trim().toLowerCase();
    const list = Array.isArray(employees) ? employees : [];
    if (!q) return list.slice(0, 80);
    return list
      .filter((e) => {
        const name = String(e.full_name || e.name_with_initials || e.name || "").toLowerCase();
        const no = String(e.attendance_employee_no || e.emp_no || "").toLowerCase();
        return name.includes(q) || no.includes(q);
      })
      .slice(0, 80);
  }, [employees, staffSearch]);

  const toggleEmployee = (id) => {
    const num = Number(id);
    setForm((prev) => {
      const set = new Set((prev.employee_ids || []).map(Number));
      if (set.has(num)) set.delete(num);
      else set.add(num);
      return { ...prev, employee_ids: [...set] };
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (form.scope === "department" && !form.department_id) {
      setMsg("Choose a department.");
      return;
    }
    if (form.scope === "location" && !form.location_id) {
      setMsg("Choose a location / branch.");
      return;
    }
    if (form.scope === "employees" && !(form.employee_ids || []).length) {
      setMsg("Select at least one staff member.");
      return;
    }
    try {
      setSaving(true);
      const payload = {
        title: form.title,
        body: form.body,
        scope: form.scope,
        department_id: form.scope === "department" ? Number(form.department_id) : null,
        location_id: form.scope === "location" ? Number(form.location_id) : null,
        employee_ids: form.scope === "employees" ? form.employee_ids.map(Number) : [],
      };
      const res = await createHrNotice(payload);
      setMsg(res.message || "Notice sent");
      setForm(emptyForm);
      setStaffSearch("");
      await load();
    } catch (err) {
      setMsg(err?.response?.data?.message || "Could not send notice");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Remove this notice from history?")) return;
    await deleteHrNotice(id);
    await load();
  };

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold flex items-center gap-2">
        <Megaphone className="w-6 h-6 text-teal-700" /> Company notices
      </h1>
      <p className="text-sm text-slate-600">
        Send a custom message to all staff, one department, one location/branch, or selected employees.
        Recipients get it on the employee portal and as a push / device alert when enabled.
      </p>
      {msg && <div className="rounded-xl bg-teal-50 text-teal-900 px-4 py-3 text-sm">{msg}</div>}
      <form className="bg-white rounded-2xl border p-5 space-y-3" onSubmit={submit}>
        <input
          className="w-full border rounded-xl px-3 py-2"
          required
          placeholder="Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <textarea
          className="w-full border rounded-xl px-3 py-2"
          required
          rows={4}
          placeholder="Custom message"
          value={form.body}
          onChange={(e) => setForm({ ...form, body: e.target.value })}
        />
        <div className="grid sm:grid-cols-2 gap-3">
          <select
            className="border rounded-xl px-3 py-2"
            value={form.scope}
            onChange={(e) =>
              setForm({
                ...form,
                scope: e.target.value,
                department_id: "",
                location_id: "",
                employee_ids: [],
              })
            }
          >
            <option value="all">All employees (company)</option>
            <option value="department">Department wise</option>
            <option value="location">Location / branch wise</option>
            <option value="employees">Selected staff</option>
          </select>
          {form.scope === "department" && (
            <select
              className="border rounded-xl px-3 py-2"
              required
              value={form.department_id}
              onChange={(e) => setForm({ ...form, department_id: e.target.value })}
            >
              <option value="">Choose department</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          )}
          {form.scope === "location" && (
            <select
              className="border rounded-xl px-3 py-2"
              required
              value={form.location_id}
              onChange={(e) => setForm({ ...form, location_id: e.target.value })}
            >
              <option value="">Choose location / branch</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {form.scope === "employees" && (
          <div className="border rounded-xl p-3 space-y-2 bg-slate-50">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <input
                type="search"
                className="border rounded-xl px-3 py-2 text-sm flex-1 min-w-[180px]"
                placeholder="Search staff by name or emp no"
                value={staffSearch}
                onChange={(e) => setStaffSearch(e.target.value)}
              />
              <span className="text-xs text-slate-500">
                {(form.employee_ids || []).length} selected
              </span>
            </div>
            <div className="max-h-56 overflow-auto rounded-lg border bg-white divide-y">
              {filteredStaff.map((emp) => {
                const id = Number(emp.id);
                const checked = (form.employee_ids || []).map(Number).includes(id);
                const label =
                  emp.full_name || emp.name_with_initials || emp.name || `Employee #${id}`;
                const no = emp.attendance_employee_no || emp.emp_no || "";
                return (
                  <label
                    key={id}
                    className="flex items-center gap-2 px-3 py-2 text-sm cursor-pointer hover:bg-slate-50"
                  >
                    <input type="checkbox" checked={checked} onChange={() => toggleEmployee(id)} />
                    <span className="min-w-0 truncate">
                      <span className="font-medium">{label}</span>
                      {no ? <span className="text-slate-500"> · {no}</span> : null}
                    </span>
                  </label>
                );
              })}
              {!filteredStaff.length && (
                <p className="px-3 py-4 text-sm text-slate-500">No staff matched.</p>
              )}
            </div>
          </div>
        )}

        <button
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-700 text-white font-semibold"
          disabled={saving}
        >
          <Bell className="w-4 h-4" /> {saving ? "Sending…" : "Send notice & push alert"}
        </button>
      </form>
      <div className="space-y-2">
        {items.map((row) => (
          <article key={row.id} className="bg-white rounded-2xl border p-4 flex justify-between gap-3">
            <div>
              <strong>{row.title}</strong>
              <p className="text-sm text-slate-600 mt-1 whitespace-pre-wrap">{row.body}</p>
              <p className="text-xs text-slate-400 mt-2">
                {scopeLabel(row)}
                {" · "}
                {row.created_at ? new Date(row.created_at).toLocaleString() : ""}
              </p>
            </div>
            <button
              type="button"
              onClick={() => remove(row.id)}
              className="text-red-600 hover:bg-red-50 rounded-lg p-2 h-fit"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </article>
        ))}
        {!items.length && <p className="text-sm text-slate-500">No notices yet.</p>}
      </div>
    </div>
  );
}
