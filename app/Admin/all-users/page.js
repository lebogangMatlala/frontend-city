"use client";
import { useEffect, useState } from "react";
import { Plus, Trash2, Edit } from "lucide-react";
import { motion } from "framer-motion";
import { getAllUsers, deleteUser, addUser, updateUser, registerUser } from "@/app/services/auth";
import { useRouter } from "next/navigation";

// Password strength checker
const checkPasswordStrength = (password) => {
  if (password.length < 6) return "Weak";
  if (/[A-Z]/.test(password) && /\d/.test(password) && password.length >= 8) return "Strong";
  return "Medium";
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    name: "",
    surname: "",
    email: "",
    phone: "",
    username: "",
    password: "",
    confirmPassword: "",
    role: "",
    department: "",
  });
  const [editingUser, setEditingUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [passwordStrength, setPasswordStrength] = useState("");
  const router = useRouter();

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validatePhone = (phone) => /^[0-9]{7,15}$/.test(phone);

  useEffect(() => { loadUsers(); }, []);

  async function loadUsers() {
    try {
      const data = await getAllUsers();
      setUsers(data);
    } catch (err) {
      console.error("Error loading users:", err);
    }
  }

  async function handleDelete(id) {
    if (confirm("Are you sure you want to delete this user?")) {
      try {
        await deleteUser(id);
        setUsers(users.filter(u => u.id !== id));
      } catch (err) {
        console.error("Delete error:", err);
      }
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (name === "password") setPasswordStrength(checkPasswordStrength(value));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); 
    setSuccess("");
  
    if (!form.name || !form.email || !form.username || (!editingUser && !form.password)) {
      setError("Please fill in all required fields");
      return;
    }
    if (!validateEmail(form.email)) { setError("Invalid email format"); return; }
    if (form.phone && !validatePhone(form.phone)) { setError("Invalid phone number. Use 7-15 digits."); return; }
    if (!editingUser && form.password !== form.confirmPassword) { setError("Passwords do not match"); return; }
  
    try {
      const payload = {
        name: form.name,
        surname: form.surname,
        email: form.email,
        phone: form.phone,
        username: form.username,
        password: form.password,
        role: form.role,
        // Only send department if role is TECHNICIAN
        ...(form.role === "TECHNICIAN" ? { department: form.department } : {})
      };
  
      if (editingUser) {
        await updateUser(editingUser.id, payload);
        setSuccess("User updated successfully!");
      } else {
        await registerUser(payload);
        setSuccess("User added successfully!");
      }
  
      setShowModal(false);
      loadUsers();
    } catch (err) {
      console.error("❌ Registration error:", err.response?.data || err.message);
      setError(err.response?.data?.message || "Something went wrong while saving user");
    }
  };
  

  const openAdd = () => {
    setEditingUser(null);
    setForm({
      name: "",
      surname: "",
      email: "",
      phone: "",
      username: "",
      password: "",
      confirmPassword: "",
      role: "",
      department: "",
    });
    setShowModal(true);
    setError(""); setSuccess(""); setPasswordStrength("");
  };

  const openEdit = (user) => {
    setEditingUser(user);
    setForm({
      name: user.name,
      surname: user.surname,
      email: user.email,
      phone: user.phone,
      username: user.username,
      password: "",
      confirmPassword: "",
      role: user.role,
      department: user.department || "",
    });
    setShowModal(true);
    setError(""); setSuccess(""); setPasswordStrength("");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex justify-center p-6">
      <div className="max-w-6xl w-full bg-white rounded-2xl shadow-md p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6 border-b pb-3">
          <h1 className="text-2xl font-bold text-gray-800">Manage Users</h1>
          <button onClick={openAdd} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition">
            <Plus size={18} /> Add User
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Surname</th>
                <th className="p-3">Email</th>
                <th className="p-3">Phone</th>
                <th className="p-3">Username</th>
                <th className="p-3">Role</th>
                <th className="p-3">Department</th>
                <th className="p-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t hover:bg-gray-50">
                  <td className="p-3">{u.name}</td>
                  <td className="p-3">{u.surname}</td>
                  <td className="p-3">{u.email}</td>
                  <td className="p-3">{u.phone}</td>
                  <td className="p-3">{u.username}</td>
                  <td className="p-3">{u.role}</td>
                  <td className="p-3">{u.department || "-"}</td>
                  <td className="p-3 flex justify-center gap-3">
                    <button onClick={() => openEdit(u)} className="text-blue-600 hover:text-blue-800"><Edit size={18} /></button>
                    <button onClick={() => handleDelete(u.id)} className="text-red-600 hover:text-red-800"><Trash2 size={18} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md">
              <h2 className="text-xl font-semibold mb-4 text-gray-800">{editingUser ? "Edit User" : "Add User"}</h2>
              {error && <div className="text-red-600 mb-2">{error}</div>}
              {success && <div className="text-green-600 mb-2">{success}</div>}
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <input type="text" placeholder="Name" name="name" value={form.name} onChange={handleChange} className="border p-2 rounded" required />
                  <input type="text" placeholder="Surname" name="surname" value={form.surname} onChange={handleChange} className="border p-2 rounded" required />
                </div>
                <input type="email" placeholder="Email" name="email" value={form.email} onChange={handleChange} className="w-full border p-2 rounded" required />
                <input type="text" placeholder="Phone" name="phone" value={form.phone} onChange={handleChange} className="w-full border p-2 rounded" />
                <input type="text" placeholder="Username" name="username" value={form.username} onChange={handleChange} className="w-full border p-2 rounded" required />
                {!editingUser && (
                  <>
                    <input type="password" placeholder="Password" name="password" value={form.password} onChange={handleChange} className="w-full border p-2 rounded" required />
                    <input type="password" placeholder="Confirm Password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} className="w-full border p-2 rounded" required />
                    <div className="text-sm text-gray-600">Password Strength: {passwordStrength}</div>
                  </>
                )}
                <select name="role" value={form.role || ""} onChange={handleChange} className="w-full border p-2 rounded" required>
                  <option value="">Select Role</option>
                  <option value="ADMIN">Admin</option>
                  <option value="TECHNICIAN">Technician</option>
                  <option value="CITIZEN">Citizen</option>
                </select>
                {form.role === "TECHNICIAN" && <input type="text" placeholder="Department" name="department" value={form.department} onChange={handleChange} className="w-full border p-2 rounded" required />}
                <div className="flex justify-end gap-2 pt-3">
                  <button type="button" onClick={() => setShowModal(false)} className="px-3 py-2 rounded bg-gray-300 hover:bg-gray-400 transition">Cancel</button>
                  <button type="submit" className="px-3 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white transition">Save</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}
