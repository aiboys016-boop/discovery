import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, RefreshCw, AlertCircle, Check, Star, Trash2, EyeOff, CheckCircle2 } from 'lucide-react';
import AdminLayout from '../components/admin/AdminLayout';
import { deleteReviewAdmin, getAllReviewsAdmin, updateReviewStatusAdmin } from '../api/adminApi';
import { formatDate } from '../utils/adminFormat';
import StatusBadge from '../components/admin/StatusBadge';

const STATUS_FILTERS = ['all', 'pending', 'approved', 'hidden'];

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [busyId, setBusyId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState('');

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(''), 2500);
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getAllReviewsAdmin();
      const list = Array.isArray(res?.data) ? res.data : [];
      setReviews(list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)));
    } catch (err) {
      setReviews([]);
      setError(err.response?.data?.message || 'Could not load reviews.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return reviews.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (!term) return true;
      const haystack = [r.user?.name, r.comment, r.targetType, r.target?.name].join(' ').toLowerCase();
      return haystack.includes(term);
    });
  }, [reviews, search, statusFilter]);

  const setStatus = async (review, status) => {
    setBusyId(review._id);
    try {
      await updateReviewStatusAdmin(review._id, status);
      setReviews((prev) => prev.map((r) => (r._id === review._id ? { ...r, status } : r)));
      showToast(`Review ${status}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update review.');
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget._id);
    try {
      await deleteReviewAdmin(deleteTarget._id);
      setReviews((prev) => prev.filter((r) => r._id !== deleteTarget._id));
      setDeleteTarget(null);
      showToast('Review deleted');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete review.');
      setDeleteTarget(null);
    } finally {
      setBusyId(null);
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
          <h2 className="text-2xl font-black text-text-dark">Reviews</h2>
          <p className="text-sm text-muted-text">{loading ? 'Loading…' : `${filtered.length} of ${reviews.length} reviews`}</p>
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

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-text" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search user, place or comment…"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-border-light text-sm focus:outline-none focus:ring-2 focus:ring-forest-green/20"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold capitalize border ${
                statusFilter === status
                  ? 'bg-forest-green text-white border-forest-green'
                  : 'bg-white text-text-dark border-border-light hover:bg-beige'
              }`}
            >
              {status}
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

      <div className="bg-white rounded-2xl border border-border-light overflow-hidden">
        {loading ? (
          <p className="p-8 text-sm text-muted-text text-center">Loading reviews…</p>
        ) : filtered.length === 0 ? (
          <p className="p-8 text-sm text-muted-text text-center">No reviews found.</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {filtered.map((review) => (
              <div key={review._id} className="p-4 md:p-5 flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-text-dark text-sm">{review.user?.name || 'User'}</span>
                    <span className="inline-flex items-center gap-0.5 text-amber-500">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} size={13} fill={i < Number(review.rating || 0) ? 'currentColor' : 'none'} />
                      ))}
                    </span>
                    <StatusBadge status={review.status} />
                    <span className="text-xs text-muted-text">{formatDate(review.createdAt)}</span>
                  </div>
                  <p className="text-sm text-text-dark mt-2 break-words">{review.comment}</p>
                  <p className="text-xs text-muted-text mt-1">
                    {review.targetType}
                    {review.target?.name ? ` · ${review.target.name}` : ''}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 shrink-0">
                  {review.status !== 'approved' && (
                    <button
                      type="button"
                      disabled={busyId === review._id}
                      onClick={() => setStatus(review, 'approved')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-forest-green text-white text-xs font-bold hover:bg-dark-green disabled:opacity-50"
                    >
                      <CheckCircle2 size={14} />
                      Approve
                    </button>
                  )}
                  {review.status !== 'hidden' && (
                    <button
                      type="button"
                      disabled={busyId === review._id}
                      onClick={() => setStatus(review, 'hidden')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border-light text-xs font-bold text-text-dark hover:bg-beige disabled:opacity-50"
                    >
                      <EyeOff size={14} />
                      Hide
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busyId === review._id}
                    onClick={() => setDeleteTarget(review)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 text-xs font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl">
            <h3 className="text-lg font-black text-text-dark">Delete this review?</h3>
            <p className="text-sm text-muted-text mt-2">This cannot be undone.</p>
            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2.5 rounded-xl border border-border-light text-sm font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={busyId === deleteTarget._id}
                className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-60"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
