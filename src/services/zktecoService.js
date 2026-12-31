import axios from "@utils/axios";

const prefix = (admin) => (admin ? "/cybernetic-admin/zkteco" : "/zkteco");

const zktecoService = {
  async listDevices(params = {}, { admin = false } = {}) {
    if (admin) {
      const res = await axios.get("/cybernetic-admin/biometric-devices", { params });
      return res.data?.data?.zkteco ?? [];
    }
    const res = await axios.get("/zkteco/devices", { params });
    return res.data?.data ?? [];
  },

  async listBiometricCatalog() {
    const res = await axios.get("/cybernetic-admin/biometric-devices");
    return res.data?.data ?? { zkteco: [], hikvision: [] };
  },

  async listAdminLocations(companyId) {
    const res = await axios.get("/cybernetic-admin/company-locations", {
      params: companyId ? { company_id: companyId } : {},
    });
    return res.data?.data ?? [];
  },

  async provisionBdcLiveu(companyId = null) {
    const res = await axios.post("/cybernetic-admin/zkteco/provision-bdc", companyId ? { company_id: companyId } : {});
    return res.data;
  },

  async createDevice(payload, { admin = false } = {}) {
    const res = await axios.post(`${prefix(admin)}/devices`, payload);
    return res.data;
  },

  async updateDevice(id, payload, { admin = false } = {}) {
    const res = await axios.put(`${prefix(admin)}/devices/${id}`, payload);
    return res.data;
  },

  async deleteDevice(id, { admin = false } = {}) {
    const res = await axios.delete(`${prefix(admin)}/devices/${id}`);
    return res.data;
  },

  async testConnection(id, { admin = false } = {}) {
    const res = await axios.post(`${prefix(admin)}/devices/${id}/test`);
    return res.data;
  },

  async syncNow(id, payload = {}, { admin = false } = {}) {
    const res = await axios.post(`${prefix(admin)}/devices/${id}/sync`, payload, { timeout: 90000 });
    return res.data;
  },

  async syncAll(payload = {}, { admin = false } = {}) {
    const res = await axios.post(`${prefix(admin)}/sync-all`, payload, { timeout: 120000 });
    return res.data;
  },

  async listMembers(id, { admin = false } = {}) {
    const res = await axios.get(`${prefix(admin)}/devices/${id}/members`);
    return res.data?.data ?? [];
  },

  async registerMember(id, payload, { admin = false } = {}) {
    const res = await axios.post(`${prefix(admin)}/devices/${id}/members`, payload, { timeout: 90000 });
    return res.data;
  },

  async getLogs(id, limit = 25, { admin = false } = {}) {
    const res = await axios.get(`${prefix(admin)}/devices/${id}/logs`, { params: { limit } });
    return res.data?.data ?? [];
  },

  async getSetupGuide() {
    const res = await axios.get("/zkteco/setup-guide");
    return res.data?.data ?? res.data;
  },
};

export default zktecoService;
