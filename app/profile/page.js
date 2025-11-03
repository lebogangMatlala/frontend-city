"use client";
import { useEffect, useState } from "react";
import { updateUser } from "@/app/services/auth";
import { motion } from "framer-motion";
import { Save, ArrowLeft, User, Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const [form, setForm] = useState({ name: "", surname: "", email: "", phone: "", password: "", confirmPassword: "" });
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState("");
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.push("/login");
      return;
    }

    const user = JSON.parse(storedUser);
    setRole(user.role || "CITIZEN"); // role is fixed, read-only
    setForm({
      name: user.name || "",
      surname: user.surname || "",
      email: user.email || "",
      phone: user.phone || "",
      id: user.id,
      password: "",
      confirmPassword: ""
    });
  }, [router]);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdate = async () => {
    if (form.password || form.confirmPassword) {
      if (form.password !== form.confirmPassword) {
        setMessage("❌ Passwords do not match!");
        return;
      }
    }

    if (!form.email.match(/^\S+@\S+\.\S+$/)) {
      setMessage("❌ Invalid email format!");
      return;
    }

    if (!form.phone.match(/^\d{10,15}$/)) {
      setMessage("❌ Phone number must be 10-15 digits!");
      return;
    }

    try {
      setLoading(true);
      const updateData = { ...form };
      if (!form.password) delete updateData.password;

      const updatedUser = await updateUser(form.id, updateData);
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setMessage("✅ Profile updated successfully!");
      setForm(prev => ({ ...prev, password: "", confirmPassword: "" }));
    } catch (err) {
      setMessage("❌ " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    switch (role.toUpperCase()) {
      case "ADMIN":
        router.push("/Admin/dashboard");
        break;
      case "TECHNICIAN":
        router.push("/Technician/dashboard");
        break;
      default:
        router.push("/Citizen/dashboard"); // citizen or default
        break;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-tr from-emerald-50 to-green-100 dark:bg-gray-900 flex flex-col items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg w-full max-w-lg"
      >
        <div className="flex items-center gap-3 mb-6">
          <button onClick={handleBack} className="p-2 text-emerald-600 hover:text-emerald-800">
            <ArrowLeft size={22} />
          </button>
          <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
            <User size={22} /> Profile Settings
          </h1>
        </div>

        <div className="flex flex-col gap-4">
          {["name", "surname", "email", "phone"].map((field) => (
            <input
              key={field}
              name={field}
              value={form[field]}
              onChange={handleChange}
              placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
              className="p-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 dark:bg-gray-700 dark:text-white"
            />
          ))}

          {/* Read-only role */}
          <input
            name="role"
            value={role}
            readOnly
            className="p-3 border rounded-lg bg-gray-200 dark:bg-gray-700 dark:text-gray-300"
          />

          {/* Password */}
          {["password", "confirmPassword"].map((field) => (
            <div key={field} className="relative">
              <input
                name={field}
                type={showPassword ? "text" : "password"}
                value={form[field]}
                onChange={handleChange}
                placeholder={field === "password" ? "New Password" : "Confirm Password"}
                className="p-3 border rounded-lg w-full focus:ring-2 focus:ring-emerald-500 dark:bg-gray-700 dark:text-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword(prev => !prev)}
                className="absolute right-3 top-3 text-gray-500"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          ))}

          {message && (
            <p className={`text-center font-medium ${message.includes("✅") ? "text-green-600" : "text-red-600"}`}>
              {message}
            </p>
          )}

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleUpdate}
            disabled={loading}
            className="flex items-center justify-center gap-2 p-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition disabled:opacity-50"
          >
            <Save size={18} /> {loading ? "Saving..." : "Save Changes"}
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
