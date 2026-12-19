import React from 'react';
import { X, CheckCircle, AlertCircle } from 'lucide-react';

export default function EditProfileModal({
  onClose,
  profileSaveMsg,
  setProfileSaveMsg,
  handleSaveProfile,
  previewUrl,
  initials,
  setSelectedFile,
  setPreviewUrl,
  profileForm,
  setProfileForm,
  isSavingProfile,
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-border-light relative animate-scale-up">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full hover:bg-beige/60 text-muted-text hover:text-text-dark transition-colors"
          aria-label="Close"
        >
          <X size={18} />
        </button>

        <h3 className="text-xl font-black text-text-dark uppercase tracking-wide font-display mb-1">
          EDIT PROFILE
        </h3>
        <p className="text-xs text-muted-text font-medium mb-6">
          Update your traveler identity and contact information.
        </p>

        {profileSaveMsg.text && (
          <div
            className={`mb-5 p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${
              profileSaveMsg.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : profileSaveMsg.type === 'error'
                ? 'bg-rose-50 text-rose-800 border border-rose-200'
                : 'bg-beige text-forest-green border border-border-light'
            }`}
          >
            {profileSaveMsg.type === 'success' ? (
              <CheckCircle size={15} />
            ) : (
              <AlertCircle size={15} />
            )}
            <span>{profileSaveMsg.text}</span>
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="flex items-center gap-4 pb-2 border-b border-border-light/60">
            <div className="w-16 h-16 rounded-full overflow-hidden bg-forest-green text-white font-black text-xl flex items-center justify-center shrink-0 border-2 border-beige shadow-sm">
              {previewUrl ? (
                <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                initials
              )}
            </div>
            <div className="flex-1">
              <label className="block text-xs font-bold text-text-dark mb-1">
                Profile Photo
              </label>
              <label className="inline-block cursor-pointer px-3 py-1.5 bg-beige hover:bg-beige/80 text-forest-green text-xs font-bold rounded-xl border border-border-light transition-colors">
                <span>Choose Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (file.size > 5 * 1024 * 1024) {
                        setProfileSaveMsg({ text: 'Image must be under 5MB', type: 'error' });
                        return;
                      }
                      setSelectedFile(file);
                      setPreviewUrl(URL.createObjectURL(file));
                      setProfileSaveMsg({ text: '', type: '' });
                    }
                  }}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-text-dark uppercase tracking-wider mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-border-light focus:border-forest-green focus:outline-none text-sm text-text-dark font-medium bg-[#faf9f6]"
              placeholder="Your Name"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-muted-text uppercase tracking-wider mb-1">
              Email Address (Account ID)
            </label>
            <input
              type="email"
              disabled
              value={profileForm.email}
              className="w-full px-4 py-2.5 rounded-xl border border-border-light text-sm text-muted-text font-medium bg-gray-100 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-text-dark uppercase tracking-wider mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              value={profileForm.phone}
              onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-border-light focus:border-forest-green focus:outline-none text-sm text-text-dark font-medium bg-[#faf9f6]"
              placeholder="+91 98765 43210"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-text-dark uppercase tracking-wider mb-1">
              Home City / State
            </label>
            <input
              type="text"
              value={typeof profileForm.location === 'string' ? profileForm.location : (profileForm.location?.address || profileForm.location?.name || '')}
              onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-border-light focus:border-forest-green focus:outline-none text-sm text-text-dark font-medium bg-[#faf9f6]"
              placeholder="e.g. Dehradun, Uttarakhand"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border-light/60">
            <button
              type="button"
              onClick={onClose}
              disabled={isSavingProfile}
              className="px-4 py-2 rounded-xl text-xs font-bold text-muted-text hover:text-text-dark transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSavingProfile}
              className="px-6 py-2.5 bg-forest-green hover:bg-dark-green text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md disabled:opacity-50 flex items-center gap-2"
            >
              {isSavingProfile ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>Save Changes</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
