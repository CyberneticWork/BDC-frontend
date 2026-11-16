import { r as reactExports, c as fetchDeductions, f as fetchCompanies, y, g as getDepartments, j as jsxRuntimeExports, D as Download, U as Upload, P as Plus, S as Search, L as LoaderCircle, l as looksLikeSalaryAdvance, b as Pencil, T as Trash2, X, u as updateDeduction, d as createDeduction, e as deleteDeduction, h as downloadTemplate, i as importDeductions } from "./index-CRIOrKAD.js";
const emptyForm = () => ({
  deduction_code: "",
  deduction_name: "",
  description: "",
  company_id: "",
  department_id: "",
  amount: "",
  status: "active",
  deduct_from: "bonus"
});
function CreateNewDeduction() {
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
      const [list, companyList] = await Promise.all([fetchDeductions(), fetchCompanies()]);
      setRows(Array.isArray(list) ? list : []);
      setCompanies(companyList || []);
    } catch (err) {
      console.error(err);
      y.error("Failed to load deductions");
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
        const deps = await getDepartments(form.company_id);
        setDepartments(deps || []);
      } catch {
        setDepartments([]);
      }
    })();
  }, [form.company_id]);
  const filtered = reactExports.useMemo(() => {
    const term = search.trim().toLowerCase();
    return rows.filter((r) => {
      var _a;
      if (filterCompany && String(r.company_id) !== String(filterCompany)) return false;
      if (!term) return true;
      return String(r.deduction_code || "").toLowerCase().includes(term) || String(r.deduction_name || "").toLowerCase().includes(term) || String(((_a = r.company) == null ? void 0 : _a.name) || "").toLowerCase().includes(term);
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
      deduction_code: row.deduction_code || "",
      deduction_name: row.deduction_name || "",
      description: row.description || "",
      company_id: String(row.company_id || ""),
      department_id: row.department_id ? String(row.department_id) : "",
      amount: row.amount != null ? String(row.amount) : "",
      status: row.status || "active",
      deduct_from: row.deduct_from === "basic" ? "basic" : "bonus"
    });
    setErrors({});
    setModalOpen(true);
  };
  const validate = () => {
    const next = {};
    if (!editingId && !form.deduction_code.trim()) next.deduction_code = "Code is required";
    if (!form.deduction_name.trim()) next.deduction_name = "Name is required";
    if (!form.company_id) next.company_id = "Company is required";
    if (form.amount === "" || Number.isNaN(Number(form.amount)) || Number(form.amount) < 0) {
      next.amount = "Valid amount is required";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };
  const handleSave = async (e) => {
    var _a, _b, _c, _d;
    e.preventDefault();
    if (!validate()) return;
    const payload = {
      deduction_name: form.deduction_name.trim(),
      description: form.description || null,
      company_id: Number(form.company_id),
      department_id: form.department_id ? Number(form.department_id) : null,
      amount: Number(form.amount),
      status: form.status
    };
    if (looksLikeSalaryAdvance(form.deduction_name, form.deduction_code)) {
      payload.deduct_from = form.deduct_from === "basic" ? "basic" : "bonus";
    }
    if (!editingId) {
      payload.deduction_code = form.deduction_code.trim();
    }
    setSaving(true);
    try {
      if (editingId) {
        await updateDeduction(editingId, payload);
        y.success("Deduction updated");
      } else {
        await createDeduction(payload);
        y.success("Deduction predefined");
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      console.error(err);
      const apiErrors = (_b = (_a = err.response) == null ? void 0 : _a.data) == null ? void 0 : _b.errors;
      if (apiErrors) {
        setErrors(
          Object.fromEntries(
            Object.entries(apiErrors).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])
          )
        );
        y.error("Please fix validation errors");
      } else {
        y.error(((_d = (_c = err.response) == null ? void 0 : _c.data) == null ? void 0 : _d.message) || "Save failed");
      }
    } finally {
      setSaving(false);
    }
  };
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this predefined deduction?")) return;
    try {
      await deleteDeduction(id);
      y.success("Deleted");
      await load();
    } catch (err) {
      console.error(err);
      y.error("Delete failed");
    }
  };
  const handleDownloadTemplate = async () => {
    try {
      const res = await downloadTemplate();
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = "deductions_template.xlsx";
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      y.error("Template download failed");
    }
  };
  const handleImport = async (e) => {
    var _a;
    const file = (_a = e.target.files) == null ? void 0 : _a[0];
    if (!file) return;
    try {
      await importDeductions(file);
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
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-lg font-semibold text-slate-900", children: "Predefine Deductions" }),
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
              var _a;
              return (_a = fileRef.current) == null ? void 0 : _a.click();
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
            className: "inline-flex items-center gap-2 rounded-lg bg-rose-700 px-4 py-2 text-sm font-medium text-white hover:bg-rose-800",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "h-4 w-4" }),
              "New Deduction"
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
            className: "w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "select",
        {
          value: filterCompany,
          onChange: (e) => setFilterCompany(e.target.value),
          className: "rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-rose-500",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "All companies" }),
            companies.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: c.id, children: c.company_label || c.name }, c.id))
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto rounded-xl border border-slate-200", children: loading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex justify-center py-16", children: /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-6 w-6 animate-spin text-rose-700" }) }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "min-w-full text-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3", children: "Code" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3", children: "Name" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3", children: "Company" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3", children: "Department" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3", children: "Default amount" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3", children: "Deduct from" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3", children: "Status" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3", children: "Actions" })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("tbody", { children: [
        filtered.map((row) => {
          var _a, _b;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "border-t border-slate-100 hover:bg-rose-50/40", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 font-medium text-slate-900", children: row.deduction_code }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-slate-700", children: row.deduction_name }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-slate-600", children: ((_a = row.company) == null ? void 0 : _a.name) || "—" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-slate-600", children: ((_b = row.department) == null ? void 0 : _b.name) || "All" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 tabular-nums text-slate-800", children: Number(row.amount || 0).toFixed(2) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-slate-600", children: looksLikeSalaryAdvance(row.deduction_name, row.deduction_code) || row.deduct_from ? String(row.deduct_from || "").toLowerCase() === "basic" ? "Basic salary" : "Monthly bonus" : "—" }),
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
                  className: "rounded-lg p-1.5 text-rose-700 hover:bg-rose-50",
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
        filtered.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { colSpan: 8, className: "px-4 py-14 text-center text-slate-500", children: [
          "No predefined deductions yet. Click ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "New Deduction" }),
          " to start."
        ] }) })
      ] })
    ] }) }),
    modalOpen && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between border-b border-slate-100 px-5 py-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-lg font-semibold text-slate-900", children: editingId ? "Edit Deduction" : "Predefine Deduction" }),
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
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Code", error: errors.deduction_code, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              value: form.deduction_code,
              onChange: (e) => setForm((f) => ({ ...f, deduction_code: e.target.value })),
              disabled: !!editingId,
              className: "input",
              required: !editingId
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Name", error: errors.deduction_name, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              value: form.deduction_name,
              onChange: (e) => setForm((f) => ({ ...f, deduction_name: e.target.value })),
              className: "input",
              required: true
            }
          ) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Company", error: errors.company_id, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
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
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Default amount", error: errors.amount, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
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
        looksLikeSalaryAdvance(form.deduction_name, form.deduction_code) && /* @__PURE__ */ jsxRuntimeExports.jsxs("fieldset", { className: "rounded-xl border border-rose-100 bg-rose-50/60 px-3 py-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("legend", { className: "text-sm font-semibold text-slate-800 px-1", children: "Deduct salary advance from" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-500 mb-2", children: "Default only. Assign Deductions lets you pick Basic or Bonus per employee." }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-4 text-sm", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "inline-flex items-center gap-2 cursor-pointer", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "radio",
                  checked: form.deduct_from !== "basic",
                  onChange: () => setForm((f) => ({ ...f, deduct_from: "bonus" }))
                }
              ),
              "Monthly bonus (default)"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "inline-flex items-center gap-2 cursor-pointer", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "radio",
                  checked: form.deduct_from === "basic",
                  onChange: () => setForm((f) => ({ ...f, deduct_from: "basic" }))
                }
              ),
              "Basic salary"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Description", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          "textarea",
          {
            value: form.description,
            onChange: (e) => setForm((f) => ({ ...f, description: e.target.value })),
            className: "input min-h-[80px]",
            rows: 3
          }
        ) }),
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
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-800", children: [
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
              className: "inline-flex items-center gap-2 rounded-lg bg-rose-700 px-4 py-2 text-sm font-medium text-white hover:bg-rose-800 disabled:opacity-60",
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
          border-color: #be123c;
          box-shadow: 0 0 0 3px rgba(190, 18, 60, 0.12);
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
  CreateNewDeduction as default
};
