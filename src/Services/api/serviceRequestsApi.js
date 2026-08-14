import { api } from "../../core/api/apiClient";

const qs = (params) => {
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "")
  );
  const s = new URLSearchParams(clean).toString();
  return s ? `?${s}` : "";
};

// Public hero booking flows + the admin side that tracks them.
// `kind` is "appointments" or "mobile-vet".
const serviceRequestsApi = {
  // Public: clinic appointment request (JSON)
  submitAppointment: async (data) => {
    const response = await api.post("/requests/appointments", data);
    return response.data;
  },

  // Public: mobile vet request. Pass a pre-built FormData when a pet photo is
  // attached; do NOT set Content-Type manually (the browser sets the boundary).
  submitMobileVet: async (data) => {
    const response = await api.post("/requests/mobile-vet", data);
    return response.data;
  },

  // Admin: paginated list. params: { page, limit, status }
  list: async (kind, params = {}) => {
    const response = await api.get(`/requests/${kind}/admin${qs(params)}`);
    return response.data;
  },

  // Admin: status change and/or corrections after speaking to the client
  update: async (kind, id, data) => {
    const response = await api.patch(`/requests/${kind}/${id}`, data);
    return response.data;
  },

  // Admin: append an intervention note
  addNote: async (kind, id, text) => {
    const response = await api.post(`/requests/${kind}/${id}/notes`, { text });
    return response.data;
  },

  remove: async (kind, id) => {
    const response = await api.delete(`/requests/${kind}/${id}`);
    return response.data;
  },
};

export default serviceRequestsApi;
