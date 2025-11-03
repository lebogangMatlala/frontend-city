import api from "./api";
import jwt_decode from "jwt-decode";

// --------------------
// LOGIN
// --------------------
export const loginUser = async (email, password) => {
  try {
    const res = await api.post("/api/auth/login", { email, password });
    const { token, user } = res.data;

    // Store token and user data
    localStorage.setItem("token", token);
    localStorage.setItem("loginData", JSON.stringify({ token, user }));

    console.log("✅ Login successful:", user);

    return { token, user };
  } catch (err) {
    console.error("❌ Login error:", err.response?.data || err.message);
    throw new Error(err.response?.data?.error || "Login failed");
  }
};

// --------------------
// REGISTER
// --------------------
export const registerUser = async (userData) => {
  try {
    const res = await api.post("/api/auth/register", userData);
    return res.data;
  } catch (err) {
    console.error("❌ Registration error:", err.response?.data || err.message);
    throw new Error(err.response?.data?.message || "Registration failed");
  }
};

// --------------------
// GET USER BY ID
// --------------------
export const getUserById = async (id) => {
  try {
    const token = localStorage.getItem("token");
    const res = await api.get(`/api/auth/getUserById/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch (err) {
    console.error("❌ Fetch user error:", err.response?.data || err.message);
    throw new Error("Failed to fetch user details");
  }
};

// --------------------
// UPDATE USER INFO
// --------------------
export const updateUser = async (id, userData) => {
  try {
    const token = localStorage.getItem("token");
    const res = await api.put(`/api/auth/updateUser/${id}`, userData, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch (err) {
    console.error("❌ Update user error:", err.response?.data || err.message);
    throw new Error("Failed to update user");
  }
};

// --------------------
// ADMIN USER MANAGEMENT
// --------------------

// Get all users (admin)
export const getAllUsers = async () => {
  try {
    const token = localStorage.getItem("token");
    const res = await api.get("/api/auth/getAllUsers/users", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch (err) {
    console.error("❌ Fetch all users error:", err.response?.data || err.message);
    throw new Error("Failed to fetch users");
  }
};

// Add a new user (admin)
export const addUser = async (userData) => {
  try {
    const token = localStorage.getItem("token");
    const res = await api.post("/api/auth/register", userData, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch (err) {
    console.error("❌ Add user error:", err.response?.data || err.message);
    throw new Error("Failed to add user");
  }
};

// Delete user (admin)
export const deleteUser = async (id) => {
  try {
    const token = localStorage.getItem("token");
    const res = await api.delete(`/api/auth/users/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch (err) {
    console.error("❌ Delete user error:", err.response?.data || err.message);
    throw new Error("Failed to delete user");
  }
};

// --------------------
// ISSUE METHODS
// --------------------
export const submitIssue = async (form) => {
  try {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("User not logged in");

    const storedData = localStorage.getItem("loginData");
    if (!storedData) throw new Error("User not logged in");
    const { user } = JSON.parse(storedData);

    const formData = new FormData();
    formData.append("title", form.title);
    formData.append("description", form.description);
    formData.append("latitude", parseFloat(form.latitude));
    formData.append("longitude", parseFloat(form.longitude));
    formData.append("userId", user.id);
    if (form.image) formData.append("image", form.image);

    const res = await api.post("/api/issues", formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },
    });

    return res.data;
  } catch (err) {
    console.error("❌ Submit issue error:", err.response?.data || err.message);
    throw new Error(err.response?.data?.message || "Failed to submit issue");
  }
};

// --------------------
// GET ISSUES FOR CURRENT USER
// --------------------
export const getAllIssues = async () => {
  try {
    const token = localStorage.getItem("token");
    const res = await api.get("/api/issues/getAllIssues", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch (err) {
    console.error("❌ Fetch all issues error:", err.response?.data || err.message);
    throw new Error("Failed to fetch issues");
  }
};

// Update an issue
export const updateIssue = async (id, issueData) => {
  try {
    const token = localStorage.getItem("token");
    const res = await api.put(`/api/issues/update/${id}`, issueData, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch (err) {
    console.error(
      "❌ Update issue error:",
      err.response?.data || err.message
    );
    throw new Error(err.response?.data?.error || "Failed to update issue");
  }
};

// Soft delete an issue
export const deleteIssue = async (id) => {
  try {
    const token = localStorage.getItem("token");
    const res = await api.delete(`/api/issues/softDelete/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch (err) {
    console.error("❌ Delete issue error:", err.response?.data || err.message);
    throw new Error("Failed to delete issue");
  }
};
// Fetch assigned issues for a specific worker
export const getAssignedIssues = async (workerId) => {
  try {
    const token = localStorage.getItem("token");
    const res = await api.get(`/api/issues/worker/${workerId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch (err) {
    console.error("❌ Fetch assigned issues error:", err.response?.data || err.message);
    throw new Error(err.response?.data?.error || "Failed to fetch assigned issues");
  }
};

// Update issue (status/comments)
export const updateIssueTech = async (id, issueData) => {
  try {
    const token = localStorage.getItem("token");
    const res = await api.put(`/api/issues/${id}`, issueData, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch (err) {
    console.error("❌ Update issue error:", err.response?.data || err.message);
    throw new Error(err.response?.data?.error || "Failed to update issue");
  }
};

export const getWorkerSummary = async (workerId) => {
  try {
    const token = localStorage.getItem("token");
    const res = await api.get(`/api/issues/worker/${workerId}/summary`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    // Axios automatically parses JSON, so just return res.data
    return res.data; 
  } catch (err) {
    console.error("❌ Worker summary error:", err.response?.data || err.message);
    throw new Error(err.response?.data?.error || "Failed to load worker summary");
  }
};

// Get issues for the logged-in user
export const getUserIssues = async () => {
  try {
    const token = localStorage.getItem("token");
    const storedData = localStorage.getItem("loginData");
    if (!storedData) throw new Error("User not logged in");
    const { user } = JSON.parse(storedData);

    const res = await api.get(`/api/issues/user/getIssuesByUser/${user.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    return res.data;
  } catch (err) {
    console.error("❌ Fetch user issues error:", err.response?.data || err.message);
    throw new Error(err.response?.data?.message || "Failed to fetch issues");
  }
};

// New method to assign a technician
export const assignIssue = async ({ issueId, technicianId }) => {
  try {
    const token = localStorage.getItem("token");
    const res = await api.post(
      "/api/issues/assign",
      { issueId, technicianId },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return res.data;
  } catch (err) {
    console.error("❌ Assign issue error:", err.response?.data || err.message);
    throw new Error("Failed to assign technician");
  }
};

// ✅ 1️⃣ Summary KPIs
export const getReportSummary = async () => {
  try {
    const token = localStorage.getItem("token");
    const res = await api.get("/api/reports/summary", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch (err) {
    console.error("❌ Fetch report summary error:", err.response?.data || err.message);
    throw new Error("Failed to fetch report summary");
  }
};

// ✅ 2️⃣ Detailed Issues Report
export const getReportIssues = async () => {
  try {
    const token = localStorage.getItem("token");
    const res = await api.get("/api/reports/issues", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch (err) {
    console.error("❌ Fetch report issues error:", err.response?.data || err.message);
    throw new Error("Failed to fetch report issues");
  }
};

// ✅ 3️⃣ Technician Workload Chart
export const getTechnicianWorkload = async () => {
  try {
    const token = localStorage.getItem("token");
    const res = await api.get("/api/reports/workload", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch (err) {
    console.error("❌ Fetch technician workload error:", err.response?.data || err.message);
    throw new Error("Failed to fetch technician workload");
  }
};

// ✅ 4️⃣ Issues by Department
export const getIssuesByDepartment = async () => {
  try {
    const token = localStorage.getItem("token");
    const res = await api.get("/api/reports/issues-by-department", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch (err) {
    console.error("❌ Fetch issues by department error:", err.response?.data || err.message);
    throw new Error("Failed to fetch issues by department");
  }
};


// --------------------
// LOGOUT
// --------------------
export const logoutUser = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("loginData");
  console.log("🔒 User logged out");
};
