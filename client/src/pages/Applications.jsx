import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../api/client";
import ApplicationForm from "../components/ApplicationForm";
import { STATUSES, formatDate } from "../utils/constants";

export default function Applications() {
  const [items, setItems] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [filters, setFilters] = useState({ search: "", status: "" });
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/applications", { params: { ...filters, page } });
      setItems(data.items);
      setPages(data.pages);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setFilters({ ...filters, search: searchInput.trim() });
  };

  const handleStatusFilter = (e) => {
    setPage(1);
    setFilters({ ...filters, status: e.target.value });
  };

  const handleCreate = async (payload) => {
    await api.post("/applications", payload);
    setShowForm(false);
    setPage(1);
    await load();
  };

  const handleStatusChange = async (application, status) => {
    try {
      await api.put(`/applications/${application._id}`, {
        company: application.company,
        role: application.role,
        status,
      });
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <section>
      <div className="page-head">
        <h2>Applications</h2>
        <button className="btn" onClick={() => setShowForm(!showForm)}>
          {showForm ? "Close" : "Add application"}
        </button>
      </div>

      {showForm && (
        <ApplicationForm
          submitLabel="Save application"
          onSubmit={handleCreate}
          onCancel={() => setShowForm(false)}
        />
      )}

      <div className="filters">
        <form onSubmit={handleSearch} className="search-form">
          <input
            placeholder="Search company or role"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <button className="btn" type="submit">Search</button>
        </form>
        <select value={filters.status} onChange={handleStatusFilter}>
          <option value="">All statuses</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p className="center-text">Loading...</p>}
      {!loading && items.length === 0 && <p className="muted">No applications found.</p>}

      <ul className="plain-list">
        {items.map((application) => (
          <li className="card list-row" key={application._id}>
            <div>
              <Link to={`/applications/${application._id}`} className="item-title">
                {application.company}
              </Link>
              <div className="muted">{application.role}</div>
              <div className="muted">Deadline: {formatDate(application.deadline)}</div>
            </div>
            <select
              value={application.status}
              onChange={(e) => handleStatusChange(application, e.target.value)}
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </li>
        ))}
      </ul>

      {pages > 1 && (
        <div className="pagination">
          <button className="btn btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Previous
          </button>
          <span>Page {page} of {pages}</span>
          <button className="btn btn-ghost" disabled={page >= pages} onClick={() => setPage(page + 1)}>
            Next
          </button>
        </div>
      )}
    </section>
  );
}