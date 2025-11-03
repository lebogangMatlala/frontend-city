"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Line } from "recharts";

const COLORS = {
  open: "#fbaf19",
  inProgress: "#60a5fa",
  resolved: "#4ade80",
};

export default function IssuesByDepartmentChart({ data }) {
  if (!data || !data.length) return <div>No data available</div>;

  return (
    <div className="bg-white p-4 rounded-2xl shadow-md border">
      <h2 className="text-lg font-semibold mb-4">Issues by Department</h2>
      <ResponsiveContainer width="100%" height={400}>
        <BarChart
          data={data}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="department" />
          <YAxis />
          <Tooltip />
          <Legend />
          
          {/* Stacked bars for statuses */}
          <Bar dataKey="openIssues" stackId="a" fill={COLORS.open} name="Open" />
          <Bar dataKey="inProgressIssues" stackId="a" fill={COLORS.inProgress} name="In Progress" />
          <Bar dataKey="resolvedIssues" stackId="a" fill={COLORS.resolved} name="Resolved" />
          
          {/* Line for total issues */}
          <Line type="monotone" dataKey="totalIssues" stroke="#f87171" strokeWidth={2} name="Total Issues" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
