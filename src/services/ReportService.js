import axios from "@utils/axios";

const buildReportParams = (month, year, companyId) => {
  const params = { month, year };
  if (companyId !== undefined && companyId !== null && String(companyId).trim() !== "") {
    params.company_id = String(companyId).trim();
  }
  return params;
};

const getMonthlyReportData = async (month, year, companyId = "") => {
  try {
    const response = await axios.get(`/reports/monthly-data`, {
      params: buildReportParams(month, year, companyId),
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching report data:", error);
    throw error;
  }
};

const getScheduleReportData = async (month, year, companyId = "") => {
  try {
    const response = await axios.get(`/reports/schedule-data`, {
      params: buildReportParams(month, year, companyId),
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching schedule report data:", error);
    throw error;
  }
};


const saveCoinageData = async (coinageData) => {
  const response = await axios.post(`/reports/save-coinage`, { coinage_data: coinageData });
  return response.data;
};

export default { 
  getMonthlyReportData,
  getScheduleReportData,
  saveCoinageData,
 };