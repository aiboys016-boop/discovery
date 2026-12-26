import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, RefreshCw, AlertCircle, Building2, Mail, Phone } from 'lucide-react';
import AdminLayout from '../components/admin/AdminLayout';
import { getAllPartners, approvePartnerProfile } from '../api/adminApi';
import Thumbnail from '../components/admin/Thumbnail';
import { formatDate } from '../utils/adminFormat';
import StatusBadge from '../components/admin/StatusBadge';

export default function AdminPartners() {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [notes, setNotes] = useState({});
  const [approving, setApproving] = useState(null);
  const [notice, setNotice] = useState('');

  const approve = async (partner) => {
    const reason = (notes[partner._id] || '').trim();
    if (reason.length < 5 || reason.length > 500) { setError('Enter a review note of 5–500 characters.'); return; }
    setApproving(partner._id); setError(''); setNotice('');
    try {
      await approvePartnerProfile(partner._id, reason);
      await load();
      setNotice('Partner profile approved. Each listing still requires separate review.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not approve partner. Please try again.');
    } finally { setApproving(null); }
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

  return (
    <AdminLayout>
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

      {notice && <p role="status" className="mb-4 p-4 rounded-2xl bg-green-50 text-green-800 text-sm">{notice}</p>}
      {error && (
        <div role="alert" className="mb-4 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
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
              <p className="text-xs text-muted-text">Profile status: {partner.status || 'Unknown'} · Listing verification is separate.</p>
              {partner.status === 'PENDING_APPROVAL' && <div className="border-t border-gray-100 pt-3 space-y-2">
                <label className="block text-xs font-semibold" htmlFor={`review-${partner._id}`}>Review note</label>
                <textarea id={`review-${partner._id}`} value={notes[partner._id] || ''} onChange={e => setNotes(prev => ({ ...prev, [partner._id]: e.target.value }))} maxLength={500} rows={2} className="w-full rounded-lg border border-border-light p-2 text-sm" placeholder="What did you check?" />
                <button type="button" disabled={Boolean(approving)} onClick={() => approve(partner)} className="rounded-lg bg-forest-green text-white px-3 py-2 text-sm disabled:opacity-50">{approving === partner._id ? 'Approving…' : 'Approve partner profile'}</button>
              </div>}
              <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-muted-text">
                <span className="truncate">{partner.user?.name || partner.user?.email || '—'}</span>
                <span>{formatDate(partner.createdAt)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
