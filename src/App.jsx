import { useEffect, useState, useCallback } from "react";
import { api, walletApi, transferApi, bankApi, withdrawalApi, sectionApi, adminApi, uploadFile } from "./api";
import Admin from "./Admin.jsx";
import Home from "./Home.jsx";

const Text = ({ children }) => <div className="prose">{children}</div>;

function Brand({ s }) {
  return (
    <div className="brand">
      {s.logo_url ? <img src={s.logo_url} alt={`${s.site_title || "Krest Victory"} logo`} /> : <span className="brand-crest" aria-hidden="true">KV</span>}
      <span>{s.site_title || "Krest Victory"}</span>
    </div>
  );
}

async function submitAuth(mode, fields, resetToken) {
  if (mode === "forgot") {
    const result = await api("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email: fields.email }),
    });
    return { kind: "message", nextMode: "sent", message: result.message };
  }
  if (mode === "reset") {
    if (fields.password !== fields.confirmPassword) throw new Error("Passwords do not match");
    await api("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token: resetToken, newPassword: fields.password }),
    });
    return { kind: "message", nextMode: "login", message: "Password reset. You can now sign in.", clearUrl: true };
  }
  return { kind: "authenticated", user: await api(`/api/auth/${mode}`, { method: "POST", body: JSON.stringify(fields) }) };
}

function AuthFields({ mode, fields, set }) {    
  const signup = mode === "signup";
  const showEmail = signup || mode === "forgot";
  return (
    <>
      {(mode === "login" || signup) && <div className="mb-3">
        <label className="form-label" htmlFor="uid">User ID</label>
        <input id="uid" className="form-control" value={fields.userId} onChange={set("userId")} autoComplete="username" minLength={4} maxLength={30} pattern="[A-Za-z0-9_]{4,30}" title="Use 4-30 letters, numbers or underscores" required />
      </div>}
      {signup && <div className="mb-3">
        <label className="form-label" htmlFor="dn">Name</label>
        <input id="dn" className="form-control" value={fields.displayName} onChange={set("displayName")} />
      </div>}
      {showEmail && <div className="mb-3">
        <label className="form-label" htmlFor="em">Email</label>
        <input id="em" type="email" className="form-control" value={fields.email} onChange={set("email")} autoComplete="email" required={mode === "forgot"} />
      </div>}
      {(mode === "login" || signup || mode === "reset") && <div className="mb-3">
        <label className="form-label" htmlFor="pw">{mode === "reset" ? "New password" : "Password"}</label>
        <input id="pw" type="password" className="form-control" value={fields.password} onChange={set("password")}
               autoComplete={signup || mode === "reset" ? "new-password" : "current-password"} minLength={signup || mode === "reset" ? 8 : undefined} required />
        {(signup || mode === "reset") && <div className="form-text">At least 8 characters.</div>}
      </div>}
      {mode === "reset" && <div className="mb-3">
        <label className="form-label" htmlFor="confirm-pw">Confirm new password</label>
        <input id="confirm-pw" type="password" className="form-control" value={fields.confirmPassword} onChange={set("confirmPassword")} autoComplete="new-password" minLength={8} required />
      </div>}
    </>
  );
}

function Auth({ s, onAuth }) {
  const [mode, setMode] = useState(() => window.location.pathname === "/reset-password" ? "reset" : "login");
  const [f, setF] = useState({ userId: "", email: "", displayName: "", password: "", confirmPassword: "" });
  const [err, setErr] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const resetToken = new URLSearchParams(window.location.hash.slice(1)).get("token") || "";

  const submit = async (e) => {
    e.preventDefault();
    setErr(""); setNotice("");
    setBusy(true);
    try {
      const result = await submitAuth(mode, f, resetToken);
      if (result.kind === "authenticated") onAuth(result.user);
      else {
        if (result.clearUrl) window.history.replaceState({}, "", "/");
        setNotice(result.message);
        setMode(result.nextMode);
      }
    } catch (error_) {
      setErr(error_.message);
    } finally {
      setBusy(false);
    }
  };

  const signup = mode === "signup";
  const sent = mode === "sent";
  const buttonLabel = {
    login: "Log in",
    signup: "Create account",
    forgot: "Send reset link",
    reset: "Reset password",
  }[mode] || "Continue";
  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={submit}>
        <div className="auth-mark"><span className="brand-crest" aria-hidden="true">KV</span></div>
        <h1>{s.site_title || "Krest Victory"}</h1>
        <p className="auth-tagline">{s.tagline}</p>
        {sent ? <output className="alert alert-info d-block">{notice}</output> : <AuthFields mode={mode} fields={f} set={set} />}
        {err && <div className="alert alert-danger py-2" role="alert">{err}</div>}
        {!sent && notice && <output className="alert alert-info d-block">{notice}</output>}
        {!sent && <button type="submit" className="btn btn-main w-100" disabled={busy}>
          {buttonLabel}
        </button>}
        {mode === "login" && <>
          <button type="button" className="btn btn-link w-100 mt-2" onClick={() => { setErr(""); setMode("forgot"); }}>Forgot password?</button>
          <button type="button" className="btn btn-link w-100 mt-1" onClick={() => { setErr(""); setMode("signup"); }}>Create a new account</button>
        </>}
        {(signup || mode === "forgot" || sent || mode === "reset") && <button type="button" className="btn btn-link w-100 mt-2" onClick={() => { setErr(""); setNotice(""); setMode("login"); }}>
          Back to sign in
        </button>}
      </form>
    </div>
  );
}

function Account({ user, onProfile }) {
  const [profile, setProfile] = useState({ displayName: user.displayName || "", email: user.email || "" });
  const [f, setF] = useState({ oldPassword: "", newPassword: "" });
  const [msg, setMsg] = useState("");
  const saveProfile = async (e) => {
    e.preventDefault();
    try { const updated = await api("/api/auth/profile", { method: "PUT", body: JSON.stringify(profile) }); onProfile(updated); setMsg("Profile saved."); }
    catch (error_) { setMsg(error_.message); }
  };
  const submit = async (e) => {
    e.preventDefault();
    try {
      await api("/api/auth/change-password", { method: "POST", body: JSON.stringify(f) });
      setMsg("Password changed.");
      setF({ oldPassword: "", newPassword: "" });
    } catch (error_) { setMsg(error_.message); }
  };
  return (
    <div className="row g-3 mt-2">
      <form onSubmit={saveProfile} className="card-plain col-lg-5">
        <h3 className="h5">Member profile</h3><label className="form-label" htmlFor="profile-name">Display name</label>
        <input id="profile-name" className="form-control mb-2" maxLength={60} value={profile.displayName} onChange={(e) => setProfile({ ...profile, displayName: e.target.value })} />
        <label className="form-label" htmlFor="profile-email">Email address</label><input id="profile-email" type="email" className="form-control mb-3" maxLength={120} value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
        <button type="submit" className="btn btn-main">Save profile</button>
      </form>
      <form onSubmit={submit} className="card-plain col-lg-5">
        <h3 className="h5">Change password</h3>
        <input type="password" className="form-control mb-2" placeholder="Current password" autoComplete="current-password"
               value={f.oldPassword} onChange={(e) => setF({ ...f, oldPassword: e.target.value })} required />
        <input type="password" className="form-control mb-2" placeholder="New password (8+ characters)" autoComplete="new-password"
               value={f.newPassword} onChange={(e) => setF({ ...f, newPassword: e.target.value })} minLength={8} required />
        <button type="submit" className="btn btn-main">Save password</button>
        {msg && <output className="mt-2 small d-block">{msg}</output>}
      </form>
    </div>
  );
}

function Wallet({ user }) {
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    const load = async () => {
      try {
        const [w, txs] = await Promise.all([walletApi.getMe(), walletApi.getTransactions()]);
        setWallet(w);
        setTransactions(txs);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user.userId]);

  const formatAmount = (amount, type) => {
    const prefix = type === "CREDIT" ? "+" : "-";
    return `${prefix}₹${Number(amount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;
  };

  if (loading) return <div className="text-center py-5">Loading wallet...</div>;

  return (
    <div>
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card-plain text-center p-4">
            <div className="text-secondary small">Wallet Balance</div>
            <div className="price">{wallet ? `₹${Number(wallet.balance).toLocaleString("en-IN", { minimumFractionDigits: 2 })}` : "₹0.00"}</div>
          </div>
        </div>
      </div>

      <div className="card-plain">
        <div className="d-flex gap-2 flex-wrap mb-3">
          <button className={`btn btn-sm ${activeTab === "overview" ? "btn-main" : "btn-outline-secondary"}`} onClick={() => setActiveTab("overview")}>Overview</button>
          <button className={`btn btn-sm ${activeTab === "transactions" ? "btn-main" : "btn-outline-secondary"}`} onClick={() => setActiveTab("transactions")}>All Transactions</button>
          <button className={`btn btn-sm ${activeTab === "credits" ? "btn-main" : "btn-outline-secondary"}`} onClick={() => setActiveTab("credits")}>Credits</button>
          <button className={`btn btn-sm ${activeTab === "debits" ? "btn-main" : "btn-outline-secondary"}`} onClick={() => setActiveTab("debits")}>Debits</button>
        </div>

        {activeTab === "overview" && (
          <div className="row g-3">
            <div className="col-md-6">
              <h4 className="h6 text-success">Recent Credits</h4>
              <div className="table-responsive">
                <table className="table table-sm">
                  <thead><tr><th>Date</th><th>Description</th><th>Amount</th></tr></thead>
                  <tbody>
                    {transactions.filter(t => t.type === "CREDIT").slice(0, 5).map(t => (
                      <tr key={t.id}>
                        <td>{new Date(t.createdAt).toLocaleDateString()}</td>
                        <td>{t.description || "-"}</td>
                        <td className="text-success">+₹{Number(t.amount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="col-md-6">
              <h4 className="h6 text-danger">Recent Debits</h4>
              <div className="table-responsive">
                <table className="table table-sm">
                  <thead><tr><th>Date</th><th>Description</th><th>Amount</th></tr></thead>
                  <tbody>
                    {transactions.filter(t => t.type === "DEBIT").slice(0, 5).map(t => (
                      <tr key={t.id}>
                        <td>{new Date(t.createdAt).toLocaleDateString()}</td>
                        <td>{t.description || "-"}</td>
                        <td className="text-danger">-₹{Number(t.amount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {["transactions", "credits", "debits"].includes(activeTab) && (
          <div className="table-responsive">
            <table className="table table-hover">
              <thead>
                <tr><th>Date</th><th>Type</th><th>Description</th><th>Amount</th><th>Balance After</th><th>Ref ID</th></tr>
              </thead>
              <tbody>
                {transactions
                  .filter(t => activeTab === "transactions" || t.type === activeTab.toUpperCase())
                  .map(t => (
                    <tr key={t.id}>
                      <td>{new Date(t.createdAt).toLocaleString()}</td>
                      <td><span className={`badge ${t.type === "CREDIT" ? "bg-success" : "bg-danger"}`}>{t.type}</span></td>
                      <td>{t.description || "-"}</td>
                      <td className={t.type === "CREDIT" ? "text-success" : "text-danger"}>
                        {formatAmount(t.amount, t.type)}
                      </td>
                      <td>₹{Number(t.balanceAfter).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                      <td><small>{t.referenceId || "-"}</small></td>
                    </tr>
                  ))}
              </tbody>
            </table>
            {transactions.length === 0 && <p className="text-center text-secondary py-4">No transactions found</p>}
          </div>
        )}
      </div>
    </div>
  );
}

function Transfers({ user }) {
  const [sent, setSent] = useState([]);
  const [received, setReceived] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ toUserId: "", amount: "", description: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [s, r] = await Promise.all([transferApi.getSent(), transferApi.getReceived()]);
        setSent(s);
        setReceived(r);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await transferApi.initiate(form.toUserId, form.amount, form.description);
      setShowModal(false);
      setForm({ toUserId: "", amount: "", description: "" });
      const [s, r] = await Promise.all([transferApi.getSent(), transferApi.getReceived()]);
      setSent(s);
      setReceived(r);
    } catch (e) {
      setError(e.message);
    }
  };

  if (loading) return <div className="text-center py-5">Loading transfers...</div>;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="h5 mb-0">Fund Transfers</h3>
        <button className="btn btn-main btn-sm" onClick={() => setShowModal(true)}>New Transfer</button>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <div className="card-plain p-3">
            <div className="text-secondary small">Sent Transfers</div>
            <div className="h4">{sent.length}</div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card-plain p-3">
            <div className="text-secondary small">Received Transfers</div>
            <div className="h4">{received.length}</div>
          </div>
        </div>
      </div>

      <div className="card-plain">
        <div className="d-flex gap-2 flex-wrap mb-3">
          <button className={`btn btn-sm ${sent.length > 0 ? "btn-main" : "btn-outline-secondary"}`} onClick={() => setSent(sent)}>Sent</button>
          <button className={`btn btn-sm ${received.length > 0 ? "btn-main" : "btn-outline-secondary"}`} onClick={() => setReceived(received)}>Received</button>
        </div>

        <div className="table-responsive">
          <table className="table table-hover">
            <thead>
              <tr><th>Date</th><th>Counterparty</th><th>Amount</th><th>Status</th><th>Description</th><th>Ref ID</th></tr>
            </thead>
            <tbody>
              {[...sent, ...received].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map(t => (
                <tr key={t.id}>
                  <td>{new Date(t.createdAt).toLocaleString()}</td>
                  <td>
                    {t.fromUserId === user.userId ? (
                      <span className="text-danger">To: {t.toUserId}</span>
                    ) : (
                      <span className="text-success">From: {t.fromUserId}</span>
                    )}
                  </td>
                  <td className={t.fromUserId === user.userId ? "text-danger" : "text-success"}>
                    {t.fromUserId === user.userId ? "-" : "+"}₹{Number(t.amount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </td>
                  <td><span className={`badge ${t.status === "COMPLETED" ? "bg-success" : t.status === "PENDING" ? "bg-warning" : "bg-danger"}`}>{t.status}</span></td>
                  <td>{t.description || "-"}</td>
                  <td><small>{t.referenceId}</small></td>
                </tr>
              ))}
            </tbody>
          </table>
          {sent.length === 0 && received.length === 0 && <p className="text-center text-secondary py-4">No transfers yet</p>}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-card card-plain" onClick={e => e.stopPropagation()}>
            <h4 className="h5 mb-3">New Transfer</h4>
            {error && <div className="alert alert-danger py-2 mb-3">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Recipient User ID</label>
                <input type="text" className="form-control" value={form.toUserId} onChange={e => setForm({ ...form, toUserId: e.target.value })} required />
              </div>
              <div className="mb-3">
                <label className="form-label">Amount (₹)</label>
                <input type="number" step="0.01" min="0.01" className="form-control" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} required />
              </div>
              <div className="mb-3">
                <label className="form-label">Description</label>
                <textarea className="form-control" rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="d-flex gap-2 justify-content-end">
                <button type="button" className="btn btn-outline-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-main">Transfer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function BankAccounts({ user }) {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ accountHolderName: "", accountNumber: "", ifscCode: "", bankName: "", branchName: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const data = await bankApi.getMyAccounts();
        setAccounts(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (editing) {
        await bankApi.update(editing.id, form);
      } else {
        await bankApi.create(form);
      }
      setShowModal(false);
      setEditing(null);
      setForm({ accountHolderName: "", accountNumber: "", ifscCode: "", bankName: "", branchName: "" });
      const data = await bankApi.getMyAccounts();
      setAccounts(data);
    } catch (e) {
      setError(e.message);
    }
  };

  const handleEdit = (acc) => {
    setEditing(acc);
    setForm({ accountHolderName: acc.accountHolderName, accountNumber: "", ifscCode: acc.ifscCode, bankName: acc.bankName, branchName: acc.branchName || "" });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this bank account?")) return;
    try {
      await bankApi.delete(id);
      const data = await bankApi.getMyAccounts();
      setAccounts(data);
    } catch (e) {
      alert(e.message);
    }
  };

  if (loading) return <div className="text-center py-5">Loading bank accounts...</div>;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="h5 mb-0">Bank Accounts</h3>
        <button className="btn btn-main btn-sm" onClick={() => { setEditing(null); setForm({ accountHolderName: "", accountNumber: "", ifscCode: "", bankName: "", branchName: "" }); setShowModal(true); }}>Add Account</button>
      </div>

      <div className="card-plain">
        <div className="table-responsive">
          <table className="table table-hover">
            <thead>
              <tr><th>Account Holder</th><th>Account Number</th><th>Bank / Branch</th><th>IFSC</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {accounts.map(acc => (
                <tr key={acc.id}>
                  <td>{acc.accountHolderName}</td>
                  <td>{acc.accountNumber}</td>
                  <td>{acc.bankName} {acc.branchName ? ` - ${acc.branchName}` : ""}</td>
                  <td>{acc.ifscCode}</td>
                  <td><span className={`badge ${acc.status === "APPROVED" ? "bg-success" : acc.status === "PENDING" ? "bg-warning" : "bg-danger"}`}>{acc.status}</span></td>
                  <td>
                    <div className="d-flex gap-1">
                      {acc.status !== "APPROVED" && <button className="btn btn-sm btn-outline-primary" onClick={() => handleEdit(acc)}>Edit</button>}
                      {acc.status !== "APPROVED" && <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(acc.id)}>Delete</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {accounts.length === 0 && <p className="text-center text-secondary py-4">No bank accounts added yet</p>}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => { setShowModal(false); setEditing(null); setForm({ accountHolderName: "", accountNumber: "", ifscCode: "", bankName: "", branchName: "" }); }}>
          <div className="modal-card card-plain" onClick={e => e.stopPropagation()}>
            <h4 className="h5 mb-3">{editing ? "Edit" : "Add"} Bank Account</h4>
            {error && <div className="alert alert-danger py-2 mb-3">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Account Holder Name</label>
                <input type="text" className="form-control" value={form.accountHolderName} onChange={e => setForm({ ...form, accountHolderName: e.target.value })} required />
              </div>
              <div className="mb-3">
                <label className="form-label">Account Number</label>
                <input type="text" className="form-control" value={form.accountNumber} onChange={e => setForm({ ...form, accountNumber: e.target.value })} placeholder={editing ? "Re-enter account number" : "Account number"} required />
              </div>
              <div className="mb-3">
                <label className="form-label">IFSC Code</label>
                <input type="text" className="form-control" value={form.ifscCode} onChange={e => setForm({ ...form, ifscCode: e.target.value })} required />
              </div>
              <div className="mb-3">
                <label className="form-label">Bank Name</label>
                <input type="text" className="form-control" value={form.bankName} onChange={e => setForm({ ...form, bankName: e.target.value })} required />
              </div>
              <div className="mb-3">
                <label className="form-label">Branch Name</label>
                <input type="text" className="form-control" value={form.branchName} onChange={e => setForm({ ...form, branchName: e.target.value })} />
              </div>
              <div className="d-flex gap-2 justify-content-end">
                <button type="button" className="btn btn-outline-secondary" onClick={() => { setShowModal(false); setEditing(null); setForm({ accountHolderName: "", accountNumber: "", ifscCode: "", bankName: "", branchName: "" }); }}>Cancel</button>
                <button type="submit" className="btn btn-main">{editing ? "Update" : "Add"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Withdrawals({ user }) {
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ amount: "", bankAccountId: "" });
  const [accounts, setAccounts] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [w, a] = await Promise.all([withdrawalApi.getMyWithdrawals(), bankApi.getApproved()]);
        setWithdrawals(w);
        if (a) setAccounts([a]);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await withdrawalApi.create(form.amount, form.bankAccountId || null);
      setShowModal(false);
      setForm({ amount: "", bankAccountId: "" });
      const w = await withdrawalApi.getMyWithdrawals();
      setWithdrawals(w);
    } catch (e) {
      setError(e.message);
    }
  };

  if (loading) return <div className="text-center py-5">Loading withdrawals...</div>;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="h5 mb-0">Withdrawal Requests</h3>
        <button className="btn btn-main btn-sm" onClick={() => setShowModal(true)}>New Request</button>
      </div>

      <div className="card-plain">
        <div className="table-responsive">
          <table className="table table-hover">
            <thead>
              <tr><th>Date</th><th>Amount</th><th>Status</th><th>Bank Account</th><th>Notes</th></tr>
            </thead>
            <tbody>
              {withdrawals.map(w => (
                <tr key={w.id}>
                  <td>{new Date(w.createdAt).toLocaleString()}</td>
                  <td>₹{Number(w.amount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                  <td><span className={`badge ${w.status === "PAID" ? "bg-success" : w.status === "APPROVED" ? "bg-primary" : w.status === "REJECTED" ? "bg-danger" : "bg-warning"}`}>{w.status}</span></td>
                  <td>{w.bankAccountId || "Not specified"}</td>
                  <td>{w.adminNotes || w.rejectionReason || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {withdrawals.length === 0 && <p className="text-center text-secondary py-4">No withdrawal requests yet</p>}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-card card-plain" onClick={e => e.stopPropagation()}>
            <h4 className="h5 mb-3">New Withdrawal Request</h4>
            {error && <div className="alert alert-danger py-2 mb-3">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Amount (₹)</label>
                <input type="number" step="0.01" min="0.01" className="form-control" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} required />
              </div>
              <div className="mb-3">
                <label className="form-label">Bank Account</label>
                <select className="form-select" value={form.bankAccountId} onChange={e => setForm({ ...form, bankAccountId: e.target.value })}>
                  <option value="">Select approved account</option>
                  {accounts.map(a => <option key={a.id} value={a.id}>{a.accountHolderName} - {a.accountNumber}</option>)}
                </select>
              </div>
              <div className="d-flex gap-2 justify-content-end">
                <button type="button" className="btn btn-outline-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-main">Submit</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Site({ s, user, onLogout, onProfile }) {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("home");

  useEffect(() => {
    const load = async () => {
      try {
        const [sectionsData] = await Promise.all([sectionApi.getPublished()]);
        setSections(sectionsData);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const tabs = user.role === "ADMIN" ? ["home", "wallet", "transfers", "bank", "withdrawals", "account", "admin"] : ["home", "wallet", "transfers", "bank", "withdrawals", "account"];
  const tabLabels = { home: "Home", wallet: "Wallet", transfers: "Transfers", bank: "Bank Accounts", withdrawals: "Withdrawals", account: "Account", admin: "Admin" };

  const renderSection = (section) => {
    switch (section.type) {
      case "HERO_BANNER":
        return (
          <section className="hero" key={section.id}>
            <div className="container">
              <div className="hero-mark"><Brand s={s} /></div>
              <p className="eyebrow">A MEMBERS COMMUNITY</p>
              <h1>{section.content || s.tagline || "Building Dreams · Building Future"}</h1>
              {section.bannerUrl && <img src={section.bannerUrl} alt="" className="mt-3" style={{ maxWidth: "100%", borderRadius: "8px" }} />}
              <span className="hero-rule" aria-hidden="true">✦ ───────── ❧ ───────── ✦</span>
            </div>
          </section>
        );
      case "COMPANY_INTRO":
        return (
          <div className="card-plain my-3" key={section.id}>
            <h2 className="section-title"><span>About Us</span>{section.title}</h2>
            <Text>{section.content}</Text>
            {section.imageUrl && <img src={section.imageUrl} alt="" className="mt-3" style={{ maxWidth: "100%", borderRadius: "8px" }} />}
          </div>
        );
      case "PACKAGES":
        return (
          <div className="card-plain my-3" key={section.id}>
            <h2 className="section-title"><span>Our Packages</span>{section.title}</h2>
            <Text>{section.content}</Text>
            <div className="row g-3 mt-3">
              {section.items?.map((item, i) => (
                <div className="col-md-6 col-lg-4" key={i}>
                  <div className="card-plain h-100">
                    <h3 className="h5">{item.title}</h3>
                    {item.price && <div className="price">₹{item.price}</div>}
                    {item.image && <img src={item.image} alt={item.title} className="package-image" />}
                    <Text>{item.description}</Text>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case "REFERRAL_INFO":
      case "LEVEL_INCOME":
      case "BONANZA_INFO":
      case "SUCCESS_STORIES":
        return (
          <div className="card-plain my-3" key={section.id}>
            <h2 className="section-title"><span>{section.title}</span>{section.title}</h2>
            <Text>{section.content}</Text>
            {section.imageUrl && <img src={section.imageUrl} alt="" className="mt-3" style={{ maxWidth: "100%", borderRadius: "8px" }} />}
          </div>
        );
      case "ANNOUNCEMENTS":
        return (
          <div className="card-plain my-3" key={section.id}>
            <h2 className="section-title"><span>Announcements</span>{section.title}</h2>
            <Text>{section.content}</Text>
          </div>
        );
      case "CONTACT_INFO":
        return (
          <div className="card-plain my-3" key={section.id}>
            <h2 className="section-title"><span>Contact Us</span>{section.title}</h2>
            <Text>{section.content}</Text>
            {s.contact_text && <Text>{s.contact_text}</Text>}
          </div>
        );
      case "FOOTER":
        return (
          <footer className="footer mt-5" key={section.id}>
            <div className="container">
              <Text>{section.content || s.thank_you_text || "Thank you for being part of our community."}</Text>
              <div className="text-center mt-3 text-secondary small">© 2026 {s.site_title || "Krest Victory"}. All rights reserved.</div>
            </div>
          </footer>
        );
      default:
        return (
          <div className="card-plain my-3" key={section.id}>
            <h2 className="section-title"><span>{section.title}</span>{section.title}</h2>
            <Text>{section.content}</Text>
            {section.imageUrl && <img src={section.imageUrl} alt="" className="mt-3" style={{ maxWidth: "100%", borderRadius: "8px" }} />}
            {section.bannerUrl && <img src={section.bannerUrl} alt="" className="mt-3" style={{ maxWidth: "100%", borderRadius: "8px" }} />}
          </div>
        );
    }
  };

  const content = activeTab === "home" ? (
    <Home user={user} />
  ) : activeTab === "wallet" ? (
    <Wallet user={user} />
  ) : activeTab === "transfers" ? (
    <Transfers user={user} />
  ) : activeTab === "bank" ? (
    <BankAccounts user={user} />
  ) : activeTab === "withdrawals" ? (
    <Withdrawals user={user} />
  ) : activeTab === "account" ? (
    <Account user={user} onProfile={onProfile} />
  ) : activeTab === "admin" ? (
    <Admin />
  ) : null;

  return (
    <>
      <header className="topbar">
        <div className="container d-flex justify-content-between align-items-center py-2">
          <Brand s={s} />
          <div className="small">
            {user.displayName || user.userId} <button className="btn btn-sm btn-outline-light ms-2" onClick={onLogout}>Log out</button>
          </div>
        </div>
        <nav className="container tabs" aria-label="Sections">
          {tabs.map((k) => (
            <button key={k} className={`tab ${activeTab === k ? "active" : ""}`} onClick={() => setActiveTab(k)}>{tabLabels[k]}</button>
          ))}
        </nav>
      </header>

      <main className="container pb-4">
        {["wallet", "transfers", "bank", "withdrawals"].includes(activeTab) && (
          <div className="alert alert-warning demo-money-notice mt-3" role="note">
            <strong>DEMO ONLY:</strong> These balances and requests are simulated. No real payment or bank transfer is performed. Do not enter real bank account details or use these balances as money.
          </div>
        )}
        {content}
      </main>
    </>
  );
}

export default function App() {
  const [settings, setSettings] = useState({});
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user") || "null"));
  const [showWelcome, setShowWelcome] = useState(false);

  useEffect(() => { api("/api/public/settings").then(setSettings).catch(() => {}); }, []);
  useEffect(() => { document.title = settings.site_title || "Krest Victory"; }, [settings]);

  const login = (u) => {
    localStorage.setItem("token", u.token);
    localStorage.setItem("user", JSON.stringify(u));
    setUser(u);
    setShowWelcome(true);
  };
  const logout = () => { localStorage.clear(); setUser(null); setShowWelcome(false); };

  const updateProfile = (profile) => {
    const updated = { ...user, ...profile };
    localStorage.setItem("user", JSON.stringify(updated));
    setUser(updated);
  };

  return (
    <>
      {user && showWelcome && (
        <div className="modal-overlay" onClick={() => setShowWelcome(false)}>
          <div className="modal-card card-plain" onClick={e => e.stopPropagation()}>
            <div className="brand-crest" aria-hidden="true" style={{ fontSize: "3rem", marginBottom: "1rem" }}>KV</div>
            <h2 className="h4 mb-3">Welcome back, {user.displayName || user.userId}</h2>
            <p className="mb-4">You're logged in to {settings.site_title || "Krest Victory"}. Your dashboard is ready.</p>
            <button type="button" className="btn btn-main w-100" onClick={() => setShowWelcome(false)}>Continue</button>
          </div>
        </div>
      )}
      {user ? <Site s={settings} user={user} onLogout={logout} onProfile={updateProfile} /> : <Auth s={settings} onAuth={login} />}
    </>
  );
}