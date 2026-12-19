import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Plus, Pencil, Trash2, Search, X, RefreshCw, ChevronLeft, ChevronRight, AlertCircle, Check } from 'lucide-react';
import AdminLayout from '../components/admin/AdminLayout';
import ImageUploader from '../components/ImageUploader';
import Thumbnail from '../components/admin/Thumbnail';
import { createItem, deleteItem, fetchItems, updateItem, uploadAdminImage } from '../api/adminApi';
import { formatMoney } from '../utils/adminFormat';
import { getVehicleImage } from '../api/rentalApi';

const PAGE_SIZE = 10;

const ACTIVITY_CATEGORIES = [
  'Trekking',
  'Wildlife Safari',
  'River Rafting',
  'Skiing',
  'Boating',
  'Adventure Sports',
  'Pilgrimage',
  'Pilgrimage / Festival',
  'Waterfalls & Sightseeing',
];

const STAY_CATEGORIES = [
  'Government Tourist Rest House',
  'Government Eco Camp',
  'Heritage Luxury Hotel',
  'Luxury Destination Spa Resort',
];

const RENTAL_TYPES = ['Scooter', 'Motorcycle', 'Hatchback', 'Sedan', 'SUV', 'MPV'];
const RENTAL_TYPE_DETAILS = ['Bike & Scooter Rental', 'Self-Drive Car Rental'];

const yesNo = (value) => (value === false ? 'No' : 'Yes');

const TYPES = {
  destinations: {
    label: 'Destinations',
    singular: 'destination',
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'district', label: 'District' },
      { key: 'category', label: 'Category' },
      { key: 'startingPrice', label: 'Starting price', render: (v) => formatMoney(v) },
      { key: 'isActive', label: 'Active', render: yesNo },
    ],
    fields: [
      { name: 'name', label: 'Name', required: true },
      { name: 'slug', label: 'Slug', required: true, slug: true },
      { name: 'district', label: 'District' },
      { name: 'region', label: 'Region' },
      { name: 'category', label: 'Category' },
      { name: 'startingPrice', label: 'Starting price (₹)', type: 'number' },
      { name: 'idealDuration', label: 'Ideal duration' },
      { name: 'budgetLevel', label: 'Budget level' },
      { name: 'bestTimeToVisit', label: 'Best time to visit' },
      { name: 'locationString', label: 'Location (text)' },
      { name: 'latitude', label: 'Latitude', type: 'number' },
      { name: 'longitude', label: 'Longitude', type: 'number' },
      { name: 'shortDescription', label: 'Short description', type: 'textarea' },
      { name: 'description', label: 'Full description', type: 'textarea' },
      { name: 'isFeatured', label: 'Featured', type: 'checkbox' },
      { name: 'isActive', label: 'Active', type: 'checkbox', default: true },
    ],
    coords: true,
    coverField: 'coverImage',
    galleryField: 'gallery',
  },
  spiritual: {
    label: 'Spiritual',
    singular: 'spiritual place',
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'district', label: 'District' },
      { key: 'region', label: 'Region' },
      { key: 'bestTimeToVisit', label: 'Best time' },
    ],
    fields: [
      { name: 'name', label: 'Name', required: true },
      { name: 'slug', label: 'Slug', required: true, slug: true },
      { name: 'district', label: 'District' },
      { name: 'region', label: 'Region' },
      { name: 'bestTimeToVisit', label: 'Best time to visit' },
      { name: 'idealDuration', label: 'Ideal duration' },
      { name: 'budgetLevel', label: 'Budget level' },
      { name: 'latitude', label: 'Latitude', type: 'number' },
      { name: 'longitude', label: 'Longitude', type: 'number' },
      { name: 'shortDescription', label: 'Short description', type: 'textarea' },
      { name: 'description', label: 'Full description', type: 'textarea' },
    ],
    coords: true,
    coverField: 'coverImage',
    galleryField: 'gallery',
  },
  culture: {
    label: 'Culture',
    singular: 'culture entry',
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'district', label: 'District' },
      { key: 'region', label: 'Region' },
      { key: 'bestTimeToVisit', label: 'Best time' },
    ],
    fields: [
      { name: 'name', label: 'Name', required: true },
      { name: 'slug', label: 'Slug', required: true, slug: true },
      { name: 'district', label: 'District' },
      { name: 'region', label: 'Region' },
      { name: 'bestTimeToVisit', label: 'Best time to visit' },
      { name: 'idealDuration', label: 'Ideal duration' },
      { name: 'budgetLevel', label: 'Budget level' },
      { name: 'latitude', label: 'Latitude', type: 'number' },
      { name: 'longitude', label: 'Longitude', type: 'number' },
      { name: 'shortDescription', label: 'Short description', type: 'textarea' },
      { name: 'description', label: 'Full description', type: 'textarea' },
    ],
    coords: true,
    coverField: 'coverImage',
    galleryField: 'gallery',
  },
  activities: {
    label: 'Activities',
    singular: 'activity',
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'district', label: 'District' },
      { key: 'category', label: 'Category' },
    ],
    fields: [
      { name: 'name', label: 'Name', required: true },
      { name: 'slug', label: 'Slug', required: true, slug: true },
      { name: 'category', label: 'Category', type: 'select', options: ACTIVITY_CATEGORIES },
      { name: 'district', label: 'District' },
      { name: 'region', label: 'Region' },
      { name: 'bestTimeToVisit', label: 'Best time to visit' },
      { name: 'idealDuration', label: 'Ideal duration' },
      { name: 'budgetLevel', label: 'Budget level' },
      { name: 'latitude', label: 'Latitude', type: 'number' },
      { name: 'longitude', label: 'Longitude', type: 'number' },
      { name: 'shortDescription', label: 'Short description', type: 'textarea' },
      { name: 'description', label: 'Full description', type: 'textarea' },
    ],
    coords: true,
    coverField: 'coverImage',
    galleryField: 'gallery',
  },
  stays: {
    label: 'Stays',
    singular: 'stay',
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'city', label: 'City' },
      { key: 'district', label: 'District' },
      { key: 'category', label: 'Category' },
      { key: 'pricePerNight', label: 'Price / night', render: (v, item) => formatMoney(v ?? item.price?.amount) },
      { key: 'available', label: 'Available', render: yesNo },
    ],
    fields: [
      { name: 'name', label: 'Name', required: true },
      { name: 'slug', label: 'Slug', required: true, slug: true },
      { name: 'city', label: 'City' },
      { name: 'district', label: 'District' },
      { name: 'category', label: 'Category', type: 'select', options: STAY_CATEGORIES },
      { name: 'phone', label: 'Phone' },
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'website', label: 'Website' },
      { name: 'pricePerNight', label: 'Price per night (₹)', type: 'number' },
      { name: 'rooms', label: 'Rooms', type: 'number' },
      { name: 'maxGuests', label: 'Max guests', type: 'number' },
      { name: 'status', label: 'Status', type: 'select', options: ['active', 'inactive', 'pending'] },
      { name: 'address', label: 'Address' },
      { name: 'available', label: 'Available', type: 'checkbox', default: true },
      { name: 'shortDescription', label: 'Short description', type: 'textarea' },
      { name: 'description', label: 'Full description', type: 'textarea' },
    ],
    coverField: 'image',
    galleryField: 'images',
  },
  rentals: {
    label: 'Rentals',
    singular: 'rental',
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'type', label: 'Vehicle type' },
      { key: 'city', label: 'City' },
      { key: 'district', label: 'District' },
      { key: 'pricePerDay', label: 'Price / day', render: (v) => formatMoney(v) },
    ],
    fields: [
      { name: 'name', label: 'Name', required: true },
      { name: 'slug', label: 'Slug', required: true, slug: true },
      { name: 'type', label: 'Vehicle type', type: 'select', options: RENTAL_TYPES, required: true },
      { name: 'typeDetail', label: 'Rental category', type: 'select', options: RENTAL_TYPE_DETAILS },
      { name: 'pricePerDay', label: 'Price per day (₹)', type: 'number' },
      { name: 'city', label: 'City' },
      { name: 'district', label: 'District' },
      { name: 'phone', label: 'Phone' },
      { name: 'website', label: 'Website' },
      { name: 'address', label: 'Address' },
      { name: 'shortDescription', label: 'Short description', type: 'textarea' },
      { name: 'description', label: 'Full description', type: 'textarea' },
    ],
    coverField: 'image',
    galleryField: 'images',
  },
  guides: {
    label: 'Guides',
    singular: 'guide',
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'location', label: 'Location' },
      { key: 'experience', label: 'Experience' },
      { key: 'verifiedByGovt', label: 'Govt verified', render: yesNo },
      { key: 'isAvailable', label: 'Available', render: yesNo },
    ],
    fields: [
      { name: 'name', label: 'Name', required: true },
      { name: 'slug', label: 'Slug', required: true, slug: true },
      { name: 'location', label: 'Location' },
      { name: 'experience', label: 'Experience' },
      { name: 'phone', label: 'Phone' },
      { name: 'profileUrl', label: 'Profile URL' },
      { name: 'speciality', label: 'Speciality' },
      { name: 'category', label: 'Category' },
      { name: 'pricePerDay', label: 'Price per day (₹)', type: 'number' },
      { name: 'verifiedByGovt', label: 'Government verified', type: 'checkbox' },
      { name: 'isAvailable', label: 'Available', type: 'checkbox', default: true },
      { name: 'bio', label: 'Bio', type: 'textarea' },
    ],
    coverField: 'profileImage',
    galleryField: null,
  },
};

const SEARCH_KEYS = ['name', 'slug', 'district', 'city', 'category', 'type', 'location'];

const slugify = (value) =>
  String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const coverOf = (type, config, item) => {
  const own = item[config.coverField];
  if (own) return own;
  if (type === 'rentals') return getVehicleImage(item.name, item.type);
  return own;
};

const cellValue = (column, item) => {
  const value = item[column.key];
  if (column.render) return column.render(value, item);
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'object') return value.name || value.city || value.district || '—';
  return String(value);
};

export default function AdminManagement() {
  const { type } = useParams();
  const config = TYPES[type];

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [coverImages, setCoverImages] = useState([]);
  const [galleryImages, setGalleryImages] = useState([]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(''), 3000);
  };

  const loadItems = useCallback(async () => {
    if (!config) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetchItems(type);
      const list = Array.isArray(res?.data) ? res.data : [];
      setItems(list);
    } catch (err) {
      setItems([]);
      setError(err.response?.data?.message || `Could not load ${type}.`);
    } finally {
      setLoading(false);
    }
  }, [config, type]);

  useEffect(() => {
    setSearch('');
    setPage(1);
    loadItems();
  }, [loadItems]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const sorted = [...items].sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
    if (!term) return sorted;
    return sorted.filter((item) =>
      SEARCH_KEYS.some((key) => String(item[key] ?? '').toLowerCase().includes(term))
    );
  }, [items, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const openModal = (item = null) => {
    setEditing(item);
    setFormError('');
    const next = {};
    config.fields.forEach((field) => {
      if (item) {
        const value = item[field.name];
        next[field.name] = field.type === 'checkbox' ? Boolean(value) : value ?? '';
      } else {
        next[field.name] = field.type === 'checkbox' ? Boolean(field.default) : '';
      }
    });
    if (item && config.coords) {
      const coords = item.location?.coordinates;
      if (Array.isArray(coords) && coords.length === 2) {
        next.longitude = coords[0];
        next.latitude = coords[1];
      }
    }
    setForm(next);
    setCoverImages(item && item[config.coverField] ? [item[config.coverField]] : []);
    setGalleryImages(item && config.galleryField ? item[config.galleryField] || [] : []);
    setModalOpen(true);
  };

  const handleField = (field, value) => {
    setForm((prev) => {
      const next = { ...prev, [field.name]: value };
      if (field.name === 'name' && !editing && !prev.slugTouched) {
        next.slug = slugify(value);
      }
      return next;
    });
  };

  const uploadImages = async (images) => {
    const uploaded = [];
    for (const image of images) {
      if (image instanceof File) {
        const res = await uploadAdminImage(image);
        if (!res?.success) throw new Error(res?.message || 'Image upload failed');
        uploaded.push(res.image);
      } else {
        uploaded.push(image);
      }
    }
    return uploaded;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const payload = {};
      config.fields.forEach((field) => {
        if (field.name === 'slug' && editing) return;
        const value = form[field.name];
        if (field.type === 'checkbox') {
          payload[field.name] = Boolean(value);
        } else if (field.type === 'number') {
          if (value !== '' && value !== null && value !== undefined) payload[field.name] = Number(value);
        } else if (value !== '' && value !== null && value !== undefined) {
          payload[field.name] = value;
        }
      });

      if (!editing && !payload.slug) payload.slug = slugify(form.name);

      if (config.coords) {
        const lat = Number(form.latitude);
        const lng = Number(form.longitude);
        if (Number.isFinite(lat) && Number.isFinite(lng) && form.latitude !== '' && form.longitude !== '') {
          payload.location = { type: 'Point', coordinates: [lng, lat] };
        }
      }

      const cover = await uploadImages(coverImages);
      payload[config.coverField] = cover[0] || null;
      if (config.galleryField) {
        payload[config.galleryField] = await uploadImages(galleryImages);
      }

      if (editing) {
        await updateItem(type, editing._id, payload);
        showToast(`${config.singular} updated`);
      } else {
        await createItem(type, payload);
        showToast(`${config.singular} created`);
      }
      setModalOpen(false);
      await loadItems();
    } catch (err) {
      setFormError(err.response?.data?.message || err.message || 'Could not save. Please check the fields.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteItem(type, deleteTarget._id);
      setDeleteTarget(null);
      showToast(`${config.singular} deleted`);
      await loadItems();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  if (!config) {
    return (
      <AdminLayout>
        <div className="bg-white rounded-2xl border border-border-light p-8 text-center">
          <h2 className="text-lg font-black text-text-dark">Unknown section</h2>
          <p className="text-sm text-muted-text mt-1">“{type}” is not a manageable content type.</p>
          <Link to="/admin" className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-forest-green text-white text-sm font-bold">
            Back to dashboard
          </Link>
        </div>
      </AdminLayout>
    );
  }

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl border border-border-light bg-[#faf9f6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-green/20 text-sm';

  return (
    <AdminLayout>
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-forest-green text-white text-sm font-semibold shadow-lg">
          <Check size={16} />
          <span className="capitalize">{toast}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-2xl font-black text-text-dark">{config.label}</h2>
          <p className="text-sm text-muted-text">
            {loading ? 'Loading…' : `${filtered.length} of ${items.length} entries`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadItems}
            className="p-2.5 rounded-xl bg-white border border-border-light hover:bg-beige"
            aria-label="Refresh"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            type="button"
            onClick={() => openModal()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-forest-green text-white text-sm font-bold hover:bg-dark-green"
          >
            <Plus size={16} />
            Add {config.singular}
          </button>
        </div>
      </div>

      <div className="relative mb-4 max-w-md">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-text" />
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder={`Search ${config.label.toLowerCase()}…`}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-border-light text-sm focus:outline-none focus:ring-2 focus:ring-forest-green/20"
        />
      </div>

      {error && (
        <div className="mb-4 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-border-light overflow-hidden">
        {loading ? (
          <p className="p-8 text-sm text-muted-text text-center">Loading {config.label.toLowerCase()}…</p>
        ) : visible.length === 0 ? (
          <p className="p-8 text-sm text-muted-text text-center">No entries found.</p>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border-light bg-[#faf9f6] text-[11px] uppercase tracking-wider text-muted-text">
                    <th className="px-4 py-3 font-bold">Image</th>
                    {config.columns.map((column) => (
                      <th key={column.key} className="px-4 py-3 font-bold">
                        {column.label}
                      </th>
                    ))}
                    <th className="px-4 py-3 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {visible.map((item) => (
                    <tr key={item._id} className="hover:bg-[#faf9f6]">
                      <td className="px-4 py-3">
                        <Thumbnail image={coverOf(type, config, item)} alt={item.name} />
                      </td>
                      {config.columns.map((column) => (
                        <td key={column.key} className="px-4 py-3 text-text-dark max-w-[260px] truncate">
                          {cellValue(column, item)}
                        </td>
                      ))}
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openModal(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-forest-green hover:bg-forest-green/10 mr-1"
                        >
                          <Pencil size={13} />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={13} />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y divide-gray-100">
              {visible.map((item) => (
                <div key={item._id} className="p-4">
                  <div className="flex items-center gap-3">
                    <Thumbnail image={coverOf(type, config, item)} alt={item.name} />
                    <p className="font-bold text-text-dark">{item.name}</p>
                  </div>
                  <dl className="mt-2 space-y-1 text-xs">
                    {config.columns.slice(1).map((column) => (
                      <div key={column.key} className="flex justify-between gap-3">
                        <dt className="text-muted-text">{column.label}</dt>
                        <dd className="text-text-dark text-right truncate max-w-[60%]">{cellValue(column, item)}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="flex gap-2 mt-3">
                    <button
                      type="button"
                      onClick={() => openModal(item)}
                      className="flex-1 py-2 rounded-xl border border-border-light text-xs font-bold text-forest-green"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="flex-1 py-2 rounded-xl border border-red-200 text-xs font-bold text-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm">
          <span className="text-muted-text">
            Page {currentPage} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-xl bg-white border border-border-light disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-xl bg-white border border-border-light disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-2xl sm:rounded-2xl rounded-t-2xl max-h-[92vh] flex flex-col shadow-xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border-light">
              <h3 className="text-lg font-black text-forest-green capitalize">
                {editing ? `Edit ${config.singular}` : `Add ${config.singular}`}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-muted-text hover:bg-beige"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-5 space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{formError}</div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {config.fields.map((field) => {
                  const isWide = field.type === 'textarea';
                  const disabledSlug = field.name === 'slug' && Boolean(editing);
                  return (
                    <div key={field.name} className={isWide ? 'sm:col-span-2' : ''}>
                      {field.type === 'checkbox' ? (
                        <label className="flex items-center gap-2.5 text-sm font-semibold text-text-dark pt-2">
                          <input
                            type="checkbox"
                            checked={Boolean(form[field.name])}
                            onChange={(e) => handleField(field, e.target.checked)}
                            className="w-4 h-4 accent-[#1a4331]"
                          />
                          {field.label}
                        </label>
                      ) : (
                        <>
                          <label className="block text-xs font-bold text-muted-text mb-1">
                            {field.label}
                            {field.required ? ' *' : ''}
                          </label>
                          {field.type === 'textarea' ? (
                            <textarea
                              rows={3}
                              value={form[field.name] ?? ''}
                              onChange={(e) => handleField(field, e.target.value)}
                              className={inputClass}
                            />
                          ) : field.type === 'select' ? (
                            <select
                              value={form[field.name] ?? ''}
                              onChange={(e) => handleField(field, e.target.value)}
                              required={field.required}
                              className={inputClass}
                            >
                              <option value="">Select…</option>
                              {field.options.map((option) => (
                                <option key={option} value={option}>
                                  {option}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              type={field.type === 'number' ? 'number' : field.type === 'email' ? 'email' : 'text'}
                              step={field.type === 'number' ? 'any' : undefined}
                              value={form[field.name] ?? ''}
                              onChange={(e) => handleField(field, e.target.value)}
                              onInput={field.slug ? () => setForm((prev) => ({ ...prev, slugTouched: true })) : undefined}
                              required={field.required}
                              disabled={disabledSlug}
                              className={`${inputClass} ${disabledSlug ? 'opacity-60 cursor-not-allowed' : ''}`}
                            />
                          )}
                          {disabledSlug && (
                            <p className="text-[11px] text-muted-text mt-1">Slug cannot be changed after creation.</p>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-border-light space-y-4">
                <ImageUploader label="Cover image" images={coverImages} onChange={setCoverImages} multiple={false} />
                {config.galleryField && (
                  <ImageUploader label="Gallery images" images={galleryImages} onChange={setGalleryImages} multiple maxFiles={5} />
                )}
              </div>

              <div className="flex flex-col-reverse sm:flex-row gap-3 pt-3 border-t border-border-light">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="sm:w-1/3 py-2.5 rounded-xl border border-border-light text-sm font-bold text-text-dark hover:bg-beige"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="sm:w-2/3 py-2.5 rounded-xl bg-forest-green text-white text-sm font-bold hover:bg-dark-green disabled:opacity-60"
                >
                  {saving ? 'Saving…' : editing ? 'Save changes' : `Create ${config.singular}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl">
            <h3 className="text-lg font-black text-text-dark">Delete this {config.singular}?</h3>
            <p className="text-sm text-muted-text mt-2">
              “{deleteTarget.name}” will be removed permanently. This cannot be undone.
            </p>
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
                disabled={deleting}
                className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
