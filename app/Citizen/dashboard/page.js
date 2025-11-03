"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { PlusCircle, ListTodo, LogOut, Bell, User, Settings } from "lucide-react";
import { getUserById } from "@/app/services/auth";

export default function CitizenDashboard() {
  const [user, setUser] = useState(null);
  const [lastLogin, setLastLogin] = useState(null);
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem("loginData");
    localStorage.removeItem("token");
    localStorage.removeItem("lastLogin");
    router.push("/login");
  };

  useEffect(() => {
    const storedData = localStorage.getItem("loginData");
    if (!storedData) {
      router.push("/login");
      return;
    }
  
    try {
      const data = JSON.parse(storedData);
      const savedUser = data.user;
  
      if (!savedUser) {
        handleLogout();
        return;
      }
  
      // Set user immediately with defaults
      setUser({
        ...savedUser,
        role: savedUser.role || "CITIZEN",
        workloadCount: savedUser.workloadCount || 0,
      });
  
      // Fetch fresh user data from backend
      getUserById(savedUser.id)
        .then((freshUser) => {
          const updatedUser = {
            ...freshUser,
            role: freshUser.role || "CITIZEN",
            workloadCount: freshUser.workloadCount || 0,
          };
  
          setUser(updatedUser);
  
          localStorage.setItem(
            "loginData",
            JSON.stringify({ ...data, user: updatedUser })
          );
        })
        .catch((err) => {
          console.error("Failed to fetch fresh user info", err);
        });
  
      const previousLogin = localStorage.getItem("lastLogin");
      const now = new Date().toLocaleString();
      setLastLogin(previousLogin || now);
      localStorage.setItem("lastLogin", now);
    } catch (err) {
      console.error("Invalid login data", err);
      handleLogout();
    }
  }, [router]);
  

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-tr from-emerald-50 via-emerald-100 to-green-50 dark:bg-gray-900 flex flex-col items-center justify-center p-4 sm:p-8">
      {/* Header/Profile Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl p-6 w-full max-w-3xl mb-8 flex flex-col sm:flex-row items-center sm:items-start gap-6 border border-gray-100 dark:border-gray-700"
      >
        <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white font-bold text-2xl shadow-md">
          {user.name.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 text-center sm:text-left">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
            Welcome, {user.name} {user.surname} 
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Role: <span className="font-semibold text-emerald-600">{user.role}</span>
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
            Last login: {lastLogin}
          </p>
        </div>
      </motion.div>

      {/* Dashboard Actions */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="grid grid-cols-2 sm:grid-cols-3 gap-4 w-full max-w-3xl"
      >
        {[
          { label: "Submit Issue", icon: <PlusCircle size={26} />, color: "from-emerald-500 to-teal-500", action: () => router.push("/Citizen/submit-issue") },
          { label: "My Issues", icon: <ListTodo size={26} />, color: "from-blue-500 to-indigo-500", action: () => router.push("/Citizen/reportedIssue"), badge: user.workloadCount },
          { label: "Notifications", icon: <Bell size={26} />, color: "from-yellow-500 to-orange-400", action: () => router.push("/notifications") },
          { label: "Profile", icon: <User size={26} />, color: "from-purple-500 to-pink-500", action: () => router.push("/profile") },
          { label: "Settings", icon: <Settings size={26} />, color: "from-gray-500 to-gray-700", action: () => router.push("/settings") },
          { label: "Logout", icon: <LogOut size={26} />, color: "from-red-500 to-rose-500", action: handleLogout },
        ].map((btn, index) => (
          <motion.button
            key={index}
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.96 }}
            onClick={btn.action}
            aria-label={btn.label}
            className={`relative flex flex-col items-center justify-center p-6 bg-gradient-to-tr ${btn.color} text-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300`}
          >
            {btn.icon}
            <span className="mt-2 text-sm font-semibold">{btn.label}</span>
            {btn.badge && btn.badge > 0 && (
              <span className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {btn.badge}
              </span>
            )}
          </motion.button>
        ))}
      </motion.div>
    </div>
  );
}
