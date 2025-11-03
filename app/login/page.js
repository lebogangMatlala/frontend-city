"use client";
import { useState, useContext } from "react";
import { loginUser } from "../services/auth";
import { AuthContext } from "../context/AuthContext";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" }); // fix: use email
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const { login } = useContext(AuthContext);
  const router = useRouter();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(""); 
    setSuccess("");

    if (!form.email || !form.password) {
      setError("Please fill in all required fields");
      return;
    }

    try {
      const data = await loginUser(form.email, form.password);

      // Save login payload for dashboard
      localStorage.setItem("loginData", JSON.stringify(data));
      localStorage.setItem("token", data.token);

      // Update context
      login(data.user, data.token);

      setSuccess("Login successful! Redirecting to dashboard...");
      const role = data.user.role.toUpperCase(); // make sure role is uppercase
    switch (role) {
      case "CITIZEN":
        router.push("/Citizen/dashboard");
        break;
      case "TECHNICIAN":
        router.push("/Technician/dashboard");
        break;
      case "ADMIN":
        router.push("/Admin/dashboard");
        break;
      default:
        router.push("/login"); // fallback
        break;
    } // shorter delay
    } catch (err) {
      setError(err.message || "Login failed");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
        <h1 className="text-2xl font-bold text-center text-emerald-600 mb-6">Login</h1>

        {error && <p className="text-red-600 font-medium mb-4">{error}</p>}
        {success && <p className="text-green-600 font-medium mb-4">{success}</p>}

        <form className="flex flex-col gap-4" onSubmit={handleLogin}>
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
            name="password"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
            autoComplete="current-password"
            className="p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />

          <button
            type="submit"
            className="p-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold transition"
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
}
