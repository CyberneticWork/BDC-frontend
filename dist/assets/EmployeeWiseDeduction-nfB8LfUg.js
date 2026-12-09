import { r as reactExports, k as listAssignedDeductions, y, f as fetchCompanies, c as fetchDeductions, j as jsxRuntimeExports, P as Plus, M as MONTHS, Y as YEARS, S as Search, L as LoaderCircle, E as EditableAmountCell, m as updateAssignedDeductionAmount, T as Trash2, n as AssignModal, o as assignDeduction, p as deleteAssignedDeduction } from "./index-QIAOuyso.js";
const currentYear = (/* @__PURE__ */ new Date()).getFullYear();
function normalizeDeductions(raw) {
  if (Array.isArray(raw)) return raw;
  if (Array.isArray(raw == null ? void 0 : raw.data)) return raw.data;
  return [];
}
function EmployeeWiseDeduction() {
  const [companies, setCompanies] = reactExports.useState([]);
  const [predefined, setPredefined] = reactExports.useState([]);
  const [assignments, setAssignments] = reactExports.useState([]);
  const [isLoading, setIsLoading] = reactExports.useState(false);
  const [showModal, setShowModal] = reactExports.useState(false);
  const [searchTerm, setSearchTerm] = reactExports.useState("");
  const [filterCompany, setFilterCompany] = reactExports.useState("");
  const [filterMonth, setFilterMonth] = reactExports.useState("");
  const [filterYear, setFilterYear] = reactExports.useState(String(currentYear));
  const [deletingId, setDeletingId] = reactExports.useState(null);
  const loadAssignments = reactExports.useCallback(async () => {
    setIsLoading(true);
    try {
      const params = {};
      if (filterCompany) params.company_id = filterCompany;
      if (filterMonth) params.month = filterMonth;
      if (filterYear) params.year = filterYear;
      setAssignments(await listAssignedDeductions(params));
    } catch (err) {
      console.error(err);
      y.error("Failed to load deduction assignments");
    } finally {
      setIsLoading(false);
    }
  }, [filterCompany, filterMonth, filterYear]);
  reactExports.useEffect(() => {
    (async () => {
      try {
        const [companyList, deductionList] = await Promise.all([
          fetchCompanies(),
          fetchDeductions()
        ]);
        setCompanies(companyList || []);
        setPredefined(
          normalizeDeductions(deductionList).filter((d) => d.status !== "inactive")
        );
      } catch (err) {
        console.error(err);
        y.error("Failed to load masters");
      }
    })();
  }, []);
  reactExports.useEffect(() => {
    loadAssignments();
  }, [loadAssignments]);
  const filtered = reactExports.useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return assignments;
    return assignments.filter(
      (r) => String(r.deduction_code || "").toLowerCase().includes(term) || String(r.deduction_name || "").toLowerCase().includes(term) || String(r.employee_name || "").toLowerCase().includes(term) || String(r.attendance_no || "").toLowerCase().includes(term)
    );
  }, [assignments, searchTerm]);
  const handleDelete = async (id) => {
    if (!window.confirm("Remove this deduction for this month?")) return;
    setDeletingId(id);
    try {
      await deleteAssignedDeduction(id);
      y.success("Assignment removed");
      await loadAssignments();
    } catch (err) {
      console.error(err);
      y.error("Failed to remove assignment");
    } finally {
      setDeletingId(null);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5 p-4 md:p-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-lg font-semibold text-slate-900", children: "Assign Deductions" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-sm text-slate-600", children: "Pick a predefined deduction and assign it to one employee. For salary advance, choose Basic or Bonus per employee." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => setShowModal(true),
          disabled: predefined.length === 0,
          className: "inline-flex items-center gap-2 rounded-lg bg-rose-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-50",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "h-4 w-4" }),
            "Assign Deduction"
          ]
        }
      )
    ] }),
    predefined.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900", children: [
      "No predefined deductions yet. Go to ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "1. Predefine" }),
      " and create one first."
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 gap-3 md:grid-cols-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "select",
        {
          value: filterCompany,
          onChange: (e) => setFilterCompany(e.target.value),
          className: "rounded-xl border border-slate-200 px-3 py-2.5 text-sm",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "All companies" }),
            companies.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: c.id, children: c.company_label || c.name }, c.id))
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "select",
        {
          value: filterMonth,
          onChange: (e) => setFilterMonth(e.target.value),
          className: "rounded-xl border border-slate-200 px-3 py-2.5 text-sm",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "All months" }),
            MONTHS.map((m) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: m.value, children: m.label }, m.value))
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "select",
        {
          value: filterYear,
          onChange: (e) => setFilterYear(e.target.value),
          className: "rounded-xl border border-slate-200 px-3 py-2.5 text-sm",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "All years" }),
            YEARS.map((y2) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: y2, children: y2 }, y2))
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            value: searchTerm,
            onChange: (e) => setSearchTerm(e.target.value),
            placeholder: "Search employee / deduction",
            className: "w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto rounded-xl border border-slate-200", children: isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex justify-center py-12", children: /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-6 w-6 animate-spin text-rose-700" }) }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "min-w-full text-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3", children: "Employee" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3", children: "Emp No" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3", children: "Deduction" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3", children: "Month" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3", children: "Amount" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3", children: "Deduct from" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3", children: "Action" })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("tbody", { children: [
        filtered.map((row) => {
          var _a;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "border-t border-slate-100 hover:bg-rose-50/30", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3", children: row.employee_name }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3", children: row.attendance_no }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-3", children: [
              row.deduction_code,
              " — ",
              row.deduction_name
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-3", children: [
              ((_a = MONTHS.find((m) => m.value === Number(row.month))) == null ? void 0 : _a.label) || row.month,
              "/",
              row.year
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 tabular-nums", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              EditableAmountCell,
              {
                value: row.amount,
                onSave: async (amt) => {
                  await updateAssignedDeductionAmount(row.id, amt);
                  y.success("Amount updated");
                  await loadAssignments();
                }
              }
            ) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-slate-600", children: String(row.deduct_from || "").toLowerCase() === "basic" ? "Basic salary" : String(row.deduct_from || "").toLowerCase() === "bonus" ? "Monthly bonus" : "—" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                disabled: deletingId === row.id,
                onClick: () => handleDelete(row.id),
                className: "inline-flex items-center gap-1 text-rose-600 hover:text-rose-700",
                children: [
                  deletingId === row.id ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "h-4 w-4" }),
                  "Remove"
                ]
              }
            ) })
          ] }, row.id);
        }),
        filtered.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("td", { colSpan: 7, className: "px-4 py-12 text-center text-slate-500", children: "No assignments for this filter. Click Assign Deduction to add." }) })
      ] })
    ] }) }),
    showModal && /* @__PURE__ */ jsxRuntimeExports.jsx(
      AssignModal,
      {
        companies,
        predefined,
        accent: "rose",
        title: "Assign Deduction",
        itemLabel: "Deduction",
        idKey: "deduction_id",
        codeKey: "deduction_code",
        nameKey: "deduction_name",
        onClose: () => setShowModal(false),
        onAssign: assignDeduction,
        onSuccess: async () => {
          setShowModal(false);
          await loadAssignments();
        }
      }
    )
  ] });
}
export {
  EmployeeWiseDeduction as default
};
