import { q as axios, r as reactExports, f as fetchCompanies, s as fetchDepartments, j as jsxRuntimeExports, L as LoaderCircle, F as FileText, P as Plus, U as Upload, D as Download, t as Users, v as Settings, S as Search, w as PenLine, T as Trash2, X, x as DatePickerInput, z as Swal } from "./index-CRIOrKAD.js";
const getAllBonuses = async () => {
  try {
    const response = await axios.get(`/bonuses`);
    return response.data.data;
  } catch (error) {
    console.error("Error fetching bonuses:", error);
    throw error;
  }
};
const createBonus = async (bonusData) => {
  var _a, _b;
  try {
    const response = await axios.post(`/bonuses`, bonusData);
    return response.data.data;
  } catch (error) {
    console.error("Error creating bonus:", error);
    throw ((_b = (_a = error.response) == null ? void 0 : _a.data) == null ? void 0 : _b.errors) || error.message;
  }
};
const updateBonus = async (id, bonusData) => {
  var _a, _b;
  try {
    const response = await axios.put(`/bonuses/${id}`, bonusData);
    return response.data.data;
  } catch (error) {
    console.error("Error updating bonus:", error);
    throw ((_b = (_a = error.response) == null ? void 0 : _a.data) == null ? void 0 : _b.errors) || error.message;
  }
};
const deleteBonus = async (id) => {
  try {
    await axios.delete(`/bonuses/${id}`);
  } catch (error) {
    console.error("Error deleting bonus:", error);
    throw error;
  }
};
const getBonusesByCompanyOrDepartment = async (companyId, departmentId) => {
  var _a;
  try {
    const response = await axios.get(`/bonuses/by-company-or-department`, {
      params: { company_id: companyId, department_id: departmentId }
    });
    return response.data.data;
  } catch (error) {
    if (((_a = error.response) == null ? void 0 : _a.status) === 404) {
      return [];
    }
    throw error;
  }
};
const downloadTemplate = async () => {
  try {
    const response = await axios.get(`/bonuses/template/download`, {
      responseType: "blob"
    });
    return response;
  } catch (error) {
    console.error("Error downloading template:", error);
    throw error;
  }
};
const importBonuses = async (file) => {
  var _a;
  try {
    const formData = new FormData();
    formData.append("file", file);
    const response = await axios.post(`/bonuses/import`, formData, {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    });
    return response.data;
  } catch (error) {
    console.error("Error importing bonuses:", error);
    throw ((_a = error.response) == null ? void 0 : _a.data) || error.message;
  }
};
const BonusService = {
  getAllBonuses,
  createBonus,
  updateBonus,
  deleteBonus,
  getBonusesByCompanyOrDepartment,
  downloadTemplate,
  importBonuses
};
const CreateNewBonus = () => {
  const [companies, setCompanies] = reactExports.useState([]);
  const [departments, setDepartments] = reactExports.useState([]);
  const [filteredDepartments, setFilteredDepartments] = reactExports.useState([]);
  const [selectedCompany, setSelectedCompany] = reactExports.useState("all");
  const [bonuses, setBonuses] = reactExports.useState([]);
  const [isLoading, setIsLoading] = reactExports.useState(true);
  const [error, setError] = reactExports.useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = reactExports.useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = reactExports.useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = reactExports.useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = reactExports.useState(false);
  const [searchTerm, setSearchTerm] = reactExports.useState("");
  const [selectedBonus, setSelectedBonus] = reactExports.useState(null);
  const [isProcessing, setIsProcessing] = reactExports.useState(false);
  const [importFile, setImportFile] = reactExports.useState(null);
  const [importErrors, setImportErrors] = reactExports.useState([]);
  const [isDownloadingTemplate, setIsDownloadingTemplate] = reactExports.useState(false);
  const getToday = () => {
    const today = /* @__PURE__ */ new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };
  const [editBonus, setEditBonus] = reactExports.useState({
    id: null,
    bonus_code: "",
    bonus_name: "",
    company_id: "",
    amount: "",
    department_id: "",
    status: "active",
    bonus_type: "fixed",
    fixed_date: "",
    variable_from: "",
    variable_to: "",
    is_annual: false,
    payment_months: []
  });
  const [newBonus, setNewBonus] = reactExports.useState({
    bonus_code: "",
    bonus_name: "",
    company_id: "",
    department_id: "",
    amount: "",
    status: "active",
    bonus_type: "fixed",
    fixed_date: getToday(),
    variable_from: "",
    variable_to: "",
    is_annual: true,
    payment_months: []
  });
  const [formErrors, setFormErrors] = reactExports.useState({
    add: {},
    edit: {}
  });
  const statuses = ["active", "inactive"];
  const bonusTypes = ["fixed", "variable"];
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
  const togglePaymentMonth = (formSetter, current, monthValue) => {
    const months = current.payment_months || [];
    const next = months.includes(monthValue) ? months.filter((m) => m !== monthValue) : [...months, monthValue];
    formSetter((prev) => ({ ...prev, payment_months: next.sort((a, b) => a - b) }));
  };
  const formatDateForInput = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };
  const showSuccessAlert = (message) => {
    Swal.fire({
      title: "Success!",
      text: message,
      icon: "success",
      confirmButtonText: "OK",
      customClass: {
        confirmButton: "bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg"
      }
    });
  };
  const showErrorAlert = (message) => {
    Swal.fire({
      title: "Error!",
      text: message,
      icon: "error",
      confirmButtonText: "OK",
      customClass: {
        confirmButton: "bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
      }
    });
  };
  reactExports.useEffect(() => {
    fetchData();
    getToday();
  }, []);
  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [bonusesRes, comp, depts] = await Promise.all([
        BonusService.getAllBonuses(),
        fetchCompanies(),
        fetchDepartments()
      ]);
      setBonuses(bonusesRes);
      setCompanies(comp);
      setDepartments(depts);
      if (comp.length > 0 && !newBonus.company_id) {
        setNewBonus((prev) => ({
          ...prev,
          company_id: comp[0].id,
          department_id: ""
        }));
        const defaultCompanyDepts = depts.filter(
          (dept) => dept.company_id === comp[0].id
        );
        setFilteredDepartments(defaultCompanyDepts);
      }
      if (selectedCompany !== "all" && !comp.some((c) => c.id == selectedCompany)) {
        setSelectedCompany("all");
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setError(err.message || "Failed to fetch data");
      showErrorAlert(err.message || "Failed to fetch data");
    } finally {
      setIsLoading(false);
    }
  };
  reactExports.useEffect(() => {
    if (newBonus.company_id) {
      const filtered = departments.filter(
        (dept) => dept.company_id == newBonus.company_id
      );
      setFilteredDepartments(filtered);
      if (newBonus.department_id && !filtered.some((dept) => dept.id == newBonus.department_id)) {
        setNewBonus((prev) => ({ ...prev, department_id: "" }));
      }
    }
  }, [newBonus.company_id, departments]);
  reactExports.useEffect(() => {
    if (editBonus.company_id) {
      const filtered = departments.filter(
        (dept) => dept.company_id == editBonus.company_id
      );
      if (editBonus.department_id && !filtered.some((dept) => dept.id == editBonus.department_id)) {
        setEditBonus((prev) => ({ ...prev, department_id: "" }));
      }
    }
  }, [editBonus.company_id, departments]);
  const filteredBonuses = bonuses.filter((bonus) => {
    const matchesCompany = selectedCompany === "all" || bonus.company_id == selectedCompany;
    const matchesSearch = (bonus.bonus_name || "").toLowerCase().includes(searchTerm.toLowerCase()) || (bonus.bonus_code || "").toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCompany && matchesSearch;
  });
  const handleDownloadTemplate = async () => {
    setIsDownloadingTemplate(true);
    try {
      const response = await BonusService.downloadTemplate();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "bonuses_template.xlsx");
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      showSuccessAlert("Template downloaded successfully!");
    } catch (error2) {
      showErrorAlert(error2.message || "Failed to download template");
    } finally {
      setIsDownloadingTemplate(false);
    }
  };
  const handleFileChange = (e) => {
    setImportFile(e.target.files[0]);
    setImportErrors([]);
  };
  const handleImportSubmit = async () => {
    if (!importFile) {
      showErrorAlert("Please select a file to import");
      return;
    }
    setIsProcessing(true);
    setImportErrors([]);
    try {
      const response = await BonusService.importBonuses(importFile);
      showSuccessAlert(response.message || "Bonuses imported successfully!");
      setIsImportModalOpen(false);
      setImportFile(null);
      fetchData();
    } catch (error2) {
      console.error("Import error:", error2);
      let errorMessage = "There were errors in your import file:";
      let errorsToDisplay = [];
      if (error2.message && error2.message.includes("Row")) {
        const rowErrors = error2.message.split("\n");
        errorsToDisplay = rowErrors;
        errorMessage += "\n\n" + rowErrors.map((e) => `• ${e}`).join("\n");
      } else {
        const msg = error2.message || "Import failed";
        errorsToDisplay = [msg];
        errorMessage += `

• ${msg}`;
      }
      setImportErrors(errorsToDisplay);
      showErrorAlert(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };
  const handleAddBonus = async () => {
    var _a, _b, _c;
    setIsProcessing(true);
    setFormErrors((prev) => ({ ...prev, add: {} }));
    try {
      const errors = {};
      if (!newBonus.bonus_code.trim()) errors.bonus_code = ["Bonus code is required"];
      if (!newBonus.bonus_name.trim()) errors.bonus_name = ["Bonus name is required"];
      if (!newBonus.company_id) errors.company_id = ["Company is required"];
      if (newBonus.is_annual && (!newBonus.payment_months || newBonus.payment_months.length === 0)) {
        errors.payment_months = ["Select at least one payment month for annual bonus"];
      }
      if (newBonus.amount === "" || isNaN(newBonus.amount) || Number(newBonus.amount) < 0) {
        errors.amount = ["Amount must be a valid number and >= 0"];
      }
      if (newBonus.bonus_type === "fixed") {
        if (!newBonus.fixed_date) errors.fixed_date = ["Fixed date is required"];
      } else {
        if (!newBonus.variable_from) errors.variable_from = ["Start date is required"];
        if (!newBonus.variable_to) errors.variable_to = ["End date is required"];
        if (newBonus.variable_from && newBonus.variable_to && new Date(newBonus.variable_from) > new Date(newBonus.variable_to)) {
          errors.variable_to = ["End date must be after start date"];
        }
      }
      if (Object.keys(errors).length > 0) {
        setFormErrors((prev) => ({ ...prev, add: errors }));
        setIsProcessing(false);
        return;
      }
      const response = await BonusService.createBonus(newBonus);
      const selectedCompanyObj = companies.find((c) => c.id == newBonus.company_id);
      const selectedDepartment = departments.find((d) => d.id == newBonus.department_id);
      setBonuses((prev) => [
        ...prev,
        {
          ...response,
          company: selectedCompanyObj ? { id: selectedCompanyObj.id, name: selectedCompanyObj.name } : null,
          department: selectedDepartment ? { id: selectedDepartment.id, name: selectedDepartment.name } : null
        }
      ]);
      setNewBonus({
        bonus_code: "",
        bonus_name: "",
        company_id: ((_a = companies[0]) == null ? void 0 : _a.id) || "",
        department_id: "",
        status: "active",
        bonus_type: "fixed",
        amount: "",
        fixed_date: getToday(),
        variable_from: "",
        variable_to: ""
      });
      setIsAddModalOpen(false);
      showSuccessAlert("Bonus created successfully!");
    } catch (error2) {
      console.error("Add error:", error2);
      if ((_c = (_b = error2.response) == null ? void 0 : _b.data) == null ? void 0 : _c.errors) {
        setFormErrors((prev) => ({ ...prev, add: error2.response.data.errors }));
      } else {
        showErrorAlert(error2.message || "Failed to create bonus");
      }
    } finally {
      setIsProcessing(false);
    }
  };
  const handleEditBonus = async () => {
    var _a, _b;
    setIsProcessing(true);
    setFormErrors((prev) => ({ ...prev, edit: {} }));
    try {
      const errors = {};
      if (!editBonus.bonus_code.trim()) errors.bonus_code = ["Bonus code is required"];
      if (!editBonus.bonus_name.trim()) errors.bonus_name = ["Bonus name is required"];
      if (!editBonus.company_id) errors.company_id = ["Company is required"];
      if (editBonus.amount === "" || isNaN(editBonus.amount) || Number(editBonus.amount) < 0) {
        errors.amount = ["Amount must be a valid number and >= 0"];
      }
      if (editBonus.bonus_type === "fixed") {
        if (!editBonus.fixed_date) errors.fixed_date = ["Fixed date is required"];
      } else {
        if (!editBonus.variable_from) errors.variable_from = ["Start date is required"];
        if (!editBonus.variable_to) errors.variable_to = ["End date is required"];
        if (editBonus.variable_from && editBonus.variable_to && new Date(editBonus.variable_from) > new Date(editBonus.variable_to)) {
          errors.variable_to = ["End date must be after start date"];
        }
      }
      if (Object.keys(errors).length > 0) {
        setFormErrors((prev) => ({ ...prev, edit: errors }));
        setIsProcessing(false);
        return;
      }
      const selectedCompanyObj = companies.find((c) => c.id == editBonus.company_id);
      const selectedDepartment = departments.find((d) => d.id == editBonus.department_id);
      const response = await BonusService.updateBonus(editBonus.id, editBonus);
      setBonuses(
        (prev) => prev.map((item) => {
          if (item.id === editBonus.id) {
            return {
              ...response,
              company: selectedCompanyObj ? { id: selectedCompanyObj.id, name: selectedCompanyObj.name } : null,
              department: selectedDepartment ? { id: selectedDepartment.id, name: selectedDepartment.name } : null
            };
          }
          return item;
        })
      );
      setIsEditModalOpen(false);
      showSuccessAlert("Bonus updated successfully!");
    } catch (error2) {
      console.error("Update error:", error2);
      if ((_b = (_a = error2.response) == null ? void 0 : _a.data) == null ? void 0 : _b.errors) {
        setFormErrors((prev) => ({ ...prev, edit: error2.response.data.errors }));
      } else {
        showErrorAlert(error2.message || "Failed to update bonus");
      }
    } finally {
      setIsProcessing(false);
    }
  };
  const handleDeleteBonus = async () => {
    setIsProcessing(true);
    try {
      await BonusService.deleteBonus(selectedBonus.id);
      setBonuses((prev) => prev.filter((item) => item.id !== selectedBonus.id));
      setIsDeleteModalOpen(false);
      showSuccessAlert("Bonus deleted successfully!");
    } catch (error2) {
      showErrorAlert(error2.message || "Failed to delete bonus");
    } finally {
      setIsProcessing(false);
    }
  };
  const openEditModal = (bonus) => {
    const formattedBonus = {
      ...bonus,
      department_id: bonus.department_id || "",
      amount: bonus.amount || "",
      // Ensure amount is passed to edit form
      fixed_date: formatDateForInput(bonus.fixed_date),
      variable_from: formatDateForInput(bonus.variable_from),
      variable_to: formatDateForInput(bonus.variable_to)
    };
    setEditBonus(formattedBonus);
    setIsEditModalOpen(true);
  };
  const openDeleteModal = (bonus) => {
    setSelectedBonus(bonus);
    setIsDeleteModalOpen(true);
  };
  const handleInputChange = (field, value) => {
    setNewBonus((prev) => ({ ...prev, [field]: value }));
  };
  const handleEditInputChange = (field, value) => {
    setEditBonus((prev) => ({ ...prev, [field]: value }));
  };
  const closeAddModal = () => {
    var _a;
    setIsAddModalOpen(false);
    setNewBonus({
      bonus_code: "",
      bonus_name: "",
      company_id: ((_a = companies[0]) == null ? void 0 : _a.id) || "",
      department_id: "",
      amount: "",
      status: "active",
      bonus_type: "fixed",
      fixed_date: getToday(),
      variable_from: "",
      variable_to: ""
    });
    setFormErrors((prev) => ({ ...prev, add: {} }));
  };
  const closeEditModal = () => {
    var _a;
    setIsEditModalOpen(false);
    setEditBonus({
      id: null,
      bonus_code: "",
      bonus_name: "",
      amount: "",
      company_id: ((_a = companies[0]) == null ? void 0 : _a.id) || "",
      department_id: "",
      status: "active",
      bonus_type: "fixed",
      fixed_date: getToday(),
      variable_from: "",
      variable_to: ""
    });
    setFormErrors((prev) => ({ ...prev, edit: {} }));
  };
  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setSelectedBonus(null);
  };
  const getStatusColor = (status) => {
    return status === "active" ? "bg-green-100 text-green-800 border-green-200" : "bg-gray-100 text-gray-600 border-gray-200";
  };
  if (isLoading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex justify-center items-center h-screen", children: /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "animate-spin h-12 w-12 text-blue-500" }) });
  }
  if (error) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex justify-center items-center h-screen", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "Error: " }),
      " ",
      error
    ] }) });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 md:p-8", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-7xl mx-auto", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mb-8", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "text-2xl sm:text-3xl font-bold text-gray-900 flex items-center gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-2 bg-blue-500 rounded-lg", children: /* @__PURE__ */ jsxRuntimeExports.jsx(FileText, { className: "w-6 h-6 text-white" }) }),
            "Bonus Management"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-gray-600 mt-2", children: "Manage and organize employee bonuses" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              onClick: () => setIsAddModalOpen(true),
              className: "flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { size: 20 }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-medium", children: "Add New Bonus" })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              onClick: () => setIsImportModalOpen(true),
              className: "flex items-center justify-center gap-2 bg-gradient-to-r from-green-600 to-green-700 text-white px-6 py-3 rounded-xl hover:from-green-700 hover:to-green-800 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Upload, { size: 20 }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-medium", children: "Import Bonuses" })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: handleDownloadTemplate,
              disabled: isDownloadingTemplate,
              className: "flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white px-6 py-3 rounded-xl hover:from-purple-700 hover:to-purple-800 disabled:from-gray-300 disabled:to-gray-300 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5",
              children: isDownloadingTemplate ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "animate-spin h-5 w-5" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-medium", children: "Downloading..." })
              ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { size: 20 }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-medium", children: "Export Bonus Template" })
              ] })
            }
          )
        ] })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-gray-600", children: "Total Bonuses" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-2xl font-bold text-gray-900", children: bonuses.length })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-3 bg-blue-100 rounded-xl", children: /* @__PURE__ */ jsxRuntimeExports.jsx(FileText, { className: "w-6 h-6 text-blue-600" }) })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-gray-600", children: "Active" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-2xl font-bold text-green-600", children: bonuses.filter((a) => a.status === "active").length })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-3 bg-green-100 rounded-xl", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Users, { className: "w-6 h-6 text-green-600" }) })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-gray-600", children: "Inactive" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-2xl font-bold text-gray-500", children: bonuses.filter((a) => a.status === "inactive").length })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-3 bg-gray-100 rounded-xl", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Settings, { className: "w-6 h-6 text-gray-500" }) })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-gray-600", children: "Bonus Types" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-2xl font-bold text-purple-600", children: bonusTypes.length })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-3 bg-purple-100 rounded-xl", children: /* @__PURE__ */ jsxRuntimeExports.jsx(FileText, { className: "w-6 h-6 text-purple-600" }) })
        ] }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-white rounded-2xl shadow-sm border border-gray-100 mb-8", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-6", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col sm:flex-row gap-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative flex-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "text",
            placeholder: "Search bonuses by name or code...",
            value: searchTerm,
            onChange: (e) => setSearchTerm(e.target.value),
            className: "w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          }
        )
      ] }) }) }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col sm:flex-row gap-4 mb-6", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Company" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "select",
          {
            value: selectedCompany,
            onChange: (e) => setSelectedCompany(e.target.value),
            className: "w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "all", children: "All Companies" }),
              companies.map((company) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: company.id, children: company.company_label || company.display_name || company.name }, company.id))
            ]
          }
        )
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "bg-gradient-to-r from-gray-50 to-gray-100", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left py-4 px-6 font-semibold text-gray-700", children: "Code" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left py-4 px-6 font-semibold text-gray-700", children: "Bonus Name" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left py-4 px-6 font-semibold text-gray-700 hidden lg:table-cell", children: "Company" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left py-4 px-6 font-semibold text-gray-700 hidden lg:table-cell", children: "Department" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left py-4 px-6 font-semibold text-gray-700 hidden sm:table-cell", children: "Amount" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left py-4 px-6 font-semibold text-gray-700 hidden lg:table-cell", children: "Type" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left py-4 px-6 font-semibold text-gray-700 hidden sm:table-cell", children: "Fixed Date" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left py-4 px-6 font-semibold text-gray-700 hidden sm:table-cell", children: "Start Date" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left py-4 px-6 font-semibold text-gray-700 hidden sm:table-cell", children: "End Date" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left py-4 px-6 font-semibold text-gray-700 hidden lg:table-cell", children: "Status" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-right py-4 px-6 font-semibold text-gray-700", children: "Actions" })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { className: "divide-y divide-gray-100", children: filteredBonuses.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("td", { colSpan: "11", className: "text-center py-12", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-4 bg-gray-100 rounded-full", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "w-8 h-8 text-gray-400" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-gray-500 font-medium", children: "No bonuses found" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-gray-400 text-sm", children: "Try adjusting your search criteria" })
        ] }) }) }) : filteredBonuses.map((bonus) => {
          var _a, _b, _c, _d;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "hover:bg-gray-50 transition-colors", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-4 px-6", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-20 h-20 rounded-xl flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-blue-600 font-bold text-sm", children: bonus.bonus_code }) }) }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-4 px-6", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-medium text-gray-900", children: bonus.bonus_name }) }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-4 px-6 hidden sm:table-cell", children: ((_a = bonus.company) == null ? void 0 : _a.name) || "Unknown Company" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-4 px-6 hidden lg:table-cell", children: ((_b = bonus.department) == null ? void 0 : _b.name) || "—" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "py-4 px-6 hidden lg:table-cell", children: [
              "LKR ",
              parseFloat(bonus.amount || 0).toFixed(2)
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-4 px-6 hidden lg:table-cell", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                className: `inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${bonus.bonus_type === "fixed" ? "bg-purple-100 text-purple-800 border-purple-200" : "bg-orange-100 text-orange-800 border-orange-200"}`,
                children: bonus.bonus_type
              }
            ) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-4 px-6 hidden sm:table-cell", children: bonus.bonus_type === "fixed" ? formatDateForInput(bonus.fixed_date) : "-" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-4 px-6 hidden sm:table-cell", children: bonus.bonus_type === "variable" ? formatDateForInput(bonus.variable_from) : "-" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-4 px-6 hidden sm:table-cell", children: bonus.bonus_type === "variable" ? formatDateForInput(bonus.variable_to) : "-" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-4 px-6 hidden lg:table-cell", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                className: `inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                  bonus.status
                )}`,
                children: ((_c = bonus.status) == null ? void 0 : _c.charAt(0).toUpperCase()) + ((_d = bonus.status) == null ? void 0 : _d.slice(1))
              }
            ) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-4 px-6", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-end gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  onClick: () => openEditModal(bonus),
                  className: "p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all",
                  title: "Edit Bonus",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(PenLine, { size: 16 })
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  onClick: () => openDeleteModal(bonus),
                  className: "p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all",
                  title: "Delete Bonus",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { size: 16 })
                }
              )
            ] }) })
          ] }, bonus.id);
        }) })
      ] }) }) })
    ] }),
    isAddModalOpen && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 backdrop-blur-sm bg-opacity-50 flex items-center justify-center z-50 p-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center p-6 border-b border-gray-100", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-xl font-bold text-gray-900", children: "Add New Bonus" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-gray-600 text-sm mt-1", children: "Create a new bonus entry" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: closeAddModal,
            className: "p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-all",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { size: 20 })
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-6 space-y-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Bonus Code" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "text",
                value: newBonus.bonus_code,
                onChange: (e) => handleInputChange("bonus_code", e.target.value),
                className: `w-full px-4 py-3 border ${formErrors.add.bonus_code ? "border-red-500" : "border-gray-200"} rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`,
                placeholder: "Enter bonus code"
              }
            ),
            formErrors.add.bonus_code && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-sm text-red-600", children: formErrors.add.bonus_code[0] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Status *" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "select",
              {
                value: newBonus.status,
                onChange: (e) => handleInputChange("status", e.target.value),
                className: "w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all",
                children: statuses.map((status) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: status, children: status.charAt(0).toUpperCase() + status.slice(1) }, status))
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Bonus Name *" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "text",
              value: newBonus.bonus_name,
              onChange: (e) => handleInputChange("bonus_name", e.target.value),
              className: `w-full px-4 py-3 border ${formErrors.add.bonus_name ? "border-red-500" : "border-gray-200"} rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`,
              placeholder: "Enter bonus name"
            }
          ),
          formErrors.add.bonus_name && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-sm text-red-600", children: formErrors.add.bonus_name[0] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Amount *" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "number",
              step: "0.01",
              min: "0",
              value: newBonus.amount,
              onChange: (e) => handleInputChange("amount", e.target.value),
              className: `w-full px-4 py-3 border ${formErrors.add.amount ? "border-red-500" : "border-gray-200"} rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus-border-transparent transition-all`,
              placeholder: "Enter annual bonus amount (employee-wise override in salary process)"
            }
          ),
          formErrors.add.amount && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-sm text-red-600", children: formErrors.add.amount[0] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "checkbox",
              id: "new-is-annual",
              checked: !!newBonus.is_annual,
              onChange: (e) => handleInputChange("is_annual", e.target.checked)
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "new-is-annual", className: "text-sm font-semibold text-gray-700", children: "Annual Bonus (paid in selected months only)" })
        ] }),
        newBonus.is_annual && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Payment Months *" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 sm:grid-cols-3 gap-2", children: monthOptions.map((m) => /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 text-sm", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "checkbox",
                checked: (newBonus.payment_months || []).includes(m.value),
                onChange: () => togglePaymentMonth(setNewBonus, newBonus, m.value)
              }
            ),
            m.label
          ] }, m.value)) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Bonus Type *" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "select",
            {
              value: newBonus.bonus_type,
              onChange: (e) => handleInputChange("bonus_type", e.target.value),
              className: "w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all",
              children: bonusTypes.map((type) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: type, children: type.charAt(0).toUpperCase() + type.slice(1) }, type))
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Date Configuration *" }),
          newBonus.bonus_type === "fixed" ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Fixed Date" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              DatePickerInput,
              {
                value: newBonus.fixed_date,
                onChange: (e) => handleInputChange("fixed_date", e.target.value),
                className: `w-full px-4 py-3 border ${formErrors.add.fixed_date ? "border-red-500" : "border-gray-200"} rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus-border-transparent transition-all`,
                required: true
              }
            ),
            formErrors.add.fixed_date && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-sm text-red-600", children: formErrors.add.fixed_date[0] })
          ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "From Date" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "date",
                  value: newBonus.variable_from,
                  onChange: (e) => handleInputChange("variable_from", e.target.value),
                  className: `w-full px-4 py-3 border ${formErrors.add.variable_from ? "border-red-500" : "border-gray-200"} rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus-border-transparent transition-all`,
                  required: true
                }
              ),
              formErrors.add.variable_from && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-sm text-red-600", children: formErrors.add.variable_from[0] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "To Date" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "date",
                  value: newBonus.variable_to,
                  onChange: (e) => handleInputChange("variable_to", e.target.value),
                  className: `w-full px-4 py-3 border ${formErrors.add.variable_to ? "border-red-500" : "border-gray-200"} rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus-border-transparent transition-all`,
                  required: true,
                  min: newBonus.variable_from
                }
              ),
              formErrors.add.variable_to && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-sm text-red-600", children: formErrors.add.variable_to[0] })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Company *" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "select",
            {
              value: newBonus.company_id,
              onChange: (e) => handleInputChange("company_id", e.target.value),
              className: `w-full px-4 py-3 border ${formErrors.add.company_id ? "border-red-500" : "border-gray-200"} rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus-border-transparent transition-all`,
              children: companies.map((company) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: company.id, children: company.name }, company.id))
            }
          ),
          formErrors.add.company_id && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-sm text-red-600", children: formErrors.add.company_id[0] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Department" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "select",
            {
              value: newBonus.department_id,
              onChange: (e) => handleInputChange("department_id", e.target.value),
              className: `w-full px-4 py-3 border ${formErrors.add.department_id ? "border-red-500" : "border-gray-200"} rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus-border-transparent transition-all`,
              disabled: !newBonus.company_id || filteredDepartments.length === 0,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "None / Select Department" }),
                filteredDepartments.map((department) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: department.id, children: department.name }, department.id))
              ]
            }
          ),
          newBonus.company_id && filteredDepartments.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-sm text-gray-500", children: "No departments available for selected company" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-end gap-3 p-6 border-t border-gray-100 bg-gray-50", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: closeAddModal,
            className: "px-6 py-3 text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all font-medium",
            disabled: isProcessing,
            children: "Cancel"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: handleAddBonus,
            disabled: isProcessing,
            className: "px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 disabled:from-gray-300 disabled:to-gray-300 disabled:cursor-not-allowed transition-all font-medium shadow-lg disabled:shadow-none flex items-center gap-2",
            children: isProcessing ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "animate-spin h-4 w-4" }),
              "Processing..."
            ] }) : "Add Bonus"
          }
        )
      ] })
    ] }) }),
    isEditModalOpen && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 backdrop-blur-sm bg-opacity-50 flex items-center justify-center z-50 p-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center p-6 border-b border-gray-100", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-xl font-bold text-gray-900", children: "Edit Bonus" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-gray-600 text-sm mt-1", children: "Modify bonus details" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: closeEditModal,
            className: "p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-all",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { size: 20 })
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-6 space-y-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Bonus Code" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full px-4 py-3 bg-gray-100 rounded-xl", children: editBonus.bonus_code })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Status *" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "select",
              {
                value: editBonus.status,
                onChange: (e) => handleEditInputChange("status", e.target.value),
                className: "w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus-border-transparent transition-all",
                children: statuses.map((status) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: status, children: status.charAt(0).toUpperCase() + status.slice(1) }, status))
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Bonus Name *" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "text",
              value: editBonus.bonus_name,
              onChange: (e) => handleEditInputChange("bonus_name", e.target.value),
              className: `w-full px-4 py-3 border ${formErrors.edit.bonus_name ? "border-red-500" : "border-gray-200"} rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus-border-transparent transition-all`,
              placeholder: "Enter bonus name"
            }
          ),
          formErrors.edit.bonus_name && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-sm text-red-600", children: formErrors.edit.bonus_name[0] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Amount *" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "number",
              step: "0.01",
              min: "0",
              value: editBonus.amount,
              onChange: (e) => handleEditInputChange("amount", e.target.value),
              className: `w-full px-4 py-3 border ${formErrors.edit.amount ? "border-red-500" : "border-gray-200"} rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus-border-transparent transition-all`,
              placeholder: "Enter bonus amount"
            }
          ),
          formErrors.edit.amount && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-sm text-red-600", children: formErrors.edit.amount[0] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Bonus Type *" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "select",
            {
              value: editBonus.bonus_type,
              onChange: (e) => handleEditInputChange("bonus_type", e.target.value),
              className: "w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus-border-transparent transition-all",
              children: bonusTypes.map((type) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: type, children: type.charAt(0).toUpperCase() + type.slice(1) }, type))
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Date Configuration *" }),
            editBonus.bonus_type === "fixed" ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Fixed Date" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "date",
                  value: editBonus.fixed_date || "",
                  onChange: (e) => handleEditInputChange("fixed_date", e.target.value),
                  className: `w-full px-4 py-3 border ${formErrors.edit.fixed_date ? "border-red-500" : "border-gray-200"} rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus-border-transparent transition-all`,
                  required: true
                }
              ),
              formErrors.edit.fixed_date && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-sm text-red-600", children: formErrors.edit.fixed_date[0] })
            ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "From Date" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "date",
                    value: editBonus.variable_from || "",
                    onChange: (e) => handleEditInputChange("variable_from", e.target.value),
                    className: `w-full px-4 py-3 border ${formErrors.edit.variable_from ? "border-red-500" : "border-gray-200"} rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus-border-transparent transition-all`,
                    required: true
                  }
                ),
                formErrors.edit.variable_from && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-sm text-red-600", children: formErrors.edit.variable_from[0] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "To Date" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "date",
                    value: editBonus.variable_to || "",
                    onChange: (e) => handleEditInputChange("variable_to", e.target.value),
                    className: `w-full px-4 py-3 border ${formErrors.edit.variable_to ? "border-red-500" : "border-gray-200"} rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus-border-transparent transition-all`,
                    required: true,
                    min: editBonus.variable_from
                  }
                ),
                formErrors.edit.variable_to && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-sm text-red-600", children: formErrors.edit.variable_to[0] })
              ] })
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-end gap-3 p-6 border-t border-gray-100 bg-gray-50", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: closeEditModal,
            className: "px-6 py-3 text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all font-medium",
            disabled: isProcessing,
            children: "Cancel"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: handleEditBonus,
            disabled: isProcessing,
            className: "px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl hover:from-green-700 hover:to-green-800 disabled:from-gray-300 disabled:to-gray-300 disabled:cursor-not-allowed transition-all font-medium shadow-lg disabled:shadow-none flex items-center gap-2",
            children: isProcessing ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "animate-spin h-4 w-4" }),
              "Processing..."
            ] }) : "Update Bonus"
          }
        )
      ] })
    ] }) }),
    isDeleteModalOpen && selectedBonus && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 backdrop-blur-sm bg-opacity-50 flex items-center justify-center z-50 p-4", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-6 text-center", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-8 h-8 text-red-600" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-lg font-bold text-gray-900 mb-2", children: "Delete Bonus" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-gray-600 mb-6", children: [
        "Are you sure you want to delete the bonus",
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-semibold text-gray-900", children: [
          ' "',
          selectedBonus.bonus_name,
          '"'
        ] }),
        "? This action cannot be undone."
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-center gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: closeDeleteModal,
            className: "px-6 py-3 text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all font-medium",
            disabled: isProcessing,
            children: "Cancel"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: handleDeleteBonus,
            disabled: isProcessing,
            className: "px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl hover:from-red-700 hover:to-red-800 disabled:from-gray-300 disabled:to-gray-300 transition-all font-medium shadow-lg disabled:shadow-none flex items-center gap-2",
            children: isProcessing ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "animate-spin h-4 w-4" }),
              "Deleting..."
            ] }) : "Delete"
          }
        )
      ] })
    ] }) }) }),
    isImportModalOpen && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 backdrop-blur-sm bg-opacity-50 flex items-center justify-center z-50 p-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center p-6 border-b border-gray-100", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-xl font-bold text-gray-900", children: "Import Bonuses" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-gray-600 text-sm mt-1", children: "Upload an Excel file to import multiple bonuses" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: () => {
              setIsImportModalOpen(false);
              setImportFile(null);
              setImportErrors([]);
            },
            className: "p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-all",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { size: 20 })
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-6 space-y-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "border-2 border-dashed border-gray-300 rounded-xl p-6 text-center", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Upload, { className: "w-10 h-10 mx-auto text-gray-400 mb-3" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-gray-600 mb-3", children: importFile ? importFile.name : "Drag and drop your Excel file here or click to browse" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "file",
              id: "file-upload",
              accept: ".xlsx, .xls",
              onChange: handleFileChange,
              className: "hidden"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "label",
            {
              htmlFor: "file-upload",
              className: "inline-flex items-center justify-center px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 cursor-pointer transition-colors",
              children: "Browse Files"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-gray-500 mt-3", children: "Only Excel files (.xlsx, .xls) are accepted" })
        ] }),
        importErrors.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-red-50 border border-red-200 rounded-lg p-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "font-medium text-red-700 mb-2", children: "Import Errors:" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "text-sm text-red-600 list-disc pl-5 space-y-1", children: importErrors.map((error2, index) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: error2 }, index)) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 text-sm text-gray-600", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "w-4 h-4" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: handleDownloadTemplate,
              className: "text-blue-600 hover:text-blue-800 hover:underline",
              children: "Download template file"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-end gap-3 p-6 border-t border-gray-100 bg-gray-50", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: () => {
              setIsImportModalOpen(false);
              setImportFile(null);
              setImportErrors([]);
            },
            className: "px-6 py-3 text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all font-medium",
            children: "Cancel"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: handleImportSubmit,
            disabled: !importFile || isProcessing,
            className: "px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl hover:from-green-700 hover:to-green-800 disabled:from-gray-300 disabled:to-gray-300 disabled:cursor-not-allowed transition-all font-medium shadow-lg disabled:shadow-none flex items-center gap-2",
            children: isProcessing ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "animate-spin h-4 w-4" }),
              "Importing..."
            ] }) : "Import Bonuses"
          }
        )
      ] })
    ] }) })
  ] });
};
export {
  CreateNewBonus as default
};
