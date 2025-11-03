"use client";
import { useState } from "react";
import { registerUser } from "../services/auth";
import { useRouter } from "next/navigation";

export default function AdminRegisterPage() {
  const [form, setForm] = useState({
    name: "",
    surname: "",
    email: "",
    phone: "",
    username: "",
    password: "",
    confirmPassword: "",
    role: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [passwordStrength, setPasswordStrength] = useState("");
  const router = useRouter();

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validatePhone = (phone) => /^[0-9]{7,15}$/.test(phone);
  const checkPasswordStrength = (password) => {
    if (password.length < 6) return "Weak";
    if (/[A-Z]/.test(password) && /\d/.test(password) && password.length >= 8) return "Strong";
    return "Medium";
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (name === "password") setPasswordStrength(checkPasswordStrength(value));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");

    if (!form.name || !form.email || !form.username || !form.password) {
      setError("Please fill in all required fields");
      return;
    }
    if (!validateEmail(form.email)) { setError("Invalid email format"); return; }
    if (form.phone && !validatePhone(form.phone)) { setError("Invalid phone number. Use 7-15 digits."); return; }
    if (form.password !== form.confirmPassword) { setError("Passwords do not match"); return; }

    try {
      await await registerUser({
        name: form.name,
        surname: form.surname,
        email: form.email,
        phone: form.phone,
        username: form.username,
        password: form.password,
      });
      setSuccess("Registration successful! Redirecting to login...");
      setTimeout(() => router.push("/login"), 2000);
    } catch (err) { setError(err.message); }
  };

  // Password strength color classes
  const strengthColor = {
    Weak: "text-red-600",
    Medium: "text-yellow-500",
    Strong: "text-emerald-600",
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
        <h1 className="text-2xl font-bold text-center text-emerald-600 mb-6">Register New User</h1>

        {error && <p className="text-red-600 font-medium mb-4">{error}</p>}
        {success && <p className="text-green-600 font-medium mb-4">{success}</p>}

        <form className="flex flex-col gap-4" onSubmit={handleRegister}>
          <input
            name="name"
            placeholder="Name"
            value={form.name}
            onChange={handleChange}
            required
            className="p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <input
            name="surname"
            placeholder="Surname"
            value={form.surname}
            onChange={handleChange}
            className="p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <input
            name="email"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
            className="p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <input
            name="phone"
            placeholder="Phone (optional)"
            value={form.phone}
            onChange={handleChange}
            className="p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <input
            name="username"
            placeholder="Username"
            value={form.username}
            onChange={handleChange}
            required
            className="p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <input
            name="password"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
            autoComplete="new-password"
            className="p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          {form.password && (
            <p className={`font-semibold ${strengthColor[passwordStrength]}`}>
              Password Strength: {passwordStrength}
            </p>
          )}
          <input
            name="confirmPassword"
            type="password"
            placeholder="Confirm Password"
            value={form.confirmPassword}
            onChange={handleChange}
            required
            autoComplete="new-password"
            className="p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />

          <button
            type="submit"
            className="p-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold transition"
          >
            Register
          </button>
        </form>
      </div>
    </div>
  );
}
