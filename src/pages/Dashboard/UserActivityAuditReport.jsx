import React, { useEffect, useState } from "react";
import { FileSpreadsheet, Search, ShieldCheck } from "lucide-react";
import Swal from "sweetalert2";
import * as XLSX from "xlsx";
import activityLogService from "@services/activityLogService";

const today = () => new Date().toISOString().slice(0, 10);
const monthStart = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
};

export default function UserActivityAuditReport() {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ total: 0, current_page: 1, last_page: 1 });
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [modules, setModules] = useState([]);
  const [actions, setActions] = useState([]);
  const [filters, setFilters] = useState({
    from_date: monthStart(),
    to_date: today(),
    user_id: "",
    module: "",
    action: "",
    search: "",
    page: 1,
    per_page: 50,
  });

  useEffect(() => {
    activityLogService
      .filters()
      .then((d) => {
        setUsers(d.users || []);
        setModules(d.modules || []);
        setActions(d.actions || []);
      })
      .catch(() => {});
  }, []);

  const loadData = async (page = filters.page) => {
    setLoading(true);
    try {
      const params = Object.fromEntries(
        Object.entries({ ...filters, page }).filter(([, v]) => v !== "" && v != null)
      );
      const data = await activityLogService.list(params);
      setRows(data.data || []);
      setMeta(data.meta || { total: 0, current_page: 1, last_page: 1 });
      setFilters((f) => ({ ...f, page: data.meta?.current_page || page }));
    } catch (e) {
      Swal.fire({
        icon: "error",
        title: "Load failed",
        text: e.response?.data?.message || e.message,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const exportExcel = () => {
    if (!rows.length) return;
    const sheetRows = rows.map((r) => ({
      When: r.created_at,
      User: r.user_name,
      Role: r.user_role,
      Module: r.module,
      Action: r.action,
      Description: r.description,
      Path: r.path,
      Method: r.method,
      Status: r.status_code,
      IP: r.ip,
    }));
    const ws = XLSX.utils.json_to_sheet(sheetRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Activity");
    XLSX.writeFile(wb, `user-activity-audit-${filters.from_date}-to-${filters.to_date}.xlsx`);
  };

  return (
    <div className="p-4 sm:p-6 bg-gray-50 min-h-screen">
      <div className="mb-6 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-slate-800 rounded-lg">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">User Activity Audit Report</h1>
            <p className="text-gray-600 text-sm">
              Login, approvals, creates, updates, and deletes across the HR system.
            </p>
          </div>
        </div>
        <button
          onClick={exportExcel}
          className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold flex items-center gap-2"
        >
          <FileSpreadsheet className="w-4 h-4" /> Excel
        </button>
      </div>

      <div className="bg-white rounded-xl shadow border p-4 mb-4 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-7 gap-3">
        <input
          type="date"
          className="border rounded-lg px-3 py-2 text-sm"
          value={filters.from_date}
          onChange={(e) => setFilters({ ...filters, from_date: e.target.value })}
        />
        <input
          type="date"
          className="border rounded-lg px-3 py-2 text-sm"
          value={filters.to_date}
          onChange={(e) => setFilters({ ...filters, to_date: e.target.value })}
        />
        <select
          className="border rounded-lg px-3 py-2 text-sm"
          value={filters.user_id}
          onChange={(e) => setFilters({ ...filters, user_id: e.target.value })}
        >
          <option value="">All users</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
        <select
          className="border rounded-lg px-3 py-2 text-sm"
          value={filters.module}
          onChange={(e) => setFilters({ ...filters, module: e.target.value })}
        >
          <option value="">All modules</option>
          {modules.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
        <select
          className="border rounded-lg px-3 py-2 text-sm"
          value={filters.action}
          onChange={(e) => setFilters({ ...filters, action: e.target.value })}
        >
          <option value="">All actions</option>
          {actions.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Search user / IP / path"
          className="border rounded-lg px-3 py-2 text-sm"
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />
        <button
          onClick={() => loadData(1)}
          className="px-4 py-2 bg-slate-800 text-white rounded-lg text-sm font-semibold flex items-center justify-center gap-2"
        >
          <Search className="w-4 h-4" /> Search
        </button>
      </div>

      <div className="bg-white rounded-xl shadow border overflow-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-600">
            <tr>
              <th className="px-3 py-2">When</th>
              <th className="px-3 py-2">User</th>
              <th className="px-3 py-2">Module</th>
              <th className="px-3 py-2">Action</th>
              <th className="px-3 py-2">Description</th>
              <th className="px-3 py-2">HTTP</th>
              <th className="px-3 py-2">IP</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="px-3 py-8 text-center text-gray-500">
                  Loading…
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-3 py-8 text-center text-gray-500">
                  No activity for these filters.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id} className="border-t hover:bg-gray-50">
                  <td className="px-3 py-2 whitespace-nowrap">
                    {r.created_at ? new Date(r.created_at).toLocaleString() : ""}
                  </td>
                  <td className="px-3 py-2">
                    <div className="font-medium text-gray-900">{r.user_name || "—"}</div>
                    <div className="text-xs text-gray-500">{r.user_role || ""}</div>
                  </td>
                  <td className="px-3 py-2">{r.module}</td>
                  <td className="px-3 py-2">
                    <span className="inline-flex px-2 py-0.5 rounded-full bg-slate-100 text-slate-800 text-xs font-semibold">
                      {r.action}
                    </span>
                  </td>
                  <td className="px-3 py-2 max-w-md">
                    <div>{r.description}</div>
                    <div className="text-xs text-gray-400 truncate">
                      {r.method} {r.path}
                    </div>
                  </td>
                  <td className="px-3 py-2">{r.status_code || ""}</td>
                  <td className="px-3 py-2 whitespace-nowrap">{r.ip || ""}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex items-center justify-between text-sm text-gray-600">
        <span>
          {meta.total || 0} record{(meta.total || 0) === 1 ? "" : "s"}
        </span>
        <div className="flex gap-2">
          <button
            disabled={(meta.current_page || 1) <= 1 || loading}
            onClick={() => loadData((meta.current_page || 1) - 1)}
            className="px-3 py-1 border rounded disabled:opacity-40"
          >
            Prev
          </button>
          <span>
            Page {meta.current_page || 1} / {meta.last_page || 1}
          </span>
          <button
            disabled={(meta.current_page || 1) >= (meta.last_page || 1) || loading}
            onClick={() => loadData((meta.current_page || 1) + 1)}
            className="px-3 py-1 border rounded disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
