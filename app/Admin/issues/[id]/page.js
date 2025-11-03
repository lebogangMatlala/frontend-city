"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getAllIssues,
  getAllUsers,
  assignIssue,
  updateIssue,
  deleteIssue,
} from "@/app/services/auth";

export default function IssueDetailsPage({ params }) {
  const [resolvedParams, setResolvedParams] = useState(null);

  // Properly unwrap params
  useEffect(() => {
    async function resolveParams() {
      const p = await params;
      setResolvedParams(p);
    }
    resolveParams();
  }, [params]);

  const router = useRouter();
  const id = resolvedParams?.id;

  const [issue, setIssue] = useState(null);
  const [technicians, setTechnicians] = useState([]);
  const [selectedTech, setSelectedTech] = useState("");
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  // Fetch issue + technicians
  useEffect(() => {
    if (!id) return;

    const fetchIssueAndTechs = async () => {
      try {
        setLoading(true);
        const allIssues = await getAllIssues();
        const foundIssue = allIssues.find((i) => i.id.toString() === id);
        if (!foundIssue) throw new Error("Issue not found");
        setIssue(foundIssue);

        const allUsers = await getAllUsers();
        setTechnicians(allUsers.filter((u) => u.role === "TECHNICIAN"));
      } catch (err) {
        console.error(err);
        setError(err.message || "Failed to load issue");
      } finally {
        setLoading(false);
      }
    };

    fetchIssueAndTechs();
  }, [id]);

  // Assign technician
  const handleAssign = async () => {
    if (!selectedTech) return alert("Please select a technician");
    setAssigning(true);
    try {
      await assignIssue({ issueId: issue.id, technicianId: selectedTech });
      alert("Technician assigned successfully!");
      router.refresh();
    } catch (err) {
      console.error(err);
      alert(err.message || "Failed to assign technician");
    } finally {
      setAssigning(false);
    }
  };

  // Update issue
  const handleUpdate = async () => {
    setUpdating(true);
    try {
      const updatedIssue = await updateIssue(issue.id, issue);
      alert("Issue updated successfully!");
      setIssue(updatedIssue);
    } catch (err) {
      console.error(err);
      alert(err.message || "Failed to update issue");
    } finally {
      setUpdating(false);
    }
  };

  // Delete issue
  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this issue?")) return;
    setDeleting(true);
    try {
      await deleteIssue(issue.id);
      alert("Issue deleted successfully!");
      router.push("/Admin/issues");
    } catch (err) {
      console.error(err);
      alert(err.message || "Failed to delete issue");
    } finally {
      setDeleting(false);
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center mt-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
        <span className="ml-4 text-gray-500">Loading issue...</span>
      </div>
    );

  if (error)
    return <p className="text-center mt-20 text-red-600 text-lg">{error}</p>;

  return (
    <div className="min-h-screen p-6 bg-gray-50 dark:bg-gray-900 flex flex-col items-center">
      <button
        onClick={() => router.back()}
        className="mb-6 px-4 py-2 bg-white dark:bg-gray-800 rounded-2xl shadow-md hover:shadow-lg transition"
      >
        &larr; Back
      </button>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md p-6 w-full max-w-3xl border flex flex-col gap-4">
        <input
          type="text"
          value={issue.title}
          onChange={(e) => setIssue({ ...issue, title: e.target.value })}
          className="px-4 py-2 border rounded"
          placeholder="Title"
        />
        <textarea
          value={issue.description}
          onChange={(e) =>
            setIssue({ ...issue, description: e.target.value })
          }
          className="px-4 py-2 border rounded"
          placeholder="Description"
        />

        <select
          value={issue.status}
          onChange={(e) => setIssue({ ...issue, status: e.target.value })}
          className="px-4 py-2 border rounded"
        >
          <option value="OPEN">OPEN</option>
          <option value="IN_PROGRESS">IN_PROGRESS</option>
          <option value="CLOSED">CLOSED</option>
        </select>

        {/* Technician assignment */}
        <div className="flex gap-2">
          <select
            value={selectedTech}
            onChange={(e) => setSelectedTech(e.target.value)}
            className="px-4 py-2 border rounded flex-1"
          >
            <option value="">Select Technician</option>
            {technicians.map((tech) => (
              <option key={tech.id} value={tech.id}>
                {tech.name} {tech.department ? `(${tech.department})` : ""}
              </option>
            ))}
          </select>
          <button
            onClick={handleAssign}
            disabled={assigning}
            className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-2xl shadow disabled:opacity-50 transition"
          >
            {assigning ? "Assigning..." : "Assign"}
          </button>
        </div>

        {/* Action buttons */}
        <div className="flex gap-2 mt-2">
          <button
            onClick={handleUpdate}
            disabled={updating}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-2xl shadow disabled:opacity-50 transition"
          >
            {updating ? "Updating..." : "Update Issue"}
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-2xl shadow disabled:opacity-50 transition"
          >
            {deleting ? "Deleting..." : "Delete Issue"}
          </button>
        </div>
      </div>
    </div>
  );
}
