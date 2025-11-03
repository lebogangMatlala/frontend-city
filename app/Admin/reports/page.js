"use client";

import { useEffect, useState } from "react";
import {
  getReportSummary,
  getReportIssues,
  getTechnicianWorkload,
  getIssuesByDepartment,
} from "@/app/services/auth";
import ReportSummaryCards from "../../components/ReportSummaryCards";
import TechnicianWorkloadChart from "../../components/TechnicianWorkloadChart";
import IssuesByDepartmentChart from "../../components/IssuesByDepartmentChart";
import IssuesTable from "../../components/IssuesTable";

export default function ReportsDashboard() {
  const [summary, setSummary] = useState(null);
  const [issues, setIssues] = useState([]);
  const [workload, setWorkload] = useState([]);
  const [byDepartment, setByDepartment] = useState([]);

  const [tableFilters, setTableFilters] = useState({
    status: "ALL",
    department: "ALL",
  });

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const [summaryData, issuesData, workloadData, deptData] = await Promise.all([
          getReportSummary(),
          getReportIssues(),
          getTechnicianWorkload(),
          getIssuesByDepartment(),
        ]);
        setSummary(summaryData);
        setIssues(issuesData);
        setWorkload(workloadData);
        setByDepartment(deptData);
      } catch (error) {
        console.error("Failed to load reports:", error);
      }
    };
    fetchReports();
  }, []);

  if (!summary) return <div className="p-6 text-gray-600">Loading reports...</div>;

  const filteredTableIssues = issues.filter((issue) =>
    (tableFilters.status === "ALL" || issue.status === tableFilters.status) &&
    (tableFilters.department === "ALL" || issue.department === tableFilters.department)
  );

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setTableFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handlePrintTable = () => {
    const printContent = document.getElementById("issues-table").innerHTML;
    const win = window.open("", "", "width=900,height=700");
    win.document.write(`<html><head><title>Issues Table</title></head><body>${printContent}</body></html>`);
    win.document.close();
    win.print();
  };

  // -----------------------
  // Status & Department options
  // -----------------------
  const statusOptions = ["ALL", "OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"];
  const departmentOptions = ["ALL", "ROADS", "UNASSIGNED"]; // fixed as per API

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold mb-4">Admin Reports</h1>

      {/* Summary cards */}
      <ReportSummaryCards summary={summary} />

      {/* Charts */}
      <TechnicianWorkloadChart data={workload} />
      <IssuesByDepartmentChart data={byDepartment} />

      {/* Table filters */}
      <div className="flex flex-wrap gap-4 items-end mb-4">
        <div>
          <label className="block text-gray-700 mb-1">Status</label>
          <select
            name="status"
            value={tableFilters.status}
            onChange={handleFilterChange}
            className="border rounded px-3 py-2"
          >
            {statusOptions.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-gray-700 mb-1">Department</label>
          <select
            name="department"
            value={tableFilters.department}
            onChange={handleFilterChange}
            className="border rounded px-3 py-2"
          >
            {departmentOptions.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
        <button
          onClick={handlePrintTable}
          className="bg-[#fbaf19] text-white px-4 py-2 rounded hover:bg-[#e0a216]"
        >
          Print Table
        </button>
      </div>

      {/* Issues Table */}
      <div id="issues-table">
        <IssuesTable issues={filteredTableIssues} />
      </div>
    </div>
  );
}
