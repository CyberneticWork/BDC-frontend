import { r as reactExports, A as AllowancesService, f as fetchCompanies, y, a as fetchDepartmentsById, j as jsxRuntimeExports, D as Download, U as Upload, P as Plus, S as Search, L as LoaderCircle, b as Pencil, T as Trash2, X } from "./index-B1fj_CRD.js";
const emptyForm = () => ({
  allowance_code: "",
  allowance_name: "",
  company_id: "",
  department_id: "",
  amount: "",
  category: "other",
  status: "active"
});
const CATEGORIES = ["travel", "bonus", "monthly_bonus", "performance", "health", "other"];
function CreateNewAllowance() {
  var _a, _b, _c, _d;
  const [rows, setRows] = reactExports.useState([]);
  const [companies, setCompanies] = reactExports.useState([]);
  const [departments, setDepartments] = reactExports.useState([]);
  const [loading, setLoading] = reactExports.useState(true);
  const [saving, setSaving] = reactExports.useState(false);
  const [search, setSearch] = reactExports.useState("");
  const [filterCompany, setFilterCompany] = reactExports.useState("");
  const [modalOpen, setModalOpen] = reactExports.useState(false);
  const [editingId, setEditingId] = reactExports.useState(null);
  const [form, setForm] = reactExports.useState(emptyForm());
  const [errors, setErrors] = reactExports.useState({});
  const fileRef = reactExports.useRef(null);
  const load = reactExports.useCallback(async () => {
    setLoading(true);
    try {
      const [list, companyList] = await Promise.all([
        AllowancesService.getAllAllowances(),
        fetchCompanies()
      ]);
      setRows(list || []);
      setCompanies(companyList || []);
    } catch (err) {
      console.error(err);
      y.error("Failed to load allowances");
    } finally {
      setLoading(false);
    }
  }, []);
  reactExports.useEffect(() => {
    load();
  }, [load]);
  reactExports.useEffect(() => {
    if (!form.company_id) {
      setDepartments([]);
      return;
    }
    (async () => {
      try {
        const deps = await fetchDepartmentsById(form.company_id);
        setDepartments(deps || []);
      } catch {
        setDepartments([]);
      }
    })();
  }, [form.company_id]);
  const filtered = reactExports.useMemo(() => {
    const term = search.trim().toLowerCase();
    return rows.filter((r) => {
      var _a2;
      if (filterCompany && String(r.company_id) !== String(filterCompany)) return false;
      if (!term) return true;
      return String(r.allowance_code || "").toLowerCase().includes(term) || String(r.allowance_name || "").toLowerCase().includes(term) || String(((_a2 = r.company) == null ? void 0 : _a2.name) || "").toLowerCase().includes(term);
    });
  }, [rows, search, filterCompany]);
  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm());
    setErrors({});
    setModalOpen(true);
  };
  const openEdit = (row) => {
    setEditingId(row.id);
    setForm({
      allowance_code: row.allowance_code || "",
      allowance_name: row.allowance_name || "",
      company_id: String(row.company_id || ""),
      department_id: row.department_id ? String(row.department_id) : "",
      amount: row.amount != null ? String(row.amount) : "",
      category: row.category || "other",
      status: row.status || "active"
    });
    setErrors({});
    setModalOpen(true);
  };
  const validate = () => {
    const next = {};
    if (!form.allowance_code.trim()) next.allowance_code = "Code is required";
    if (!form.allowance_name.trim()) next.allowance_name = "Name is required";
    if (!form.company_id) next.company_id = "Company is required";
    if (form.amount === "" || Number.isNaN(Number(form.amount)) || Number(form.amount) < 0) {
      next.amount = "Valid amount is required";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };
  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const payload = {
      allowance_code: form.allowance_code.trim(),
      allowance_name: form.allowance_name.trim(),
      company_id: Number(form.company_id),
      department_id: form.department_id ? Number(form.department_id) : null,
      amount: Number(form.amount),
      category: form.category || "other",
      status: form.status
    };
    setSaving(true);
    try {
      if (editingId) {
        await AllowancesService.updateAllowance(editingId, payload);
        y.success("Allowance updated");
      } else {
        await AllowancesService.createAllowance(payload);
        y.success("Allowance predefined");
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      console.error(err);
      if (typeof err === "object" && err !== null) {
        setErrors(err);
        y.error("Please fix validation errors");
      } else {
        y.error("Save failed");
      }
    } finally {
      setSaving(false);
    }
  };
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this predefined allowance?")) return;
    try {
      await AllowancesService.deleteAllowance(id);
      y.success("Deleted");
      await load();
    } catch (err) {
      console.error(err);
      y.error("Delete failed");
    }
  };
  const handleDownloadTemplate = async () => {
    try {
      const res = await AllowancesService.downloadTemplate();
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = "allowances_template.xlsx";
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      y.error("Template download failed");
    }
  };
  const handleImport = async (e) => {
    var _a2;
    const file = (_a2 = e.target.files) == null ? void 0 : _a2[0];
    if (!file) return;
    try {
      await AllowancesService.importAllowances(file);
      y.success("Import complete");
      await load();
    } catch (err) {
      console.error(err);
      y.error((err == null ? void 0 : err.message) || "Import failed");
    } finally {
      e.target.value = "";
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5 p-4 md:p-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-lg font-semibold text-slate-900", children: "Predefine Allowances" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-sm text-slate-600", children: "Create the catalog only. Fixed or Variable is chosen later when you assign." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: handleDownloadTemplate,
            className: "inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "h-4 w-4" }),
              "Template"
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => {
              var _a2;
              return (_a2 = fileRef.current) == null ? void 0 : _a2.click();
            },
            className: "inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Upload, { className: "h-4 w-4" }),
              "Import"
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("input", { ref: fileRef, type: "file", accept: ".xlsx,.xls", className: "hidden", onChange: handleImport }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: openCreate,
            className: "inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "h-4 w-4" }),
              "New Allowance"
            ]
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 gap-3 md:grid-cols-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative md:col-span-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            value: search,
            onChange: (e) => setSearch(e.target.value),
            placeholder: "Search code, name, company…",
            className: "w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "select",
        {
          value: filterCompany,
          onChange: (e) => setFilterCompany(e.target.value),
          className: "rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-500",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "All companies" }),
            companies.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: c.id, children: c.company_label || c.name }, c.id))
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto rounded-xl border border-slate-200", children: loading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex justify-center py-16", children: /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-6 w-6 animate-spin text-teal-700" }) }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "min-w-full text-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3", children: "Code" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3", children: "Name" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3", children: "Company" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3", children: "Department" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3", children: "Default amount" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3", children: "Status" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3", children: "Actions" })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("tbody", { children: [
        filtered.map((row) => {
          var _a2, _b2;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "border-t border-slate-100 hover:bg-teal-50/40", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 font-medium text-slate-900", children: row.allowance_code }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-slate-700", children: row.allowance_name }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-slate-600", children: ((_a2 = row.company) == null ? void 0 : _a2.name) || "—" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-slate-600", children: ((_b2 = row.department) == null ? void 0 : _b2.name) || "All" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 tabular-nums text-slate-800", children: Number(row.amount || 0).toFixed(2) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                className: `inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${row.status === "active" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`,
                children: row.status
              }
            ) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => openEdit(row),
                  className: "rounded-lg p-1.5 text-teal-700 hover:bg-teal-50",
                  title: "Edit",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { className: "h-4 w-4" })
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => handleDelete(row.id),
                  className: "rounded-lg p-1.5 text-rose-600 hover:bg-rose-50",
                  title: "Delete",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "h-4 w-4" })
                }
              )
            ] }) })
          ] }, row.id);
        }),
        filtered.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { colSpan: 7, className: "px-4 py-14 text-center text-slate-500", children: [
          "No predefined allowances yet. Click ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "New Allowance" }),
          " to start."
        ] }) })
      ] })
    ] }) }),
    modalOpen && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between border-b border-slate-100 px-5 py-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-lg font-semibold text-slate-900", children: editingId ? "Edit Allowance" : "Predefine Allowance" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setModalOpen(false),
            className: "rounded-lg p-1 hover:bg-slate-100",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "h-5 w-5" })
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleSave, className: "space-y-4 p-5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Code", error: ((_a = errors.allowance_code) == null ? void 0 : _a[0]) || errors.allowance_code, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              value: form.allowance_code,
              onChange: (e) => setForm((f) => ({ ...f, allowance_code: e.target.value })),
              disabled: !!editingId,
              className: "input",
              required: true
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Name", error: ((_b = errors.allowance_name) == null ? void 0 : _b[0]) || errors.allowance_name, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              value: form.allowance_name,
              onChange: (e) => setForm((f) => ({ ...f, allowance_name: e.target.value })),
              className: "input",
              required: true
            }
          ) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Company", error: ((_c = errors.company_id) == null ? void 0 : _c[0]) || errors.company_id, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "select",
          {
            value: form.company_id,
            onChange: (e) => setForm((f) => ({ ...f, company_id: e.target.value, department_id: "" })),
            className: "input",
            required: true,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "Select company" }),
              companies.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: c.id, children: c.company_label || c.name }, c.id))
            ]
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Department (optional)", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "select",
          {
            value: form.department_id,
            onChange: (e) => setForm((f) => ({ ...f, department_id: e.target.value })),
            className: "input",
            disabled: !form.company_id,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "All departments" }),
              departments.map((d) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: d.id, children: d.name }, d.id))
            ]
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Default amount", error: ((_d = errors.amount) == null ? void 0 : _d[0]) || errors.amount, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "number",
              min: "0",
              step: "0.01",
              value: form.amount,
              onChange: (e) => setForm((f) => ({ ...f, amount: e.target.value })),
              className: "input",
              required: true
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Category", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "select",
            {
              value: form.category,
              onChange: (e) => setForm((f) => ({ ...f, category: e.target.value })),
              className: "input",
              children: CATEGORIES.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: c, children: c }, c))
            }
          ) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Status", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "select",
          {
            value: form.status,
            onChange: (e) => setForm((f) => ({ ...f, status: e.target.value })),
            className: "input",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "active", children: "Active" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "inactive", children: "Inactive" })
            ]
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "rounded-lg bg-teal-50 px-3 py-2 text-xs text-teal-800", children: [
          "Fixed / Variable and apply months are set in the ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "Assign" }),
          " step — not here."
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-end gap-2 pt-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => setModalOpen(false),
              className: "rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100",
              children: "Cancel"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "submit",
              disabled: saving,
              className: "inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60",
              children: [
                saving && /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }),
                editingId ? "Update" : "Save"
              ]
            }
          )
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("style", { children: `
        .input {
          width: 100%;
          border-radius: 0.75rem;
          border: 1px solid #e2e8f0;
          padding: 0.625rem 0.75rem;
          font-size: 0.875rem;
          outline: none;
        }
        .input:focus {
          border-color: #0f766e;
          box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.12);
        }
        .input:disabled {
          background: #f8fafc;
          color: #64748b;
        }
      ` })
  ] });
}
function Field({ label, error, children }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "mb-1 block text-sm font-medium text-slate-700", children: label }),
    children,
    error && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-xs text-rose-600", children: error })
  ] });
}
export {
  CreateNewAllowance as default
};
