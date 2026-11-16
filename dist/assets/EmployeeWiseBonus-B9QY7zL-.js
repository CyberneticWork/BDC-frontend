import { q as axios, r as reactExports, y, j as jsxRuntimeExports, P as Plus, S as Search, L as LoaderCircle, B as isValid, C as parseISO, G as format, w as PenLine, T as Trash2, H as employeeService, X, x as DatePickerInput } from "./index-CRIOrKAD.js";
function getAll() {
  return new Promise(async (resolve, reject) => {
    try {
      const res = await axios.get("/employee-wise-bonus");
      if (!res || res.status !== 200) throw new Error("Something went wrong!");
      resolve(res.data);
    } catch (err) {
      reject(err);
    }
  });
}
function createOne(data) {
  return new Promise(async (resolve, reject) => {
    try {
      const res = await axios.post("/employee-wise-bonus", data, {
        headers: { "Content-Type": "application/json" }
      });
      if (!res || res.status !== 200 && res.status !== 201) throw new Error("Something went wrong!");
      resolve(res.data.data);
    } catch (err) {
      reject(err);
    }
  });
}
function updateOne(id, data) {
  return new Promise(async (resolve, reject) => {
    try {
      const res = await axios.put(`/employee-wise-bonus/${id}`, data, {
        headers: { "Content-Type": "application/json" }
      });
      if (!res || res.status !== 200 && res.status !== 201) throw new Error("Something went wrong!");
      resolve(res.data.data);
    } catch (err) {
      reject(err);
    }
  });
}
function deleteOne(id) {
  return new Promise(async (resolve, reject) => {
    try {
      const res = await axios.delete(`/employee-wise-bonus/${id}`);
      if (!res || res.status !== 200) throw new Error("Something went wrong!");
      resolve(res.data.message);
    } catch (err) {
      reject(err);
    }
  });
}
function EmployeeWiseBonus() {
  const [data, setData] = reactExports.useState([]);
  const [searchTerm, setSearchTerm] = reactExports.useState("");
  const [isLoading, setIsLoading] = reactExports.useState(false);
  const [createFormVisible, setCreateFormVisible] = reactExports.useState(false);
  const [selectedRecord, setSelectedRecord] = reactExports.useState(null);
  const [selectedForDelete, setSelectedForDelete] = reactExports.useState(null);
  const filteredData = reactExports.useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return data;
    return data.filter(
      (rec) => rec.bonus_code.includes(searchTerm) || rec.bonus_name.includes(searchTerm) || rec.employee_name.includes(searchTerm)
    );
  }, [data, searchTerm]);
  reactExports.useEffect(() => {
    fetchData();
  }, []);
  reactExports.useEffect(() => {
    console.log(selectedRecord);
  }, [selectedRecord]);
  const fetchData = reactExports.useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getAll();
      setData(res);
    } catch (err) {
      console.error(err);
      y.error(err instanceof Error ? err.message : "An unknown error occurred!");
    } finally {
      setIsLoading(false);
    }
  }, []);
  const createBonusRecord = reactExports.useCallback(async (data2, onFinished) => {
    try {
      const res = await createOne(data2);
      setData((prev) => [...prev, res]);
      y.success("Bonus record created successfully.");
    } catch (err) {
      console.error(err);
      y.error(err instanceof Error ? err.message : "An unknown error occurred!");
    } finally {
      onFinished.apply(null, []);
    }
  }, []);
  const updateBonusRecord = reactExports.useCallback(async (id, data2, onFinished) => {
    try {
      const res = await updateOne(id, data2);
      console.log(res);
      setData(
        (prev) => prev.map((rec) => rec.id === id ? { ...rec, ...res } : rec)
      );
      y.success("Bonus record updated successfully.");
      setSelectedRecord(null);
    } catch (err) {
      console.error(err);
      y.error(err instanceof Error ? err.message : "An unknown error occurred!");
    } finally {
      onFinished.apply(null, []);
    }
  }, []);
  const deleteBonusRecord = reactExports.useCallback(async (onFinished) => {
    try {
      const res = await deleteOne(selectedForDelete.id);
      setData((prev) => prev.filter((rec) => rec.id !== selectedForDelete.id));
      y.success(res);
    } catch (err) {
      console.error(err);
      y.error(err instanceof Error ? err.message : "An unknonw error occurred!");
    } finally {
      setSelectedForDelete(null);
      onFinished.apply(null, []);
    }
  }, [selectedForDelete]);
  const handleAddNewBonusClick = reactExports.useCallback(() => {
    setCreateFormVisible(true);
  }, []);
  const handleEditClick = reactExports.useCallback((rec) => {
    if (!rec) return;
    setSelectedRecord(rec);
  }, []);
  const handleDeleteClick = reactExports.useCallback((rec) => {
    if (!rec) return;
    setSelectedForDelete(rec);
  }, []);
  function CreateFormModal({ onSubmit, onClose }) {
    const [isProcessing, setIsProcessing] = reactExports.useState(false);
    const [employee, setEmployee] = reactExports.useState(null);
    const [form, setForm] = reactExports.useState({
      bonus_code: "",
      bonus_name: "",
      bonus_description: "",
      amount: 0,
      date: new Date(Date.now()),
      is_annual: false,
      payment_months: []
    });
    const monthOptions = [
      { value: 1, label: "January" },
      { value: 2, label: "February" },
      { value: 3, label: "March" },
      { value: 4, label: "April" },
      { value: 5, label: "May" },
      { value: 6, label: "June" },
      { value: 7, label: "July" },
      { value: 8, label: "August" },
      { value: 9, label: "September" },
      { value: 10, label: "October" },
      { value: 11, label: "November" },
      { value: 12, label: "December" }
    ];
    const togglePaymentMonth = (month) => {
      setForm((prev) => {
        const months = prev.payment_months.includes(month) ? prev.payment_months.filter((m) => m !== month) : [...prev.payment_months, month];
        return { ...prev, payment_months: months.sort((a, b) => a - b) };
      });
    };
    const employee_attendance_id_ref = reactExports.useRef(null);
    const handleSearchEmployeeClick = reactExports.useCallback(() => {
      if (!employee_attendance_id_ref.current) {
        y.error("An unknown error occurred!");
        return;
      }
      const employee_attendance_id = employee_attendance_id_ref.current.value;
      if (!employee_attendance_id || employee_attendance_id.length < 1) {
        y.error("Invalid attendance id!");
        return;
      }
      fetchEmployeeByAttendanceId(employee_attendance_id);
    }, [employee_attendance_id_ref]);
    const fetchEmployeeByAttendanceId = reactExports.useCallback(async (employee_attendance_id) => {
      setIsProcessing(true);
      try {
        const res = await employeeService.searchByAttendanceNo(employee_attendance_id);
        if (!res || Object.keys(res).length < 1) {
          y.error("Employee not found!");
          return;
        }
        setEmployee(res);
      } catch (err) {
        console.error(err);
        y.error(err instanceof Error ? err.message : "An unknown error occurred!");
      } finally {
        setIsProcessing(false);
      }
    }, []);
    const updateForm = reactExports.useCallback((name, value) => {
      setForm((prev) => ({ ...prev, [name]: value }));
    }, []);
    const handleSubmit = reactExports.useCallback(() => {
      setIsProcessing(true);
      const payload = {
        employee_id: employee.id,
        ...form,
        amount: Number(form.amount),
        is_annual: !!form.is_annual,
        payment_months: form.is_annual ? form.payment_months : null
      };
      onSubmit == null ? void 0 : onSubmit.apply(this, [payload, () => setIsProcessing(false)]);
    }, [form, employee]);
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 backdrop-blur-sm bg-opacity-50 flex items-center justify-center z-50 p-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center p-6 border-b border-gray-100", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-xl font-bold text-gray-900", children: "Add New Bonus" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-gray-600 text-sm mt-1", children: "Create a new Bonus entry" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: onClose,
            className: "p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-all",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { size: 20 })
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-6 space-y-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-blue-100 rounded-lg", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex justify-start px-2 pt-2", children: /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Employee Details" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-12 sm:grid-cols-12 gap-4 p-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "col-span-10", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                ref: employee_attendance_id_ref,
                type: "text",
                className: `w-full px-4 py-3 border "border-gray-200" rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`,
                placeholder: "Enter employee id"
              }
            ) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "col-span-2 flex justify-end", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                className: "p-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 disabled:from-gray-300 disabled:to-gray-300 disabled:cursor-not-allowed transition-all font-medium shadow-lg disabled:shadow-none flex items-center gap-2",
                onClick: handleSearchEmployeeClick,
                disabled: isProcessing,
                children: isProcessing ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "animate-spin h-4 w-4" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "text-white w-5 h-5" })
              }
            ) })
          ] }),
          employee && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 p-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "col-span-1 flex flex-col", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Full Name" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Attendance No" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "NIC" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "EPF No" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "col-span-1 flex flex-col", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: employee == null ? void 0 : employee.full_name }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: employee == null ? void 0 : employee.attendance_employee_no }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: employee == null ? void 0 : employee.nic }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: employee == null ? void 0 : employee.epf })
            ] })
          ] })
        ] }),
        employee && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Bonus Code *" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "text",
                value: form.bonus_code,
                onChange: (e) => updateForm("bonus_code", e.target.value),
                className: `w-full px-4 py-3 border "border-gray-200" rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`,
                placeholder: "Enter Bonus code"
              }
            )
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Bonus Name *" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "text",
                value: form.bonus_name,
                onChange: (e) => updateForm("bonus_name", e.target.value),
                className: `w-full px-4 py-3 border "border-gray-200" rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`,
                placeholder: "Enter Bonus name",
                required: true
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Bonus Description" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "text",
                value: form.bonus_description,
                onChange: (e) => updateForm("bonus_description", e.target.value),
                className: `w-full px-4 py-3 border "border-gray-200" rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`,
                placeholder: "Enter Bonus description"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Date Configuration *" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              DatePickerInput,
              {
                value: form.date,
                onChange: (e) => updateForm("date", e.target.value),
                className: `w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus-border-transparent transition-all`,
                required: true
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Amount *" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "number",
                value: form.amount,
                onChange: (e) => updateForm("amount", e.target.value),
                className: `w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus-border-transparent transition-all`,
                placeholder: "Enter Bonus amount",
                required: true
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "checkbox",
                id: "is_annual_create",
                checked: form.is_annual,
                onChange: (e) => updateForm("is_annual", e.target.checked)
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "is_annual_create", className: "text-sm font-medium text-gray-700", children: "Annual bonus (paid in selected months only)" })
          ] }),
          form.is_annual && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Payment Months" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 gap-2", children: monthOptions.map(({ value, label }) => /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 text-sm", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "checkbox",
                  checked: form.payment_months.includes(value),
                  onChange: () => togglePaymentMonth(value)
                }
              ),
              label
            ] }, value)) })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-end gap-3 p-6 border-t border-gray-100 bg-gray-50", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: onClose,
            className: "px-6 py-3 text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all font-medium",
            disabled: isProcessing,
            children: "Cancel"
          }
        ),
        employee && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: handleSubmit,
            disabled: isProcessing,
            className: "px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 disabled:from-gray-300 disabled:to-gray-300 disabled:cursor-not-allowed transition-all font-medium shadow-lg disabled:shadow-none flex items-center gap-2",
            children: isProcessing ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "animate-spin h-4 w-4" }),
              "Processing..."
            ] }) : "Add Bonus"
          }
        )
      ] })
    ] }) });
  }
  function UpdateFormModal({ selectedRecord: selectedRecord2, setSelectedRecord: setSelectedRecord2, onSubmit, onClose }) {
    const [isProcessing, setIsProcessing] = reactExports.useState(false);
    const monthOptions = [
      { value: 1, label: "January" },
      { value: 2, label: "February" },
      { value: 3, label: "March" },
      { value: 4, label: "April" },
      { value: 5, label: "May" },
      { value: 6, label: "June" },
      { value: 7, label: "July" },
      { value: 8, label: "August" },
      { value: 9, label: "September" },
      { value: 10, label: "October" },
      { value: 11, label: "November" },
      { value: 12, label: "December" }
    ];
    const paymentMonths = Array.isArray(selectedRecord2.payment_months) ? selectedRecord2.payment_months : typeof selectedRecord2.payment_months === "string" ? JSON.parse(selectedRecord2.payment_months || "[]") : [];
    const updateForm = reactExports.useCallback((name, value) => {
      setSelectedRecord2((prev) => ({ ...prev, [name]: value }));
    }, []);
    const togglePaymentMonth = (month) => {
      setSelectedRecord2((prev) => {
        const current = Array.isArray(prev.payment_months) ? prev.payment_months : paymentMonths;
        const months = current.includes(month) ? current.filter((m) => m !== month) : [...current, month];
        return { ...prev, payment_months: months.sort((a, b) => a - b) };
      });
    };
    const handleSubmit = reactExports.useCallback(() => {
      setIsProcessing(true);
      const payload = {
        employee_id: selectedRecord2.employee_id,
        bonus_name: selectedRecord2.bonus_name,
        bonus_description: selectedRecord2.bonus_description,
        amount: Number(selectedRecord2.amount),
        status: selectedRecord2.status,
        date: selectedRecord2.date,
        is_annual: !!selectedRecord2.is_annual,
        payment_months: selectedRecord2.is_annual ? selectedRecord2.payment_months || paymentMonths : null
      };
      onSubmit == null ? void 0 : onSubmit.apply(this, [selectedRecord2.id, payload, () => setIsProcessing(false)]);
    }, [selectedRecord2, paymentMonths]);
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 backdrop-blur-sm bg-opacity-50 flex items-center justify-center z-50 p-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center p-6 border-b border-gray-100", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-xl font-bold text-gray-900", children: "Update Bonus" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-gray-600 text-sm mt-1", children: "Update an existing Bonus entry" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: onClose,
            className: "p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-all",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { size: 20 })
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-6 space-y-6", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Bonus Code *" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "text",
              value: selectedRecord2.bonus_code,
              onChange: (e) => updateForm("bonus_code", e.target.value),
              className: `w-full px-4 py-3 border "border-gray-200" rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`,
              placeholder: "Enter Bonus code"
            }
          )
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Bonus Name *" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "text",
              value: selectedRecord2.bonus_name,
              onChange: (e) => updateForm("bonus_name", e.target.value),
              className: `w-full px-4 py-3 border "border-gray-200" rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`,
              placeholder: "Enter Bonus name",
              required: true
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Bonus Description" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "text",
              value: selectedRecord2.bonus_description,
              onChange: (e) => updateForm("bonus_description", e.target.value),
              className: `w-full px-4 py-3 border "border-gray-200" rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`,
              placeholder: "Enter Bonus description"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Date Configuration *" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            DatePickerInput,
            {
              value: selectedRecord2.date,
              onChange: (e) => updateForm("date", e.target.value),
              className: `w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus-border-transparent transition-all`,
              required: true
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Amount *" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "number",
              value: selectedRecord2.amount,
              onChange: (e) => updateForm("amount", e.target.value),
              className: `w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus-border-transparent transition-all`,
              placeholder: "Enter Bonus amount",
              required: true
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Status *" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "select",
            {
              className: `w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus-border-transparent transition-all`,
              value: selectedRecord2.status,
              onChange: (e) => updateForm("status", e.target.value),
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "active", children: "Active" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "inactive", children: "Inactive" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "checkbox",
              id: "is_annual_update",
              checked: !!selectedRecord2.is_annual,
              onChange: (e) => updateForm("is_annual", e.target.checked)
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "is_annual_update", className: "text-sm font-medium text-gray-700", children: "Annual bonus" })
        ] }),
        selectedRecord2.is_annual && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Payment Months" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 gap-2", children: monthOptions.map(({ value, label }) => /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 text-sm", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "checkbox",
                checked: (selectedRecord2.payment_months || paymentMonths).includes(value),
                onChange: () => togglePaymentMonth(value)
              }
            ),
            label
          ] }, value)) })
        ] })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-end gap-3 p-6 border-t border-gray-100 bg-gray-50", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: onClose,
            className: "px-6 py-3 text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all font-medium",
            disabled: isProcessing,
            children: "Cancel"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: handleSubmit,
            disabled: isProcessing,
            className: "px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 disabled:from-gray-300 disabled:to-gray-300 disabled:cursor-not-allowed transition-all font-medium shadow-lg disabled:shadow-none flex items-center gap-2",
            children: isProcessing ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "animate-spin h-4 w-4" }),
              "Processing..."
            ] }) : "Update Bonus"
          }
        )
      ] })
    ] }) });
  }
  function DeleteFormModal({ onSubmit, onClose }) {
    const [isProcessing, setIsProcessing] = reactExports.useState(false);
    const handleCloseClick = reactExports.useCallback(() => {
      onClose == null ? void 0 : onClose.apply(null, []);
    }, []);
    const handleSubmit = reactExports.useCallback(() => {
      setIsProcessing(true);
      onSubmit == null ? void 0 : onSubmit.apply(null, [() => setIsProcessing(false)]);
    }, []);
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 backdrop-blur-sm bg-opacity-50 flex items-center justify-center z-50 p-4", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-6 text-center", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-8 h-8 text-red-600" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-lg font-bold text-gray-900 mb-2", children: "Delete Bonus" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-gray-600 mb-6", children: "Are you sure you want to delete this record? This action cannot be undone." }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-center gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: handleCloseClick,
            className: "px-6 py-3 text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all font-medium",
            disabled: isProcessing,
            children: "Cancel"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: handleSubmit,
            disabled: isProcessing,
            className: "px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl hover:from-red-700 hover:to-red-800 disabled:from-gray-300 disabled:to-gray-300 transition-all font-medium shadow-lg disabled:shadow-none flex items-center gap-2",
            children: isProcessing ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "animate-spin h-4 w-4" }),
              "Deleting..."
            ] }) : "Delete"
          }
        )
      ] })
    ] }) }) });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full flex flex-col flex-1 overflow-hidden", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mb-8 shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col sm:flex-row sm:items-center sm:justify-end gap-4", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col sm:flex-row gap-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "button",
      {
        onClick: handleAddNewBonusClick,
        className: "flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { size: 20 }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-medium", children: "Add New Bonus" })
        ]
      }
    ) }) }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-white rounded-2xl shadow-sm border border-gray-100 mb-6 shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-6", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col sm:flex-row gap-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative flex-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "input",
        {
          type: "text",
          placeholder: "Search Bonuss by name or code...",
          value: searchTerm,
          onChange: (e) => setSearchTerm(e.target.value),
          className: "w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
        }
      )
    ] }) }) }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col flex-1 overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-auto flex-1 current-scrollbar", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full min-w-[1000px] table-auto border-collapse", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "bg-gradient-to-r from-gray-50 to-gray-100 sticky top-0 z-10 shadow-[inset_0_-1px_0_rgba(0,0,0,0.05)]", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left py-4 px-6 font-semibold text-gray-700", children: "Code" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left py-4 px-6 font-semibold text-gray-700", children: "Bonus Name" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left py-4 px-6 font-semibold text-gray-700 hidden lg:table-cell", children: "Employee ID" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left py-4 px-6 font-semibold text-gray-700 hidden lg:table-cell", children: "Employee Name" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left py-4 px-6 font-semibold text-gray-700 hidden sm:table-cell", children: "Amount" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left py-4 px-6 font-semibold text-gray-700 hidden sm:table-cell", children: "Date" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left py-4 px-6 font-semibold text-gray-700 hidden lg:table-cell", children: "Status" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-right py-4 px-6 font-semibold text-gray-700", children: "Actions" })
      ] }) }),
      isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("td", { colSpan: "8", className: "py-24", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center justify-center gap-3 w-full", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "animate-spin h-10 w-10 text-blue-600 stroke-[2.5]" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-slate-500 animate-pulse", children: "Loading Bonus records..." })
      ] }) }) }) }) : /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { className: "divide-y divide-gray-100", children: filteredData.length < 1 ? /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("td", { colSpan: "11", className: "text-center py-12", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-4 bg-gray-100 rounded-full", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "w-8 h-8 text-gray-400" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-gray-500 font-medium", children: "No Bonuss found" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-gray-400 text-sm", children: "Try adjusting your search criteria" })
      ] }) }) }) : filteredData.map((rec) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "hover:bg-gray-50 transition-colors", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-4 px-6", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-blue-600 font-bold text-sm", children: rec.bonus_code }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-4 px-6 font-medium text-gray-900", children: rec.bonus_name }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-4 px-6 hidden lg:table-cell text-gray-600", children: rec.employee_id }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-4 px-6 hidden lg:table-cell text-gray-600", children: rec.employee_name || "—" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "py-4 px-6 hidden sm:table-cell text-gray-900 font-semibold", children: [
          "LKR ",
          parseFloat(rec.amount).toFixed(2)
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-4 px-6 hidden sm:table-cell text-gray-500", children: rec.date && isValid(parseISO(String(rec.date).slice(0, 10))) ? format(parseISO(String(rec.date).slice(0, 10)), "yyyy-MM-dd") : "—" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-4 px-6 hidden lg:table-cell", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize border ${rec.status === "active" ? "bg-green-50 text-green-700 border-green-200" : "bg-gray-50 text-gray-700 border-gray-200"}`, children: rec.status || "Active" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-4 px-6 text-right", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-end gap-2", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-end gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: () => handleEditClick(rec),
              className: "p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all",
              title: "Edit Bonus",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(PenLine, { size: 16 })
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: () => handleDeleteClick(rec),
              className: "p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all",
              title: "Delete Bonus",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { size: 16 })
            }
          )
        ] }) }) })
      ] }, rec.id)) })
    ] }) }) }),
    createFormVisible && /* @__PURE__ */ jsxRuntimeExports.jsx(
      CreateFormModal,
      {
        onClose: () => setCreateFormVisible(false),
        onSubmit: (data2, onFinished) => createBonusRecord(data2, onFinished)
      }
    ),
    selectedRecord && /* @__PURE__ */ jsxRuntimeExports.jsx(
      UpdateFormModal,
      {
        selectedRecord,
        setSelectedRecord,
        onClose: () => setSelectedRecord(null),
        onSubmit: (id, data2, onFinished) => updateBonusRecord(id, data2, onFinished)
      }
    ),
    selectedForDelete && /* @__PURE__ */ jsxRuntimeExports.jsx(
      DeleteFormModal,
      {
        onClose: () => setSelectedForDelete(null),
        onSubmit: deleteBonusRecord
      }
    )
  ] });
}
const EmployeeWiseBonus_default = reactExports.memo(EmployeeWiseBonus);
export {
  EmployeeWiseBonus_default as default
};
