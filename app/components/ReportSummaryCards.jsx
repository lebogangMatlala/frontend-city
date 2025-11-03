export default function ReportSummaryCards({ summary, onCardClick }) {
    const cards = [
      { label: "Total Issues", value: summary.totalIssues, key: "total" },
      { label: "Open Issues", value: summary.openIssues, key: "open" },
      { label: "Resolved Issues", value: summary.resolvedIssues, key: "resolved" },
      { label: "In Progress", value: summary.inProgressIssues, key: "inProgress" },
    ];
  
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div
            key={c.key}
            onClick={() => onCardClick(c.key)}
            className="bg-white p-4 rounded-2xl shadow-md border text-center hover:shadow-lg transition cursor-pointer"
          >
            <p className="text-gray-600">{c.label}</p>
            <h2 className="text-2xl font-semibold text-[#fbaf19]">{c.value}</h2>
          </div>
        ))}
      </div>
    );
  }
  