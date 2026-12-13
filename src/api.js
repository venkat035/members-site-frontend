const BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

async function request(path, options = {}) {
  const token = localStorage.getItem("token");
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
      credentials: "include",
    });
  } catch (err) {
    throw new Error(`Network error: unable to reach the backend. Make sure the backend server is running at ${BASE_URL || "http://localhost:8080"}.`);
  }
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${res.status} ${res.statusText}: ${text}`);
  }
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return res.json();
  }
  return res.text();
}

function api(path, options) {
  return request(path, options);
}

api.getMembers = (id) => request("/api/members");
// keep minimal; named APIs below are separate objects
export { api };

export const walletApi = {
  getMe: () => request("/api/wallet/me"),
  getTransactions: () => request("/api/wallet/transactions"),
};

export const transferApi = {
  getSent: () => request("/api/transfers/sent"),
  getReceived: () => request("/api/transfers/received"),
  initiate: (toUserId, amount, description) => request("/api/transfers/initiate", { method: "POST", body: JSON.stringify({ toUserId, amount, description }) }),
};

export const bankApi = {
  getMyAccounts: () => request("/api/bank/accounts"),
  getApproved: () => request("/api/bank/accounts/approved"),
  create: (data) => request("/api/bank/accounts", { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) => request(`/api/bank/accounts/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => request(`/api/bank/accounts/${id}`, { method: "DELETE" }),
};

export const withdrawalApi = {
  getMyWithdrawals: () => request("/api/withdrawals"),
  create: (amount, bankAccountId) => request("/api/withdrawals", { method: "POST", body: JSON.stringify({ amount, bankAccountId }) }),
};

export const sectionApi = {
  getPublished: () => request("/api/sections/published"),
};

export const adminApi = {
  adjust: (memberId, data) => request(`/api/admin/members/${memberId}/adjust`, { method: "POST", body: JSON.stringify(data) }),
  setRole: (memberId, role) => request(`/api/admin/members/${memberId}/role`, { method: "POST", body: JSON.stringify({ role }) }),
  setActive: (memberId, active) => request(`/api/admin/members/${memberId}/active`, { method: "POST", body: JSON.stringify({ active }) }),
};

export const uploadFile = (file, path = "uploads") => {
  const token = localStorage.getItem("token");
  const formData = new FormData();
  formData.append("file", file);
  return fetch(`${BASE_URL}/api/upload?path=${path}`, {
    method: "POST",
    body: formData,
    credentials: "include",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  }).then(async (res) => {
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`${res.status} ${res.statusText}: ${text}`);
    }
    return res.json();
  }).catch((err) => {
    if (err.message && err.message.startsWith("Network error")) throw err;
    throw new Error(`Network error: unable to reach the backend for file upload.`);
  });
};
