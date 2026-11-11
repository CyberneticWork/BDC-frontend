import axios from "@utils/axios";

const activityLogService = {
  list: (params = {}) =>
    axios.get("/reports/activity-log", { params }).then((r) => r.data),
  filters: () =>
    axios.get("/reports/activity-log/filters").then((r) => r.data),
};

export default activityLogService;
