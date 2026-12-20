import { useState } from "react";
import { getErrorMessage } from "../api/client";
import { STATUSES } from "../utils/constants";

const toFormValues = (application) => ({
  company: application?.company || "",
  role: application?.role || "",
  status: application?.status || "Applied",
  deadline: application?.deadline ? application.deadline.slice(0, 10) : "",
  link: application?.link || "",
  location: application?.location || "",
});

export default function ApplicationForm({ initial, onSubmit, onCancel, submitLabel }) {
  const [form, setForm] = useState(toFormValues(initial));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.company.trim() || !form.role.trim()) {
      setError("Company and role are required");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSubmit({ ...form, deadline: form.deadline || null });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card form-grid" onSubmit={handleSubmit}>
      {error && <p className="error">{error}</p>}
      <label>
        Company
        <input name="company" value={form.company} onChange={handleChange} />
      </label>
      <label>
        Role
        <input name="role" value={form.role} onChange={handleChange} />
      </label>
      <label>
        Status
        <select name="status" value={form.status} onChange={handleChange}>
          {STATUSES.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      </label>
      <label>
        Deadline
        <input type="date" name="deadline" value={form.deadline} onChange={handleChange} />
      </label>
      <label>
        Job link
        <input name="link" value={form.link} onChange={handleChange} placeholder="https://" />
      </label>
      <label>
        Location
        <input name="location" value={form.location} onChange={handleChange} />
      </label>
      <div className="form-actions">
        <button className="btn" type="submit" disabled={saving}>
          {saving ? "Saving..." : submitLabel}
        </button>
        <button className="btn btn-ghost" type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}