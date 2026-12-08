import React from "react";
import { api } from "./api";

export default function Admin() {
  const [members, setMembers] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [selectedMember, setSelectedMember] = React.useState(null);
  const [adjustAmount, setAdjustAmount] = React.useState("");
  const [adjustType, setAdjustType] = React.useState("CREDIT");
  const [adjustDesc, setAdjustDesc] = React.useState("");
  const [newRole, setNewRole] = React.useState("USER");
  const [activeToggle, setActiveToggle] = React.useState(null);

  React.useEffect(() => {
    loadMembers();
  }, []);

  async function loadMembers() {
    try {
      setLoading(true);
      const data = await api.getMembers();
      setMembers(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleAdjust(e) {
    e.preventDefault();
    if (!selectedMember || !adjustAmount) return;
    try {
      await api.adminAdjust(selectedMember.id, {
        amount: Number(adjustAmount),
        type: adjustType,
        description: adjustDesc,
      });
      alert("Adjustment applied");
      loadMembers();
      setAdjustAmount("");
      setAdjustDesc("");
    } catch (e) {
      alert(e.message);
    }
  }

  async function handleRoleChange(memberId) {
    try {
      await api.adminSetRole(memberId, newRole);
      alert("Role updated");
      loadMembers();
    } catch (e) {
      alert(e.message);
    }
  }

  async function handleActiveChange(memberId, active) {
    try {
      await api.adminSetActive(memberId, active);
      alert("Status updated");
      loadMembers();
    } catch (e) {
      alert(e.message);
    }
  }

  if (loading) return <div className="text-center py-5">Loading…</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  return (
    <div className="container py-4">
      <h2 className="mb-4">Admin Dashboard</h2>
      <div className="table-responsive">
        <table className="table table-striped table-hover align-middle">
          <thead>
            <tr>
              <th>ID</th>
              <th>Email</th>
              <th>Name</th>
              <th>Wallet</th>
              <th>Role</th>
              <th>Active</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m.id}>
                <td>{m.id}</td>
                <td>{m.email}</td>
                <td>{m.fullName}</td>
                <td>₹{Number(m.walletBalance).toFixed(2)}</td>
                <td>
                  <select
                    className="form-select form-select-sm"
                    value={m.role}
                    onChange={() => setNewRole(m.role === "ADMIN" ? "USER" : "ADMIN")}
                    onBlur={() => handleRoleChange(m.id)}
                  >
                    <option value="USER">USER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </td>
                <td>
                  <input
                    type="checkbox"
                    checked={m.active}
                    onChange={() => setActiveToggle(m.id)}
                    onBlur={() => activeToggle === m.id && handleActiveChange(m.id, !m.active)}
                  />
                </td>
                <td>
                  <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => setSelectedMember(m)}
                    data-bs-toggle="modal"
                    data-bs-target="#adjustModal"
                  >
                    Adjust
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Adjust Modal */}
      <div className="modal fade" id="adjustModal" tabIndex="-1">
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Adjust Wallet: {selectedMember?.fullName}</h5>
              <button type="button" className="btn-close" data-bs-dismiss="modal" />
            </div>
            <form onSubmit={handleAdjust}>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Type</label>
                  <select className="form-select" value={adjustType} onChange={(e) => setAdjustType(e.target.value)}>
                    <option value="CREDIT">Credit</option>
                    <option value="DEBIT">Debit</option>
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">Amount</label>
                  <input type="number" step="0.01" className="form-control" value={adjustAmount} onChange={(e) => setAdjustAmount(e.target.value)} required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Description</label>
                  <input type="text" className="form-control" value={adjustDesc} onChange={(e) => setAdjustDesc(e.target.value)} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                <button type="submit" className="btn btn-primary">Apply</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}