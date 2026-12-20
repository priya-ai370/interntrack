import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../api/client";
import { formatDate, daysLeft } from "../utils/constants";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/applications/stats")
      .then((res) => setStats(res.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!stats) return <p className="center-text">Loading...</p>;

  return (
    <section>
      <h2>Dashboard</h2>
      <div className="stat-grid">
        <div className="card stat">
          <span className="stat-number">{stats.total}</span>
          <span className="muted">Total applications</span>
        </div>
        {Object.entries(stats.byStatus).map(([status, count]) => (
          <div className="card stat" key={status}>
            <span className="stat-number">{count}</span>
            <span className="muted">{status}</span>
          </div>
        ))}
      </div>

      <h3>Deadlines in the next 7 days</h3>
      {stats.upcoming.length === 0 ? (
        <p className="muted">No upcoming deadlines.</p>
      ) : (
        <ul className="plain-list">
          {stats.upcoming.map((item) => (
            <li className="card list-row" key={item._id}>
              <Link to={`/applications/${item._id}`}>
                {item.company} - {item.role}
              </Link>
              <span>{formatDate(item.deadline)} ({daysLeft(item.deadline)})</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}