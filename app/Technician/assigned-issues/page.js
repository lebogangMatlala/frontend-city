"use client";
import { useEffect, useState } from "react";
import { getAssignedIssues, updateIssueTech } from "@/app/services/auth";
import { motion } from "framer-motion";
import { Edit, Save, X } from "lucide-react";

export default function AssignedIssuesPage() {
  const [issues, setIssues] = useState([]);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [form, setForm] = useState({});
  const [message, setMessage] = useState("");
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) return;
    const user = JSON.parse(storedUser);
    setUserId(user.id);
  }, []);

  useEffect(() => {
    if (userId) loadIssues();
  }, [userId]);

  const loadIssues = async () => {
    try {
      const data = await getAssignedIssues(userId);
      setIssues(data);
    } catch (err) {
      console.error("Error loading issues:", err);
    }
  };

  const openIssue = (issue) => {
    setSelectedIssue(issue);
    setForm({
      status: issue.status,
      comments: issue.comments || "",
    });
    setMessage("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdate = async () => {
    try {
      await updateIssueTech(selectedIssue.id, form);
      setMessage("✅ Issue updated successfully!");
      loadIssues();
    } catch (err) {
      setMessage("❌ " + (err.message || "Update failed"));
    }
  };

  const navigateToLocation = () => {
    if (!selectedIssue) return;
    const { latitude, longitude } = selectedIssue;
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`, "_blank");
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 flex justify-center">
      <div className="max-w-6xl w-full bg-white rounded-2xl shadow-md p-6">
        <h1 className="text-2xl font-bold mb-4">Assigned Issues</h1>

        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="p-3">Title</th>
                <th className="p-3">Description</th>
                <th className="p-3">Status</th>
                <th className="p-3">Priority</th>
                <th className="p-3">Category</th>
                <th className="p-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {issues.map((issue) => (
                <tr key={issue.id} className="border-t hover:bg-gray-50">
                  <td className="p-3">{issue.title}</td>
                  <td className="p-3">{issue.description}</td>
                  <td className="p-3">{issue.status}</td>
                  <td className="p-3">{issue.priority}</td>
                  <td className="p-3">{issue.category}</td>
                  <td className="p-3 flex justify-center gap-2">
                    <button
                      onClick={() => openIssue(issue)}
                      className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
                    >
                      <Edit size={18} /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Issue Detail Modal */}
        {selectedIssue && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 backdrop-blur-sm z-50">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white p-6 rounded-xl shadow-lg w-full max-w-xl"
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Issue Details</h2>
                <button onClick={() => setSelectedIssue(null)}><X size={20} /></button>
              </div>

              <div className="space-y-3">
                <p><strong>Title:</strong> {selectedIssue.title}</p>
                <p><strong>Description:</strong> {selectedIssue.description}</p>
                <p><strong>Category:</strong> {selectedIssue.category}</p>
                <p><strong>Priority:</strong> {selectedIssue.priority}</p>
                <p><strong>Reported At:</strong> {new Date(selectedIssue.reportedAt).toLocaleString()}</p>

                <label className="block font-medium">Status:</label>
                <select name="status" value={form.status} onChange={handleChange} className="w-full border p-2 rounded">
                  <option value="OPEN">OPEN</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="RESOLVED">RESOLVED</option>
                </select>

                <label className="block font-medium">Comments:</label>
                <textarea
                  name="comments"
                  value={form.comments}
                  onChange={handleChange}
                  placeholder="Add comments after work is done"
                  className="w-full border p-2 rounded"
                  rows={3}
                ></textarea>

                <label className="block font-medium">Location:</label>
                <div className="w-full h-48 border rounded overflow-hidden">
                  <iframe
                    width="100%"
                    height="100%"
                    frameBorder="0"
                    src={`https://www.google.com/maps?q=${selectedIssue.latitude},${selectedIssue.longitude}&hl=es;z=14&output=embed`}
                    allowFullScreen
                  />
                </div>

                <button
                  onClick={navigateToLocation}
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded flex items-center justify-center gap-2 mt-2"
                >
                  Navigate to Location
                </button>

                {message && (
                  <p className={`text-center font-medium ${message.includes("✅") ? "text-green-600" : "text-red-600"}`}>
                    {message}
                  </p>
                )}

                <div className="flex justify-end gap-2 pt-3">
                  <button
                    onClick={handleUpdate}
                    className="px-3 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1"
                  >
                    <Save size={16} /> Save
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}
