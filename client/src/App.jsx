import { useEffect, useState } from "react";
import { Link, NavLink, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "./api";

const categories = ["All", "Rights", "Scheme", "Helpline", "Organization"];
const categoryLabels = {
  Rights: "Women's Rights",
  Scheme: "Government Schemes",
  Helpline: "Helplines",
  Organization: "Support Organizations"
};
const homeCategories = [
  { category: "Rights", label: "Women's Rights", description: "Understand protections under Indian law." },
  { category: "Scheme", label: "Government Schemes", description: "Find public programmes and eligibility details." },
  { category: "Helpline", label: "Helplines", description: "Reach services for guidance and urgent support." },
  { category: "Organization", label: "Support Organizations", description: "Explore places offering practical, legal or emotional support." }
];
const emptyResource = { title: "", category: "Rights", description: "", contactNumber: "", websiteLink: "" };

function getWebsiteTarget(url) {
  try {
    const hostname = new URL(url).hostname.replace(/^www\./, "");
    return hostname === "112.gov.in" ? "_self" : "_blank";
  } catch {
    return "_blank";
  }
}

function Header() {
  return <header className="header"><Link className="brand" to="/">HerSupport<span>.</span></Link>
    <nav><NavLink to="/">Home</NavLink><NavLink to="/resources">Resources</NavLink><NavLink to="/dashboard">Admin</NavLink></nav>
  </header>;
}

function Home() {
  return <main>
    <section className="hero"><div className="hero-content">
      <p className="eyebrow">WOMEN'S SUPPORT DIRECTORY · TAMIL NADU</p>
      <h1>Know your rights.<br/><em>Find a way forward.</em></h1>
      <p className="hero-copy">A clear starting point for legal information, public schemes, helplines and support services.</p>
      <div className="hero-actions"><Link className="primary-btn" to="/resources">Browse the directory <span aria-hidden="true">→</span></Link><span className="hero-note">Useful information. Official sources.</span></div>
    </div><aside className="hero-spotlight" aria-label="Emergency support information">
      <svg className="spotlight-doodle" viewBox="0 0 92 92" aria-hidden="true">
        <path d="M45 79c-2-17 1-31 6-43M49 61c-13 0-22-7-26-18 13-1 22 5 26 18Zm2-13c11-4 17-13 17-25-12 4-18 13-17 25ZM49 37c-9-5-13-14-10-24 10 5 14 13 10 24Zm3-1c2-10 9-16 20-17-1 11-8 18-20 17Zm-6 0c-10-2-17-9-18-20 11 2 17 9 18 20Z" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7"/>
        <circle cx="49" cy="37" r="4" fill="currentColor"/>
      </svg>
      <p className="spotlight-eyebrow">NEED HELP NOW?</p>
      <h2>Emergency<br/>response</h2>
      <p className="spotlight-number">112</p>
      <p>India's emergency response number for immediate assistance.</p>
      <a href="https://112.gov.in/" target="_self">Visit the official service <span aria-hidden="true">↗</span></a>
    </aside></section>
    <section className="section directory-section"><div className="section-heading"><div><p className="eyebrow">THE DIRECTORY</p><h2>Start with what you need</h2></div><Link className="section-link" to="/resources">All resources <span aria-hidden="true">→</span></Link></div>
      <div className="category-list">{homeCategories.map((item, index) => <Link className="category-card" to={`/resources?category=${item.category}`} key={item.category}>
        <span className="category-index">{String(index + 1).padStart(2, "0")}</span><div className="category-copy"><h3>{item.label}</h3><p>{item.description}</p></div><span className="category-arrow" aria-hidden="true">↗</span>
      </Link>)}</div>
    </section>
    <section className="about-section" aria-labelledby="about-title">
      <div className="about-illustration" aria-hidden="true">
        <svg viewBox="0 0 180 150">
          <path d="M91 130c-2-28 1-54 9-81M98 97c-21 1-35-9-42-27 21-1 35 9 42 27Zm2-17c18-7 27-21 25-41-19 6-28 20-25 41ZM96 49c-15-9-21-23-15-40 16 8 22 21 15 40Zm6-1c5-17 17-26 35-26-4 18-16 27-35 26ZM91 47C73 44 62 32 60 14c19 3 30 15 31 33Z" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
          <circle cx="97" cy="47" r="7" fill="currentColor"/>
          <path d="M62 131h72" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2"/>
        </svg>
      </div>
      <div className="about-copy">
        <p className="eyebrow">WHY HERSUPPORT EXISTS</p>
        <h2 id="about-title">Finding the right help shouldn't feel like guesswork.</h2>
        <p>HerSupport is a college project bringing official information about rights, schemes and support services together in one place.</p>
        <p className="about-source-note">Use this directory as a starting point, and confirm current details with the official service.</p>
      </div>
    </section>
  </main>;
}

function Resources() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(new URLSearchParams(location.search).get("category") || "All");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category !== "All") params.set("category", category);
    setLoading(true);
    setError("");
    apiRequest(`/resources?${params}`)
      .then(r => setItems(r.data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [search, category]);
  return <main className="page resource-page"><p className="eyebrow">THE DIRECTORY</p><h1>Explore resources</h1><p className="page-intro">Browse verified information and services. Use the filters to find a relevant starting point.</p>
    <div className="filters"><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search resources..." aria-label="Search resources"/>
      <select value={category} onChange={e => setCategory(e.target.value)}>{categories.map(c => <option key={c} value={c}>{categoryLabels[c] || c}</option>)}</select></div>
    {error && <p className="error">{error}. Check that the backend and MongoDB are running.</p>}
    {loading && <p className="muted" role="status">Loading resources...</p>}
    <div className="resource-grid">{items.map(item => <article className="resource-card" key={item._id}><span className="tag">{categoryLabels[item.category] || item.category}</span><h3>{item.title}</h3><p>{item.description}</p>
      {item.contactNumber && <p><b>Contact:</b> {item.contactNumber}</p>}
      {item.websiteLink && <p><a href={item.websiteLink} target={getWebsiteTarget(item.websiteLink)} rel="noreferrer">Official website ↗</a></p>}
      <Link to={`/resources/${item._id}`}>View details →</Link></article>)}</div>
    {!loading && !items.length && !error && <p className="empty">No resources found. Add resources from the admin dashboard.</p>}
  </main>;
}

function ResourceDetails() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { apiRequest(`/resources/${id}`).then(r => setItem(r.data)).catch(e => setError(e.message)); }, [id]);
  if (error) return <main className="page"><p className="error">{error}</p></main>;
  if (!item) return <main className="page">Loading resource...</main>;
  return <main className="page detail"><span className="tag">{categoryLabels[item.category] || item.category}</span><h1>{item.title}</h1><p>{item.description}</p>
    {item.contactNumber && <p><b>Contact:</b> {item.contactNumber}</p>}
    {item.websiteLink && <p><b>Official website:</b> <a href={item.websiteLink} target={getWebsiteTarget(item.websiteLink)} rel="noreferrer">{item.websiteLink}</a></p>}
    {item.dateAdded && <p className="muted"><b>Date added:</b> {new Date(item.dateAdded).toLocaleDateString()}</p>}
    <Link to="/resources">← Back to resources</Link></main>;
}

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  async function submit(e) {
    e.preventDefault(); setError("");
    try {
      await apiRequest("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
      navigate("/dashboard");
    } catch (err) { setError(err.message); }
  }
  return <main className="page narrow"><p className="eyebrow">ADMIN AREA</p><h1>Admin login</h1>
    <form className="form-card" onSubmit={submit}><label>Email<input type="email" required value={email} onChange={e => setEmail(e.target.value)}/></label>
      <label>Password<input type="password" required value={password} onChange={e => setPassword(e.target.value)}/></label>
      {error && <p className="error">{error}</p>}<button className="primary-btn">Login</button></form>
    <p className="muted">Public admin registration is disabled.</p>
  </main>;
}

function Dashboard() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState(emptyResource);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  async function load() {
    setError("");
    try { const r = await apiRequest("/resources"); setItems(r.data); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }
  useEffect(() => {
    let active = true;
    apiRequest("/auth/me")
      .then(() => { if (active) load(); })
      .catch(() => { if (active) navigate("/admin"); });
    return () => { active = false; };
  }, [navigate]);
  function change(e) { setForm(current => ({ ...current, [e.target.name]: e.target.value })); }
  function cancelEdit() {
    setEditingId("");
    setForm(emptyResource);
  }
  async function save(e) {
    e.preventDefault(); setError("");
    try {
      await apiRequest(editingId ? `/resources/${editingId}` : "/resources", {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(form)
      });
      cancelEdit();
      load();
    } catch (e) { setError(e.message); }
  }
  function edit(item) {
    setEditingId(item._id);
    setForm({
      title: item.title,
      category: item.category,
      description: item.description,
      contactNumber: item.contactNumber || "",
      websiteLink: item.websiteLink || ""
    });
  }
  async function remove(id) {
    if (!window.confirm("Delete this resource?")) return;
    setError("");
    try { await apiRequest(`/resources/${id}`, { method: "DELETE" }); load(); }
    catch (e) { setError(e.message); }
  }
  async function logout() {
    setError("");
    try {
      await apiRequest("/auth/logout", { method: "POST" });
      navigate("/admin");
    } catch (e) { setError(e.message); }
  }
  return <main className="page"><div className="section-heading"><div><p className="eyebrow">ADMIN AREA</p><h1>Dashboard</h1></div><button className="secondary-btn" onClick={logout}>Logout</button></div>
    <div className="dashboard-layout"><form className="form-card" onSubmit={save}><h2>{editingId ? "Edit resource" : "Add a resource"}</h2>
      <label>Title<input name="title" maxLength="160" required value={form.title} onChange={change}/></label>
      <label>Category<select name="category" value={form.category} onChange={change}>{categories.slice(1).map(c => <option key={c} value={c}>{categoryLabels[c]}</option>)}</select></label>
      <label>Description<textarea name="description" minLength="20" maxLength="2000" required value={form.description} onChange={change}/></label>
      <label>Contact number<input name="contactNumber" maxLength="60" value={form.contactNumber} onChange={change}/></label>
      <label>Official website<input name="websiteLink" type="url" pattern="https?://.+" maxLength="2048" placeholder="https://..." value={form.websiteLink} onChange={change}/></label>
      <div className="form-actions"><button className="primary-btn">{editingId ? "Update resource" : "Save resource"}</button>
        {editingId && <button className="secondary-btn" type="button" onClick={cancelEdit}>Cancel</button>}</div></form>
      <section><h2>Existing resources ({items.length})</h2>
        {loading && <p className="muted" role="status">Loading resources...</p>}
        {!loading && !items.length && <p className="muted">No resources have been added yet.</p>}
        {items.map(item => <div className="admin-item" key={item._id}><div><b>{item.title}</b><small>{categoryLabels[item.category] || item.category}</small></div><div className="admin-actions"><button className="edit-btn" type="button" onClick={() => edit(item)}>Edit</button><button className="delete-btn" type="button" onClick={() => remove(item._id)}>Delete</button></div></div>)}</section></div>
    {error && <p className="error">{error}</p>}
  </main>;
}

export default function App() {
  return <><Header/><Routes><Route path="/" element={<Home/>}/><Route path="/resources" element={<Resources/>}/><Route path="/resources/:id" element={<ResourceDetails/>}/><Route path="/admin" element={<AdminLogin/>}/><Route path="/dashboard" element={<Dashboard/>}/></Routes><footer>HerSupport • Women Support & Awareness Portal</footer></>;
}
