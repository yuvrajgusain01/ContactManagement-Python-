import { useEffect, useMemo, useState } from "react";
import { BookUser, Search, Plus, LogOut, Users, UserRound, Mail, Phone, MapPin, Pencil, Trash2, X, ContactRound, LayoutDashboard, Menu, RefreshCw } from "lucide-react";
import api from "../api";
import { useAuth } from "../context/AuthContext";

const emptyForm = { contactName: "", email: "", phone: "", address: "" };

function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((x) => x[0]?.toUpperCase()).join("") || "?";
}

export default function Dashboard() {
  const { logout } = useAuth();
  const [contacts, setContacts] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [toast, setToast] = useState("");
  const [mobileNav, setMobileNav] = useState(false);

  async function loadContacts() {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/contacts");
      setContacts(response.data);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        return;
      }
      setError(err.response?.data?.detail || "Could not load contacts. Check that your backend is running.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadContacts(); }, []);

  const filtered = useMemo(() => contacts.filter((c) =>
    [c.contactName, c.email, c.phone, c.address].filter(Boolean).some((v) => String(v).toLowerCase().includes(query.toLowerCase()))
  ), [contacts, query]);

  function openCreate() {
    setEditing(null); setForm(emptyForm); setFormError(""); setModal(true);
  }

  function openEdit(contact) {
    setEditing(contact); setForm({
      contactName: contact.contactName || "", email: contact.email || "",
      phone: contact.phone || "", address: contact.address || ""
    }); setFormError(""); setModal(true);
  }

  async function saveContact(e) {
    e.preventDefault();
    setSaving(true); setFormError("");
    const payload = {
      contactName: form.contactName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: form.address.trim() || null
    };
    try {
      if (editing) await api.put(`/contact/${editing.contactId}`, payload);
      else await api.post("/contact", payload);
      setModal(false);
      setToast(editing ? "Contact updated successfully" : "Contact added successfully");
      await loadContacts();
      setTimeout(() => setToast(""), 2800);
    } catch (err) {
      const detail = err.response?.data?.detail;
      setFormError(Array.isArray(detail) ? detail.map((x) => x.msg).join(", ") : (detail || "Unable to save contact."));
    } finally {
      setSaving(false);
    }
  }

  async function removeContact(contact) {
    if (!window.confirm(`Delete ${contact.contactName}? This cannot be undone.`)) return;
    try {
      await api.delete(`/contact/${contact.contactId}`);
      setContacts((old) => old.filter((c) => c.contactId !== contact.contactId));
      setToast("Contact deleted");
      setTimeout(() => setToast(""), 2500);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to delete contact.");
    }
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "show" : ""}`}>
        <div className="brand"><span className="brand-icon"><BookUser size={20}/></span> contactly</div>
        <div className="side-label">WORKSPACE</div>
        <button className="side-link selected" onClick={() => setMobileNav(false)}><LayoutDashboard size={18}/> Overview</button>
        <button className="side-link" onClick={() => {openCreate();setMobileNav(false);}}><Plus size={18}/> Add contact</button>
        <div className="sidebar-bottom">
          <div className="side-tip"><div className="tip-icon"><ShieldCheckIcon/></div><strong>Your space, secured</strong><p>Your contact list is private to your account.</p></div>
          <button className="side-link logout-link" onClick={logout}><LogOut size={18}/> Sign out</button>
          <div className="profile-mini"><div className="avatar avatar-small">Y</div><div><strong>Your workspace</strong><span>Personal account</span></div></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu icon-btn" onClick={() => setMobileNav(!mobileNav)} aria-label="Toggle menu"><Menu size={20}/></button>
          <div className="breadcrumb">Workspace <span>/</span> <strong>Contacts</strong></div>
          <div className="top-actions"><span className="secure-label"><span className="online-dot"/> Secure session</span><button className="icon-btn" title="Refresh contacts" onClick={loadContacts}><RefreshCw size={17}/></button><button className="top-logout" onClick={logout}><LogOut size={16}/> Sign out</button></div>
        </header>

        <div className="content-wrap">
          <section className="welcome-row">
            <div><span className="eyebrow">YOUR PERSONAL DIRECTORY</span><h1>Contacts <span className="title-spark">✳</span></h1><p>Keep your important people organized and easy to find.</p></div>
            <button className="primary-btn add-main" onClick={openCreate}><Plus size={18}/> Add contact</button>
          </section>

          <section className="stats-grid">
            <div className="stat-card"><div className="stat-icon purple"><Users size={19}/></div><div><span>Total contacts</span><strong>{contacts.length}</strong></div><div className="stat-mark">01</div></div>
            <div className="stat-card"><div className="stat-icon peach"><ContactRound size={19}/></div><div><span>Showing results</span><strong>{filtered.length}</strong></div><div className="stat-mark">02</div></div>
            <div className="stat-card accent-stat"><div className="stat-icon green"><ShieldCheckIcon/></div><div><span>Account status</span><strong className="status-text">Protected</strong></div><div className="stat-mark">03</div></div>
          </section>

          <section className="contacts-section">
            <div className="section-heading"><div><h2>Your directory</h2><p>A tidy place for all your connections.</p></div><div className="search-box"><Search size={17}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search contacts..." /><kbd>⌘ K</kbd></div></div>
            {error && <div className="alert error">{error} <button onClick={loadContacts}>Try again</button></div>}
            {loading ? <div className="loading-state"><span className="spinner"/> Loading your contacts...</div> :
              filtered.length === 0 ? <div className="empty-state"><div className="empty-icon"><UserRound size={27}/></div><h3>{query ? "No matching contacts" : "Your directory is ready"}</h3><p>{query ? "Try another name, email or phone number." : "Add your first contact and start building your directory."}</p>{!query && <button className="primary-btn" onClick={openCreate}><Plus size={17}/> Add your first contact</button>}</div> :
              <div className="contact-grid">{filtered.map((contact, index) => <article className="contact-card" key={contact.contactId}>
                <div className="contact-card-top"><div className={`avatar avatar-${index % 5}`}>{initials(contact.contactName)}</div><div className="contact-actions"><button className="icon-btn subtle" title="Edit contact" onClick={() => openEdit(contact)}><Pencil size={16}/></button><button className="icon-btn subtle danger-hover" title="Delete contact" onClick={() => removeContact(contact)}><Trash2 size={16}/></button></div></div>
                <h3>{contact.contactName}</h3><span className="contact-tag">CONTACT</span>
                <div className="contact-details"><div><Mail size={15}/><span>{contact.email}</span></div><div><Phone size={15}/><span>{contact.phone}</span></div>{contact.address && <div><MapPin size={15}/><span>{contact.address}</span></div>}</div>
                <div className="card-footer"><span>Contact ID #{contact.contactId}</span><button onClick={() => openEdit(contact)}>Edit details <Pencil size={13}/></button></div>
              </article>)}</div>
            }
          </section>
          <footer className="page-footer"><span>© {new Date().getFullYear()} Contactly</span><span><span className="online-dot"/> Your data is scoped to your account</span></footer>
        </div>
      </main>

      {modal && <div className="modal-backdrop" onMouseDown={(e) => {if (e.target === e.currentTarget) setModal(false);}}>
        <section className="modal-card"><div className="modal-head"><div><span className="eyebrow">{editing ? "UPDATE DETAILS" : "NEW CONNECTION"}</span><h2>{editing ? "Edit contact" : "Add a contact"}</h2><p>{editing ? "Keep this person's information up to date." : "Add someone to your personal directory."}</p></div><button className="icon-btn" onClick={() => setModal(false)} aria-label="Close"><X size={19}/></button></div>
          <form className="contact-form" onSubmit={saveContact}>
            <label>Full name<input autoFocus name="contactName" value={form.contactName} onChange={(e) => setForm({...form, contactName:e.target.value})} placeholder="e.g. Aditi Sharma" minLength="5" maxLength="20" required /></label>
            <label>Email address<input type="email" name="email" value={form.email} onChange={(e) => setForm({...form, email:e.target.value})} placeholder="aditi@example.com" required /></label>
            <label>Phone number<input name="phone" value={form.phone} onChange={(e) => setForm({...form, phone:e.target.value})} placeholder="10-digit mobile number" pattern="[6-9][0-9]{9}" maxLength="10" required /></label>
            <label>Address <span className="optional">(optional)</span><input name="address" value={form.address} onChange={(e) => setForm({...form, address:e.target.value})} placeholder="City or full address" minLength="5" maxLength="100" /></label>
            {formError && <div className="alert error">{formError}</div>}
            <div className="modal-buttons"><button type="button" className="secondary-btn" onClick={() => setModal(false)}>Cancel</button><button className="primary-btn" disabled={saving}>{saving ? "Saving..." : editing ? "Save changes" : "Add contact"} <ArrowIcon/></button></div>
          </form>
        </section>
      </div>}
      {toast && <div className="toast"><span className="toast-check">✓</span>{toast}</div>}
    </div>
  );
}

function ShieldCheckIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></svg>;
}
function ArrowIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14m-7-7 7 7-7 7"/></svg>;
}