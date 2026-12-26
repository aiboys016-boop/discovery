import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, RefreshCw, AlertCircle, Trash2, Users as UsersIcon } from 'lucide-react';
import AdminLayout from '../components/admin/AdminLayout';
import { deleteItem, getAllUsersAdmin, updateUserRoleAdmin } from '../api/adminApi';
import { formatDate } from '../utils/adminFormat';

const ROLES = ['user', 'tourist', 'trekker', 'partner', 'owner', 'guide', 'admin'];

const ROLE_BADGE = {
  admin: 'bg-purple-50 text-purple-800 border-purple-200',
  partner: 'bg-amber-50 text-amber-800 border-amber-200',
  owner: 'bg-amber-50 text-amber-800 border-amber-200',
  guide: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  trekker: 'bg-sky-50 text-sky-800 border-sky-200',
  tourist: 'bg-beige text-text-dark border-border-light',
  user: 'bg-beige text-text-dark border-border-light',
};

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [loadFailed, setLoadFailed] = useState(false);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    setLoadFailed(false);
    try {
      const res = await getAllUsersAdmin();
      if (!res?.success || !Array.isArray(res.data)) throw new Error('Unexpected users response');
      setUsers(res.data);
    } catch (err) {
      setUsers([]);
      setLoadFailed(true);
      setError(err.response?.status === 404
        ? 'Users API is unavailable (HTTP 404). The live backend may need updating.'
        : err.response?.data?.message || 'Could not load users. Try refreshing.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return users.filter((u) => {
      const r = u.role || 'user';
      if (roleFilter !== 'all' && r !== roleFilter) return false;
      if (!term) return true;
      return [u.name, u.email, u.phone, r].join(' ').toLowerCase().includes(term);
    });
  }, [users, search, roleFilter]);

  const handleRoleChange = async (id, role) => {
    try {
      const res = await updateUserRoleAdmin(id, role);
      if (res?.success === false) {
        setError(res.message || 'Could not update role.');
        return;
      }
      setUsers((prev) => prev.map((u) => (u._id === id ? { ...u, role } : u)));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update user role.');
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Remove user "${user.name || user.email}"?`)) return;
    try {
      await deleteItem('users', user._id);
      setUsers((prev) => prev.filter((u) => u._id !== user._id));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not remove user.');
    }
  };

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-2xl font-black text-text-dark">Users</h2>
          <p className="text-sm text-muted-text">
            {loading ? 'Loading…' : loadFailed ? 'Account list unavailable' : `${filtered.length} of ${users.length} accounts`}
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          className="self-start sm:self-auto p-2.5 rounded-xl bg-white border border-border-light hover:bg-beige"
          aria-label="Refresh"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-3 mb-4">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-text" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email or role…"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-border-light text-sm focus:outline-none focus:ring-2 focus:ring-forest-green/20"
          />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {['all', ...ROLES].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold capitalize border transition-colors ${
                roleFilter === r
                  ? 'bg-forest-green text-white border-forest-green'
                  : 'bg-white text-text-dark border-border-light hover:bg-beige'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mb-4 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <p className="p-8 text-sm text-muted-text text-center">Loading users…</p>
      ) : loadFailed ? (
        <div className="bg-white rounded-2xl border border-border-light p-10 text-center text-sm text-muted-text">Unable to load accounts. Use Refresh to try again.</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-border-light p-10 text-center">
          <UsersIcon size={28} className="mx-auto text-muted-text mb-2" />
          <p className="text-sm text-muted-text">No users found.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-border-light overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-beige/60 text-xs uppercase tracking-wider text-muted-text border-b border-border-light">
                <tr>
                  <th className="px-4 py-3 font-bold">User</th>
                  <th className="px-4 py-3 font-bold">Email</th>
                  <th className="px-4 py-3 font-bold">Role</th>
                  <th className="px-4 py-3 font-bold">Joined</th>
                  <th className="px-4 py-3 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light">
                {filtered.map((user) => {
                  const role = user.role || 'user';
                  return (
                    <tr key={user._id} className="hover:bg-beige/30">
                      <td className="px-4 py-3 font-semibold text-text-dark">{user.name || 'Unnamed'}</td>
                      <td className="px-4 py-3 text-muted-text">{user.email || '—'}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase border ${ROLE_BADGE[role] || ROLE_BADGE.user}`}>
                            {role}
                          </span>
                          <select
                            aria-label={`Change role for ${user.name || user.email}`}
                            value={role}
                            onChange={(e) => handleRoleChange(user._id, e.target.value)}
                            className="px-2 py-1 rounded-lg border border-border-light bg-white text-xs font-semibold text-text-dark"
                          >
                            {ROLES.map((r) => (
                              <option key={r} value={r}>{r}</option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-text">{formatDate(user.createdAt)}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(user)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-red-700 hover:bg-red-50"
                        >
                          <Trash2 size={14} />
                          Remove
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
