import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import XLSX from "./xlsx-compat";

const escapeCsv = (val) => {
  const s = String(val ?? "");
  return s.includes(",") || s.includes('"') || s.includes("\n")
    ? `"${s.replace(/"/g, '""')}"`
    : s;
};

const today = () => new Date().toISOString().slice(0, 10);

const monthLabel = (key) => {
  const [y, m] = String(key).split("-");
  const d = new Date(Number(y), Number(m) - 1, 1);
  return Number.isNaN(d.getTime())
    ? key
    : d.toLocaleString("en", { month: "short", year: "numeric" });
};

const money = (n) => Number(n || 0).toFixed(2);

/** Column definitions + row objects for the two tabular Hilburn presets. */
export function buildPresetTable(preset, payload) {
  const rows = Array.isArray(payload?.rows) ? payload.rows : [];

  if (preset === "attendance_sheet") {
    return {
      title: "Attendance Sheet",
      head: ["No.", "EPF", "Name", "Designation"],
      body: rows.map((r, i) => [i + 1, r.epf || "", r.name || "", r.designation || ""]),
    };
  }

  const months = Array.isArray(payload?.months) ? payload.months : [];
  return {
    title: "Payroll Snapshot",
    head: [
      "No.",
      "EPF",
      "Name",
      "Designation",
      "Bank Name",
      "Bank Code",
      "Branch Name",
      "Branch Code",
      "Account No",
      "Basic Salary",
      ...months.map((m) => `Allowances ${monthLabel(m)}`),
      "Allowances (Last 6 Months)",
      ...months.map((m) => `Salary Paid ${monthLabel(m)}`),
      "Salary Paid (Last 6 Months)",
    ],
    body: rows.map((r, i) => [
      i + 1,
      r.epf || "",
      r.name || "",
      r.designation || "",
      r.bank_name || "",
      r.bank_code || "",
      r.branch_name || "",
      r.branch_code || "",
      r.account_no || "",
      money(r.basic_salary),
      ...months.map((m) => money(r.allowances_last_6_months_by_month?.[m])),
      money(r.allowances_last_6_months_total),
      ...months.map((m) => money(r.salary_paid_last_6_months_by_month?.[m])),
      money(r.salary_paid_last_6_months_total),
    ]),
  };
}

function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/** Export a tabular preset in csv | xlsx | pdf. */
export async function exportPresetTable(format, preset, payload) {
  const { title, head, body } = buildPresetTable(preset, payload);
  const base = `hilburn_${preset}_${today()}`;

  if (format === "csv") {
    const lines = [head, ...body].map((r) => r.map(escapeCsv).join(","));
    download(new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" }), `${base}.csv`);
    return;
  }

  if (format === "pdf") {
    const doc = new jsPDF({ orientation: head.length > 6 ? "landscape" : "portrait", unit: "mm", format: "a4" });
    doc.setFontSize(14);
    doc.text(`${title} — ${today()}`, 14, 14);
    autoTable(doc, {
      startY: 20,
      head: [head],
      body: body.map((r) => r.map((c) => String(c))),
      theme: "striped",
      headStyles: { fillColor: [30, 64, 175], fontSize: 8 },
      styles: { fontSize: 7, cellPadding: 1.5 },
    });
    doc.save(`${base}.pdf`);
    return;
  }

  const records = body.map((r) => {
    const o = {};
    head.forEach((h, idx) => {
      o[h] = r[idx];
    });
    return o;
  });
  const ws = XLSX.utils.json_to_sheet(records);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, title);
  await XLSX.writeFile(wb, `${base}.xlsx`);
}

/** XLSX version of the full company dump (all existing employee data + component sheets). */
export async function exportFullDumpXlsx(report) {
  const employees = report?.employees || [];
  const roster = employees.map((emp, i) => {
    const p = emp.personal || {};
    const c = emp.contact || {};
    const o = emp.organization || {};
    const comp = emp.compensation || {};
    const pt = emp.payroll_totals || {};
    const spouse = emp.family?.spouse;
    const children = emp.family?.children || [];
    const allowancesList = (emp.allowances || []).map((a) => `${a.name || a.code || "Allowance"}: ${a.amount ?? 0}`).join("; ");
    const deductionsList = (emp.deductions || []).map((d) => `${d.name || d.code || "Deduction"}: ${d.amount ?? 0}`).join("; ");
    const bonusesList = (emp.bonuses || []).map((b) => `${b.name || b.code || "Bonus"}: ${b.amount ?? 0}`).join("; ");

    return {
      "No.": i + 1,
      "Emp No": emp.employee_no || "",
      EPF: p.epf_no || "",
      Title: p.title || "",
      "Full Name": p.full_name || "",
      "Name With Initials": p.name_with_initials || "",
      "Display Name": p.display_name || "",
      NIC: p.nic || "",
      DOB: p.dob || "",
      Gender: p.gender || "",
      "Marital Status": p.marital_status || "",
      Religion: p.religion || "",
      "Country of Birth": p.country_of_birth || "",
      "Employment Type": p.employment_type || "",
      Email: p.email || c.email || "",
      Mobile: c.mobile || "",
      "Land Line": c.land_line || "",
      "Permanent Address": c.permanent_address || "",
      "Temporary Address": c.temporary_address || "",
      District: c.district || "",
      Province: c.province || "",
      "GN Division": c.gn_division || "",
      "Police Station": c.police_station || "",
      "Electoral Division": c.electoral_division || "",
      "Emergency Contact": c.emergency_name || "",
      "Emergency Relationship": c.emergency_relationship || "",
      "Emergency Phone": c.emergency_phone || "",
      "Emergency Address": c.emergency_address || "",
      "Company CODE": o.company_code || "",
      Company: o.company || "",
      Branch: o.branch || "",
      Department: o.department || "",
      "Sub Department": o.sub_department || "",
      Designation: o.designation || "",
      Supervisor: o.supervisor || "",
      "Date of Joining": o.date_of_joining || "",
      "Confirmation Date": o.confirmation_date || "",
      "Day Off": o.day_off || "",
      "Date of Resigning": o.date_of_resigning || "",
      "Resigned Reason": o.resigned_reason || "",
      "Employee Category": comp.employee_category || "",
      "Bank Name": comp.bank_name || "",
      "Bank Code": comp.bank_code || "",
      "Bank Branch": comp.branch_name || "",
      "Bank Branch Code": comp.branch_code || "",
      "Bank Account No": comp.bank_account_no || "",
      "Basic Salary": pt.basic_salary ?? comp.basic_salary ?? 0,
      "Monthly Bonus": pt.monthly_bonus ?? comp.monthly_bonus ?? 0,
      "Increment Value": comp.increment_value ?? 0,
      "Increment Effective Date": comp.increment_effected_date || "",
      "EPF/ETF Enabled": comp.enable_epf_etf ? "Yes" : "No",
      "OT Active": comp.ot_active ? "Yes" : "No",
      "Allowances Total": pt.total_allowances ?? 0,
      "Allowances Detail": allowancesList,
      "Deductions Total": pt.total_deductions ?? 0,
      "Deductions Detail": deductionsList,
      "Bonuses Total": pt.total_bonuses ?? 0,
      "Bonuses Detail": bonusesList,
      "Active Loans": pt.active_loan_count ?? 0,
      "Loan Outstanding": pt.loan_outstanding ?? 0,
      "Spouse": spouse ? `${spouse.name || ""} (${spouse.type || ""})` : "",
      "Children Count": children.length,
      Status: emp.status || "",
    };
  });

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(roster), "Employees");

  const componentRows = (key) => {
    const out = [];
    employees.forEach((emp) => {
      (emp[key] || []).forEach((item) => {
        out.push({
          "Emp No": emp.employee_no || "",
          EPF: emp.personal?.epf_no || "",
          Name: emp.personal?.full_name || "",
          Company: emp.organization?.company || "",
          ...item,
        });
      });
    });
    return out;
  };

  [
    ["Allowances", componentRows("allowances")],
    ["Deductions", componentRows("deductions")],
    ["Bonuses", componentRows("bonuses")],
    ["Loans", componentRows("loans")],
  ].forEach(([sheetName, rows]) => {
    if (rows.length > 0) {
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), sheetName);
    }
  });

  await XLSX.writeFile(wb, `hilburn_full_dump_${today()}.xlsx`);
}
