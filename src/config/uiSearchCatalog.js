/**
 * Searchable HR Dashboard destinations.
 * `keywords` help new staff find screens by everyday words (e.g. "roster" → grouproster).
 */
export const UI_SEARCH_CATALOG = [
  { id: "dashboard", name: "Dashboard", group: "Home", keywords: ["home", "main", "overview"] },
  { id: "accessControl", name: "Access Control (ACL)", group: "Admin", keywords: ["acl", "permission", "role", "rights"] },
  { id: "userManagement", name: "User Management", group: "Admin", keywords: ["users", "login", "accounts"] },
  { id: "laborManagement", name: "Labor Management", group: "HR", keywords: ["labour", "workforce"] },
  { id: "show", name: "Show Employee", group: "HR", keywords: ["employees", "staff list", "employee list", "view employees"] },
  { id: "employeeMaster", name: "Add Employee Master", group: "HR", keywords: ["new employee", "add staff", "create employee", "employee form"] },
  { id: "departmentMaster", name: "Department Master", group: "HR", keywords: ["department", "branch dept", "org"] },
  { id: "shiftTime", name: "Shift Time", group: "Roster", keywords: ["shift", "shift times", "working hours setup"] },
  { id: "grouproster", name: "Roster", group: "Roster", keywords: ["roster", "duty roster", "schedule", "shift roster", "group roster"] },
  { id: "rosterCalendar", name: "Roster Calendar", group: "Roster", keywords: ["roster calendar", "calendar roster", "duty calendar"] },
  { id: "shiftOvertimeRates", name: "Shift OT Rates", group: "Roster", keywords: ["ot rates", "overtime rates", "shift ot"] },
  { id: "resignation", name: "Resignation request", group: "HR", keywords: ["resign", "quit"] },
  { id: "termination", name: "Resignation approval", group: "HR", keywords: ["resignation approve", "terminate", "exit"] },
  { id: "createNewAllowance", name: "Allowance", group: "Payroll", keywords: ["allowances", "create allowance"] },
  { id: "createNewDeduction", name: "Deduction", group: "Payroll", keywords: ["deductions", "create deduction"] },
  { id: "createNewBonus", name: "Bonus", group: "Payroll", keywords: ["bonuses"] },
  { id: "dinnerAllowance", name: "Dinner Allowance", group: "Payroll", keywords: ["dinner", "meal"] },
  { id: "viewLoans", name: "View Loans", group: "Loans", keywords: ["loan list", "loans"] },
  { id: "loanApprovals", name: "Loan approval", group: "Loans", keywords: ["approve loan", "loan request"] },
  { id: "employeeLoan", name: "Employee Wise Loan", group: "Loans", keywords: ["staff loan"] },
  { id: "SalaryProcessPage", name: "Salary Process", group: "Payroll", keywords: ["payroll", "run salary", "process salary", "salary run"] },
  { id: "SalaryPage", name: "View Salary", group: "Payroll", keywords: ["salary slip", "payslip", "salary records"] },
  { id: "TimeCard", name: "Time Card", group: "Attendance", keywords: ["timecard", "fingerprint", "punches", "attendance entry", "liveu", "zkteco"] },
  { id: "Overtime", name: "Over Time", group: "Attendance", keywords: ["ot", "overtime"] },
  { id: "lateEarlyApproval", name: "Late / Early Approval", group: "Attendance", keywords: ["late coming", "early out", "late early"] },
  { id: "timeCardApproval", name: "Time Card Approval", group: "Attendance", keywords: ["approve time card", "attendance approval"] },
  { id: "monthlyLateDeduction", name: "Monthly Late Deduction", group: "Attendance", keywords: ["late deduction"] },
  { id: "excessLateReview", name: "Late Over 30 Minutes", group: "Attendance", keywords: ["excess late", "30 minutes"] },
  { id: "personalOut", name: "Personal Out", group: "Attendance", keywords: ["personal outing", "outing"] },
  { id: "leaveMaster", name: "Leave Form", group: "Leave", keywords: ["apply leave", "leave request", "leave entry"] },
  { id: "leaveApproval", name: "Leave Approval", group: "Leave", keywords: ["approve leave", "leave approve"] },
  { id: "supervisorLeaveApproval", name: "Supervisor Leave Approval", group: "Leave", keywords: ["supervisor leave"] },
  { id: "hrLeaveApproval", name: "HR Leave Approval", group: "Leave", keywords: ["hr leave"] },
  { id: "midShiftBreaks", name: "Mid-Shift Breaks", group: "Attendance", keywords: ["break", "mid shift"] },
  { id: "noPayManagement", name: "NoPay", group: "Leave", keywords: ["no pay", "nopay"] },
  { id: "advanceApprovals", name: "Advance Approvals", group: "Payroll", keywords: ["salary advance", "advance", "cash advance"] },
  { id: "weeklyOffManagement", name: "Weekly Offs", group: "Leave", keywords: ["weekly off", "week off", "off day"] },
  { id: "medicalClaims", name: "Medical Claims", group: "Leave", keywords: ["medical", "claim"] },
  { id: "companyNotices", name: "Company notices", group: "Admin", keywords: ["notice", "announcement", "hr notice"] },
  { id: "pendingPayments", name: "Pending Payments", group: "Payroll", keywords: ["pending pay", "payments"] },
  { id: "leavecalendar", name: "Leave Calendar", group: "Leave", keywords: ["holiday calendar", "holidays", "leave calendar"] },
  { id: "attendanceReport", name: "Attendance Report", group: "Reports", keywords: ["attendance report", "daily attendance"] },
  { id: "singleEntryReport", name: "Single Entry Report", group: "Reports", keywords: ["single entry"] },
  { id: "absentReport", name: "Absent Report", group: "Reports", keywords: ["absent", "absence"] },
  { id: "shiftHoursReport", name: "Shift Hours Reports", group: "Reports", keywords: ["shift hours"] },
  { id: "contractAttendanceReport", name: "Contract Time Attendance", group: "Reports", keywords: ["contract attendance"] },
  { id: "dailyOtHoursReport", name: "Daily OT Hours", group: "Reports", keywords: ["daily ot", "daily overtime"] },
  { id: "monthlyWorkingHoursReport", name: "Monthly Working Hours", group: "Reports", keywords: ["working hours", "monthly hours"] },
  { id: "monthlyOtHoursReport", name: "Monthly OT Hours", group: "Reports", keywords: ["monthly ot", "monthly overtime"] },
  { id: "timeCardAuditReport", name: "Time Card Audit Report", group: "Reports", keywords: ["timecard audit", "audit time"] },
  { id: "deletedTimeCardReport", name: "Deleted Time Card Report", group: "Reports", keywords: ["deleted time card"] },
  { id: "allowancesReport", name: "Allowances Report", group: "Reports", keywords: ["allowance report"] },
  { id: "userActivityAuditReport", name: "User Activity Audit Report", group: "Reports", keywords: ["activity log", "audit log", "user activity", "who did what"] },
  { id: "leaveSettings", name: "Leave Settings", group: "Settings", keywords: ["leave config", "leave types"] },
  { id: "employeeLeaveBalance", name: "Employee Leave Balances", group: "Settings", keywords: ["leave balance", "balances"] },
  { id: "nopayWorkingDays", name: "NoPay Working Days", group: "Settings", keywords: ["working days", "nopay days"] },
];

function normalize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Rank catalog items for a free-text query. Returns matches sorted best-first.
 */
export function searchUiCatalog(query, { hasPermission } = {}) {
  const q = normalize(query);
  if (q.length < 1) return [];

  const words = q.split(" ").filter(Boolean);
  const canView = typeof hasPermission === "function"
    ? (id) => {
        try {
          return hasPermission(id, "view") !== false;
        } catch {
          return true;
        }
      }
    : () => true;

  const scored = [];
  for (const item of UI_SEARCH_CATALOG) {
    if (!canView(item.id)) continue;
    const hay = normalize([item.name, item.group, item.id, ...(item.keywords || [])].join(" "));
    let score = 0;
    if (hay === q) score = 100;
    else if (normalize(item.name).startsWith(q)) score = 90;
    else if (normalize(item.id).includes(q.replace(/\s/g, ""))) score = 80;
    else if (hay.includes(q)) score = 70;
    else if (words.every((w) => hay.includes(w))) score = 60;
    else if (words.some((w) => hay.includes(w))) score = 40;
    else continue;

    // boost exact keyword hits
    for (const kw of item.keywords || []) {
      if (normalize(kw) === q) score += 15;
      else if (normalize(kw).startsWith(q)) score += 8;
    }

    scored.push({ ...item, score });
  }

  return scored.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name)).slice(0, 12);
}

export function packEnabledOnCompany(company, key) {
  return !!(company?.process_config?.[key]?.enabled ?? company?.process_config?.[key] === true);
}
