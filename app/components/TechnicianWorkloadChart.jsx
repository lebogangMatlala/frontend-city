import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function TechnicianWorkloadChart({ data }) {
  return (
    <div className="bg-white p-4 rounded-2xl shadow-md border">
      <h2 className="text-lg font-semibold mb-4">Technician Workload</h2>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="technicianName" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="assignedIssues" fill="#fbaf19" name="Assigned" />
          <Bar dataKey="completedIssues" fill="#4ade80" name="Completed" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
