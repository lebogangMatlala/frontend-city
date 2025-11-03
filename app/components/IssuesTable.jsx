export default function IssuesTable({ issues }) {
    return (
      <div className="bg-white p-4 rounded-2xl shadow-md border">
        <h2 className="text-lg font-semibold mb-4">Detailed Issues</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-100 text-left">
                <th className="p-2">Title</th>
                <th className="p-2">Status</th>
                <th className="p-2">Department</th>
                <th className="p-2">Technician</th>
                <th className="p-2">Reported</th>
                <th className="p-2">Updated</th>
              </tr>
            </thead>
            <tbody>
              {issues.map((i) => (
                <tr key={i.id} className="border-b hover:bg-gray-50">
                  <td className="p-2">{i.title}</td>
                  <td className="p-2">{i.status}</td>
                  <td className="p-2">{i.department}</td>
                  <td className="p-2">{i.workerName || "Unassigned"}</td>
                  <td className="p-2">{new Date(i.reportedAt).toLocaleString()}</td>
                  <td className="p-2">{new Date(i.updatedAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }
  