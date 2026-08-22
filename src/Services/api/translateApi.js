import { api } from "../../core/api/apiClient";

const translateApi = {
  // Server caches each string, so repeat calls are cheap and offline-fast.
  translate: async (texts, to = "fr") => {
    const response = await api.post("/translate", { texts, to });
    return response.data;
  },
};

export default translateApi;
