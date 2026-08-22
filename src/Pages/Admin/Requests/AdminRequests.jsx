import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiInbox, FiPhone, FiAlertTriangle, FiCheckCircle, FiPlus,
} from "react-icons/fi";
import DataTable from "../../../Components/Admin/DataTable/DataTable";
import serviceRequestsApi from "../../../Services/api/serviceRequestsApi";
import { useToast } from "../../../context/ToastContext";
import "../Tips/AdminTips.css";
import "../Contacts/AdminContacts.css";
import "./AdminRequests.css";

const KINDS = [
  { key: "appointments", label: "Clinic Appointments" },
  { key: "mobile-vet", label: "Mobile Vet" },
];

const STATUSES = ["new", "contacted", "confirmed", "completed", "cancelled"];

// Editable after the admin has spoken to the client. Mobile-vet-only fields are
// simply absent from an appointment request and skipped.
const EDITABLE = [
  { key: "ownerName", label: "Owner Name" },
  { key: "phone", label: "Phone" },
  { key: "petName", label: "Pet Name" },
  { key: "breed", label: "Breed", kind: "mobile-vet" },
  { key: "age", label: "Age", kind: "mobile-vet" },
  { key: "weight", label: "Weight", kind: "mobile-vet" },
  { key: "preferredDay", label: "Preferred Day", kind: "appointments" },
  { key: "preferredTime", label: "Preferred Time" },
  { key: "address", label: "Address", kind: "mobile-vet" },
  { key: "additionalNotes", label: "Client Notes", kind: "mobile-vet" },
];

const fmtDate = (v) => (v ? new Date(v).toLocaleDateString() : "—");

const AdminRequests = () => {
  const [kind, setKind] = useState("appointments");
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({});
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [viewing, setViewing] = useState(null);
  const [draft, setDraft] = useState({});
  const [noteText, setNoteText] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const { addToast } = useToast();

  const fetchItems = useCallback(async () => {
    try {
      setLoading(true);
      const res = await serviceRequestsApi.list(kind, { limit: 100, status: statusFilter });
      setItems(res.data || []);
      setStats(res.stats || {});
    } catch {
      addToast("Failed to load requests", "error");
    } finally {
      setLoading(false);
    }
  }, [kind, statusFilter, addToast]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const open = (item) => {
    setViewing(item);
    setDraft({});
    setNoteText("");
  };

  const setStatus = async (item, status) => {
    try {
      const res = await serviceRequestsApi.update(kind, item._id, { status });
      if (viewing?._id === item._id) setViewing(res.data);
      fetchItems();
    } catch {
      addToast("Failed to update status", "error");
    }
  };

  const saveDraft = async () => {
    if (!viewing || Object.keys(draft).length === 0) return;
    try {
      setSaving(true);
      const res = await serviceRequestsApi.update(kind, viewing._id, draft);
      setViewing(res.data);
      setDraft({});
      addToast("Details updated", "success");
      fetchItems();
    } catch (err) {
      addToast(err?.response?.data?.message || "Failed to save changes", "error");
    } finally {
      setSaving(false);
    }
  };

  const addNote = async () => {
    if (!viewing || !noteText.trim()) return;
    try {
      setSaving(true);
      const res = await serviceRequestsApi.addNote(kind, viewing._id, noteText.trim());
      setViewing(res.data);
      setNoteText("");
      addToast("Note added", "success");
    } catch {
      addToast("Failed to add note", "error");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await serviceRequestsApi.remove(kind, deleteTarget._id);
      addToast("Request deleted", "success");
      setDeleteTarget(null);
      fetchItems();
    } catch {
      addToast("Failed to delete request", "error");
    }
  };

  const columns = [
    {
      header: "Owner",
      accessor: "ownerName",
      render: (v, item) => (
        <span className="at-title">
          {item.isEmergency && (
            <FiAlertTriangle size={13} className="ar-emergency-icon" title="Emergency" />
          )}
          {v}
        </span>
      ),
    },
    { header: "Phone", accessor: "phone" },
    {
      header: "Pet",
      accessor: "petName",
      render: (v, item) => `${v} (${item.petType})`,
    },
    { header: "Reason", accessor: "reason" },
    {
      header: "When",
      accessor: kind === "appointments" ? "preferredDay" : "preferredDate",
      render: (v, item) =>
        `${kind === "appointments" ? v || "—" : fmtDate(v)} ${item.preferredTime || ""}`.trim(),
    },
    {
      header: "Status",
      accessor: "status",
      render: (v, item) => (
        <select
          className={`ar-status ar-status-${v}`}
          value={v}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => { e.stopPropagation(); setStatus(item, e.target.value); }}
        >
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      ),
    },
    { header: "Received", accessor: "createdAt", render: fmtDate },
  ];

  const fields = EDITABLE.filter((f) => !f.kind || f.kind === kind);

  return (
    <motion.div
      className="admin-page"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Booking Requests</h1>
          <p className="admin-page-subtitle">
            Appointment and mobile vet requests submitted from the website
          </p>
        </div>
      </div>

      <div className="ar-tabs">
        {KINDS.map((k) => (
          <button
            key={k.key}
            type="button"
            className={`ar-tab${kind === k.key ? " ar-tab--on" : ""}`}
            onClick={() => { setKind(k.key); setViewing(null); }}
          >
            {k.label}
          </button>
        ))}
        <select
          className="ar-filter"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {!loading && (
        <div className="at-stats">
          <div className="at-stat-card">
            <FiInbox size={18} />
            <div>
              <p className="at-stat-value">{stats.new || 0}</p>
              <p className="at-stat-label">New</p>
            </div>
          </div>
          <div className="at-stat-card">
            <FiPhone size={18} />
            <div>
              <p className="at-stat-value">{stats.contacted || 0}</p>
              <p className="at-stat-label">Contacted</p>
            </div>
          </div>
          <div className="at-stat-card">
            <FiCheckCircle size={18} />
            <div>
              <p className="at-stat-value">{stats.confirmed || 0}</p>
              <p className="at-stat-label">Confirmed</p>
            </div>
          </div>
          <div className="at-stat-card">
            <FiCheckCircle size={18} />
            <div>
              <p className="at-stat-value">{stats.completed || 0}</p>
              <p className="at-stat-label">Completed</p>
            </div>
          </div>
        </div>
      )}

      <DataTable
        data={items}
        columns={columns}
        loading={loading}
        onView={open}
        onDelete={(item) => setDeleteTarget(item)}
      />

      <AnimatePresence>
        {viewing && (
          <motion.div
            className="admin-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setViewing(null)}
          >
            <motion.div
              className="admin-modal ar-view"
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3>
                {viewing.petName} — {viewing.reason}
                {viewing.isEmergency && <span className="ar-badge-emergency">Emergency</span>}
              </h3>
              <p className="ac-view-email">
                {viewing.ownerName} · {viewing.phone} · received {fmtDate(viewing.createdAt)}
              </p>

              {viewing.photo?.url && (
                <img className="ar-photo" src={viewing.photo.url} alt={viewing.petName} />
              )}
              {viewing.coords?.lat != null && (
                <a
                  className="ar-maplink"
                  href={`https://maps.google.com/?q=${viewing.coords.lat},${viewing.coords.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open shared GPS location
                </a>
              )}

              <div className="ar-grid">
                <label className="ar-field">
                  <span>Status</span>
                  <select
                    value={viewing.status}
                    onChange={(e) => setStatus(viewing, e.target.value)}
                  >
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </label>
                {fields.map((f) => (
                  <label className="ar-field" key={f.key}>
                    <span>{f.label}</span>
                    <input
                      type="text"
                      value={draft[f.key] ?? viewing[f.key] ?? ""}
                      onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))}
                    />
                  </label>
                ))}
              </div>

              <div className="admin-modal-actions">
                <button
                  className="aa-submit"
                  disabled={saving || Object.keys(draft).length === 0}
                  onClick={saveDraft}
                >
                  {saving ? "Saving…" : "Save changes"}
                </button>
              </div>

              <p className="ar-notes-heading">Intervention notes</p>
              {viewing.notes?.length > 0 ? (
                <ul className="ar-notes">
                  {viewing.notes.map((n) => (
                    <li key={n._id}>
                      <p>{n.text}</p>
                      <small>
                        {n.by?.name || "Admin"} · {new Date(n.at).toLocaleString()}
                      </small>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="ar-empty">No notes yet.</p>
              )}

              <textarea
                className="es-input es-textarea ar-note-input"
                placeholder="What happened on this intervention?"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
              />
              <div className="admin-modal-actions">
                <button className="at-btn-secondary" onClick={() => setViewing(null)}>Close</button>
                <button className="aa-submit" disabled={saving || !noteText.trim()} onClick={addNote}>
                  <FiPlus size={13} /> Add note
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleteTarget && (
          <motion.div
            className="admin-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDeleteTarget(null)}
          >
            <motion.div
              className="admin-modal"
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3>Delete request?</h3>
              <p>
                The request from &ldquo;{deleteTarget.ownerName}&rdquo; will be permanently removed.
              </p>
              <div className="admin-modal-actions">
                <button className="at-btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
                <button className="at-btn-danger" onClick={confirmDelete}>Delete</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default AdminRequests;
