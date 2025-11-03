"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { getWorkerSummary, getAssignedIssues } from "@/app/services/auth";
import { Loader2, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export default function WorkSummaryPage() {
  const router = useRouter();
  const [summary, setSummary] = useState(null);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      setError("User not found. Please login again.");
      setLoading(false);
      return;
    }

    const user = JSON.parse(storedUser);
    const workerId = user.id;

    loadSummary(workerId);
    loadIssues(workerId);
  }, []);

  async function loadSummary(workerId) {
    try {
      const data = await getWorkerSummary(workerId);
      setSummary(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadIssues(workerId) {
    try {
      const data = await getAssignedIssues(workerId);
      setIssues(data);
    } catch (err) {
      setError(err.message);
    }
  }

  const chartData = summary
    ? [
        { name: "Open Issues", value: summary.openIssues },
        { name: "In Progress", value: summary.inProgressIssues },
        { name: "Resolved", value: summary.resolvedIssues },
      ]
    : [];

  const COLORS = ["#f97316", "#3b82f6", "#22c55e"];

  // Apply filters
  const filteredIssues = issues.filter((issue) => {
    return (
      (!statusFilter || issue.status === statusFilter) &&
      (!priorityFilter || issue.priority === priorityFilter) &&
      (!categoryFilter || issue.category === categoryFilter)
    );
  });

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 flex justify-center">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-md p-4 sm:p-6 mb-6">

        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 mb-4 text-gray-700 hover:text-gray-900"
        >
          <ArrowLeft size={20} /> Back
        </button>

        {/* Summary Section */}
        <div className="flex flex-col sm:flex-row justify-between items-center sm:items-center mb-4 border-b pb-3">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-800">Technician Summary</h1>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-40 text-gray-500">
            <Loader2 className="animate-spin mr-2" /> Loading summary...
          </div>
        ) : error ? (
          <div className="text-red-600 text-center">{error}</div>
        ) : (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6">
              {[
                { label: "Total Issues", value: summary.totalIssues, color: "blue" },
                { label: "Open", value: summary.openIssues, color: "orange" },
                { label: "In Progress", value: summary.inProgressIssues, color: "yellow" },
                { label: "Resolved", value: summary.resolvedIssues, color: "green" },
                { label: "Workload", value: summary.workload, color: "purple" },
              ].map((card, i) => (
                <motion.div
                  key={i}
                  whileHover={{ scale: 1.03 }}
                  className={`bg-${card.color}-100 p-4 rounded-xl text-center shadow-sm`}
                >
                  <h3 className="text-lg font-semibold text-gray-700">{card.label}</h3>
                  <p className={`text-2xl sm:text-3xl font-bold text-${card.color}-600`}>{card.value}</p>
                </motion.div>
              ))}
            </div>

            {/* Pie Chart */}
            <div className="w-full h-64 sm:h-80 mb-6">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-4 justify-center">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border p-2 rounded w-full sm:w-48"
              >
                <option value="">All Status</option>
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="border p-2 rounded w-full sm:w-48"
              >
                <option value="">All Priority</option>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="border p-2 rounded w-full sm:w-48"
              >
                <option value="">All Category</option>
                <option value="ROADS">Roads</option>
                <option value="WATER">Water</option>
                <option value="ELECTRICITY">Electricity</option>
              </select>
            </div>

            {/* Assigned Issues Table */}
            <div className="overflow-x-auto rounded-lg border border-gray-200">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-100 text-gray-700">
                  <tr>
                    <th className="p-3">Title</th>
                    <th className="p-3">Priority</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Reported At</th>
                    <th className="p-3">Location</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredIssues.map((issue) => (
                    <tr key={issue.id} className="border-t hover:bg-gray-50">
                      <td className="p-3">{issue.title}</td>
                      <td className="p-3">{issue.priority}</td>
                      <td className="p-3">{issue.category}</td>
                      <td className="p-3">{issue.status}</td>
                      <td className="p-3">{new Date(issue.createdAt).toLocaleDateString()}</td>
                      <td className="p-3">
                        <a
                          href={`https://www.google.com/maps?q=${issue.latitude},${issue.longitude}`}
                          target="_blank"
                          className="text-blue-600 hover:underline"
                        >
                          View
                        </a>
                      </td>
                    </tr>
                  ))}
                  {filteredIssues.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center p-3 text-gray-500">
                        No issues found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
