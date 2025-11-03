"use client";
import { useEffect, useState } from "react";
import { getUserIssues } from "@/app/services/auth";
import { useRouter } from "next/navigation";

export default function MyIssuesPage() {
  const [issues, setIssues] = useState([]);
  const [filteredIssues, setFilteredIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("ALL");
  const router = useRouter();

  useEffect(() => {
    const fetchIssues = async () => {
      try {
        const data = await getUserIssues();
        setIssues(data);
        setFilteredIssues(data);
      } catch (err) {
        console.error(err);
        setError(err.message || "Failed to fetch your issues");
      } finally {
        setLoading(false);
      }
    };
    fetchIssues();
  }, []);

  useEffect(() => {
    if (filter === "ALL") setFilteredIssues(issues);
    else setFilteredIssues(issues.filter(issue => issue.status === filter));
  }, [filter, issues]);

  const statusColors = {
    OPEN: "bg-red-100 text-red-800",
    IN_PROGRESS: "bg-yellow-100 text-yellow-800",
    CLOSED: "bg-green-100 text-green-800"
  };

  if (loading) return <p className="text-center mt-10 text-gray-500">Loading your reported issues...</p>;
  if (error) return <p className="text-center mt-10 text-red-600">{error}</p>;
  if (issues.length === 0) return <p className="text-center mt-10 text-gray-500">You haven’t reported any issues yet.</p>;

  return (
    <div className="min-h-screen bg-gradient-to-tr from-emerald-50 via-emerald-100 to-green-50 dark:bg-gray-900 flex flex-col items-center p-4 sm:p-6">
      {/* Back & Filter */}
      <div className="flex w-full max-w-5xl justify-between items-center mb-6">
        <button
          onClick={() => router.back()}
          className="px-4 py-2 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded-2xl shadow-md hover:shadow-lg transition"
        >
          &larr; Back
        </button>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-2 border rounded-2xl bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 border-gray-200 dark:border-gray-700"
        >
          <option value="ALL">All Statuses</option>
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block w-full max-w-5xl overflow-x-auto">
        <table className="min-w-full bg-white dark:bg-gray-800 rounded-2xl shadow-md border-collapse">
          <thead>
            <tr className="bg-gray-100 dark:bg-gray-700">
              <th className="text-left px-4 py-2">Title</th>
              <th className="text-left px-4 py-2">Description</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Reported At</th>
              <th className="px-4 py-2">Image</th>
            </tr>
          </thead>
          <tbody>
            {filteredIssues.map(issue => (
              <tr key={issue.id} className="border-t border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                <td className="px-4 py-2">{issue.title}</td>
                <td className="px-4 py-2">{issue.description}</td>
                <td className={`px-4 py-2 font-semibold text-center rounded ${statusColors[issue.status]}`}>
                  {issue.status.replace("_", " ")}
                </td>
                <td className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400">
                  {new Date(issue.reportedAt).toLocaleString()}
                </td>
                <td className="px-4 py-2">
                  {issue.images && issue.images.length > 0 ? (
                    <img
                      src={`data:${issue.images[0].photoType};base64,${issue.images[0].photo}`}
                      alt="Issue"
                      className="w-16 h-16 object-cover rounded cursor-pointer hover:scale-110 transition"
                      title="Click to enlarge"
                      onClick={() => window.open(`data:${issue.images[0].photoType};base64,${issue.images[0].photo}`,'_blank')}
                    />
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden grid gap-4 w-full max-w-5xl">
        {filteredIssues.map(issue => (
          <div
            key={issue.id}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-md p-5 hover:shadow-xl transition flex flex-col gap-3 border border-gray-100 dark:border-gray-700"
          >
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">{issue.title}</h2>
              <span className={`px-3 py-1 rounded-full font-semibold text-sm ${statusColors[issue.status]}`}>
                {issue.status.replace("_", " ")}
              </span>
            </div>
            <p className="text-gray-600 dark:text-gray-300">{issue.description}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Reported at: {new Date(issue.reportedAt).toLocaleString()}</p>
            {issue.images && issue.images.length > 0 ? (
              <img
                src={`data:${issue.images[0].photoType};base64,${issue.images[0].photo}`}
                alt="Issue"
                className="w-full h-48 object-cover rounded-2xl cursor-pointer hover:scale-105 transition"
                title="Click to enlarge"
                onClick={() => window.open(`data:${issue.images[0].photoType};base64,${issue.images[0].photo}`,'_blank')}
              />
            ) : (
              <span className="text-gray-400">No image</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
