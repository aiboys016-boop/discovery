import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, RefreshCw, AlertCircle, Building2, Mail, Phone, Trash2, Check } from 'lucide-react';
import AdminLayout from '../components/admin/AdminLayout';
import { deleteItem, getAllPartners } from '../api/adminApi';
import Thumbnail from '../components/admin/Thumbnail';
import { formatDate } from '../utils/adminFormat';
import StatusBadge from '../components/admin/StatusBadge';

export default function AdminPartners() {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [toast, setToast] = useState('');

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(''), 2500);
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getAllPartners();
      setPartners(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      setPartners([]);
      setError(err.response?.data?.message || 'Could not load partners.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return partners;
    return partners.filter((p) =>
      [p.businessName, p.partnerType, p.district, p.city, p.email, p.phone, p.user?.name, p.user?.email]
        .join(' ')
        .toLowerCase()
        .includes(term)
    );
  }, [partners, search]);

  const handleDelete = async (partner) => {
    if (!window.confirm(`Remove partner "${partner.businessName || 'this partner'}"?`)) return;
    setDeletingId(partner._id);
    setError('');
    try {
      await deleteItem('partners', partner._id);
      setPartners((prev) => prev.filter((p) => p._id !== partner._id));
      showToast('Partner removed');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not remove partner.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <AdminLayout>
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-forest-green text-white text-sm font-semibold shadow-lg">
          <Check size={16} />
          <span>{toast}</span>
        </div>
      )}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-2xl font-black text-text-dark">Partners</h2>
          <p className="text-sm text-muted-text">{loading ? 'Loading…' : `${filtered.length} of ${partners.length} partners`}</p>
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

      <div className="relative mb-4 max-w-md">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-text" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search business, type, district or contact…"
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-border-light text-sm focus:outline-none focus:ring-2 focus:ring-forest-green/20"
        />
      </div>

      {error && (
        <div className="mb-4 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <p className="p-8 text-sm text-muted-text text-center">Loading partners…</p>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-border-light p-10 text-center">
          <Building2 size={28} className="mx-auto text-muted-text mb-2" />
          <p className="text-sm text-muted-text">No partners found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((partner) => (
            <div key={partner._id} className="bg-white rounded-2xl border border-border-light p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Thumbnail image={partner.logo} alt={partner.businessName} />
                  <div className="min-w-0">
                    <p className="font-bold text-text-dark truncate">{partner.businessName}</p>
                    <p className="text-xs text-muted-text">{partner.partnerType}</p>
                  </div>
                </div>
                <StatusBadge status={partner.verificationStatus} />
              </div>
              <div className="text-xs text-muted-text space-y-1">
                <p>
                  {partner.district}
                  {partner.city ? `, ${partner.city}` : ''}
                </p>
                {partner.phone && (
                  <p className="flex items-center gap-1.5">
                    <Phone size={12} />
                    {partner.phone}
                  </p>
                )}
                {partner.email && (
                  <p className="flex items-center gap-1.5 truncate">
                    <Mail size={12} />
                    {partner.email}
                  </p>
                )}
              </div>
              <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2 text-xs text-muted-text">
                <div className="min-w-0">
                  <p className="truncate font-medium text-text-dark">{partner.user?.name || partner.user?.email || '—'}</p>
                  <p className="text-[11px] text-muted-text">{formatDate(partner.createdAt)}</p>
                </div>
                <button
                  type="button"
                  disabled={deletingId === partner._id}
                  onClick={() => handleDelete(partner)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50 shrink-0"
                >
                  <Trash2 size={14} />
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
