import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../api/client";
import ApplicationForm from "../components/ApplicationForm";
import { formatDate } from "../utils/constants";

export default function ApplicationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [application, setApplication] = useState(null);
  const [notes, setNotes] = useState([]);
  const [noteText, setNoteText] = useState("");
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [appRes, notesRes] = await Promise.all([
        api.get(`/applications/${id}`),
        api.get(`/applications/${id}/notes`),
      ]);
      setApplication(appRes.data.application);
      setNotes(notesRes.data.notes);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpdate = async (payload) => {
    await api.put(`/applications/${id}`, payload);
    setEditing(false);
    await load();
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this application and its notes?")) return;
    try {
      await api.delete(`/applications/${id}`);
      navigate("/applications");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    try {
      await api.post(`/applications/${id}/notes`, { text: noteText });
      setNoteText("");
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDeleteNote = async (noteId) => {
    try {
      await api.delete(`/notes/${noteId}`);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (error && !application) {
    return (
      <div>
        <p className="error">{error}</p>
        <Link to="/applications">Back to applications</Link>
      </div>
    );
  }
  if (!application) return <p className="center-text">Loading...</p>;

  return (
    <section>
      <Link to="/applications">Back to applications</Link>
      {error && <p className="error">{error}</p>}

      {editing ? (
        <ApplicationForm
          initial={application}
          submitLabel="Update"
          onSubmit={handleUpdate}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <div className="card">
          <div className="page-head">
            <h2>{application.company}</h2>
            <div>
              <button className="btn" onClick={() => setEditing(true)}>Edit</button>{" "}
              <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
            </div>
          </div>
          <p>{application.role}</p>
          <p className="muted">Status: {application.status}</p>
          <p className="muted">Applied: {formatDate(application.appliedDate)}</p>
          <p className="muted">Deadline: {formatDate(application.deadline)}</p>
          <p className="muted">Location: {application.location || "-"}</p>
          {application.link && (
            <a href={application.link} target="_blank" rel="noopener noreferrer">
              View posting
            </a>
          )}
        </div>
      )}

      <h3>Status history</h3>
      <ul className="plain-list">
        {application.statusHistory.map((entry) => (
          <li className="muted" key={entry._id}>
            {entry.status} on {formatDate(entry.changedAt)}
          </li>
        ))}
      </ul>

      <h3>Notes</h3>
      <form className="search-form" onSubmit={handleAddNote}>
        <input
          placeholder="Write a note"
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          maxLength={1000}
        />
        <button className="btn" type="submit">Add</button>
      </form>
      {notes.length === 0 && <p className="muted">No notes yet.</p>}
      <ul className="plain-list">
        {notes.map((note) => (
          <li className="card list-row" key={note._id}>
            <div>
              <div>{note.text}</div>
              <div className="muted">{formatDate(note.createdAt)}</div>
            </div>
            <button className="btn btn-ghost" onClick={() => handleDeleteNote(note._id)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}