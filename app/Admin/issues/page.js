"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getAllIssues, deleteIssue } from "@/app/services/auth";

export default function AllIssuesPage() {
  const [issues, setIssues] = useState([]);
  const [filteredIssues, setFilteredIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const router = useRouter();

  const statuses = ["ALL", "OPEN", "IN_PROGRESS", "CLOSED"];
  const statusColors = {
    OPEN: "bg-red-100 text-red-800",
    IN_PROGRESS: "bg-yellow-100 text-yellow-800",
    CLOSED: "bg-green-100 text-green-800",
  };

  useEffect(() => {
    const fetchIssues = async () => {
      try {
        const data = await getAllIssues();
        setIssues(data);
        setFilteredIssues(data);
      } catch (err) {
        console.error(err);
        setError(err.message || "Failed to fetch issues");
      } finally {
        setLoading(false);
      }
    };
    fetchIssues();
  }, []);

  // Apply filter and search
  useEffect(() => {
    let temp = [...issues];
    if (filter !== "ALL") temp = temp.filter((i) => i.status === filter);
    if (search.trim() !== "")
      temp = temp.filter(
        (i) =>
          i.title.toLowerCase().includes(search.toLowerCase()) ||
          i.description.toLowerCase().includes(search.toLowerCase())
      );
    setFilteredIssues(temp);
  }, [filter, search, issues]);

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this issue?")) return;
    try {
      await deleteIssue(id);
      setIssues((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center mt-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
        <span className="ml-4 text-gray-500">Loading issues...</span>
      </div>
    );

  if (error)
    return <p className="text-center mt-20 text-red-600 text-lg">{error}</p>;

  if (!issues.length)
    return (
      <p className="text-center mt-20 text-gray-500 text-lg">
        No issues reported yet.
      </p>
    );

  return (
    <div className="min-h-screen bg-emerald-50 dark:bg-gray-900 flex flex-col items-center p-4 sm:p-6">
      {/* Filter & Search */}
      <div className="flex w-full max-w-5xl justify-between items-center mb-6 gap-2 flex-wrap">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-2 border rounded-2xl bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 border-gray-200 dark:border-gray-700"
        >
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status.replace("_", " ")}
            </option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Search issues..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-4 py-2 rounded-2xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 flex-1 min-w-[200px]"
        />
      </div>

      {/* Table */}
      <div className="w-full max-w-5xl overflow-x-auto">
        <table className="min-w-full bg-white dark:bg-gray-800 rounded-2xl shadow-md border-collapse">
          <thead>
            <tr className="bg-gray-100 dark:bg-gray-700">
              <th className="text-left px-4 py-2">Title</th>
              <th className="text-left px-4 py-2">Status</th>
              <th className="px-4 py-2">Reported At</th>
              <th className="px-4 py-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredIssues.map((issue) => (
              <tr
                key={issue.id}
                className="border-t border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                <td className="px-4 py-2">{issue.title}</td>
                <td
                  className={`px-4 py-2 font-semibold text-center rounded ${statusColors[issue.status]}`}
                >
                  {issue.status.replace("_", " ")}
                </td>
                <td className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400">
                  {new Date(issue.reportedAt).toLocaleString()}
                </td>
                <td className="px-4 py-2 flex gap-2">
                  <button
                    onClick={() => router.push(`/Admin/issues/${issue.id}`)}
                    className="px-3 py-1 bg-[#fbaf19] text-white rounded-2xl shadow hover:shadow-lg transition"
                  >
                    View / Update
                  </button>
                  <button
                    onClick={() => handleDelete(issue.id)}
                    className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded-2xl shadow transition"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
