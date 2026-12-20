import { useState } from 'react';
import { EmergencyInformationModal } from '../safety/EmergencyInformation';

// Old alerts may still exist in a visitor's browser. Never imply that they were delivered.
export default function SOSActiveBanner() {
  const [showModal, setShowModal] = useState(false);
  const [hasStoredAlert] = useState(() => {
    try { return Boolean(localStorage.getItem('devbhoomi_active_sos_v1') || localStorage.getItem('sosActive')); }
    catch { return false; }
  });
  if (!hasStoredAlert) return null;
  return (
    <>
      <div role="status" className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
        <span>A previous alert is stored on this device. Delivery to responders cannot be confirmed.</span>
        <button type="button" onClick={() => setShowModal(true)} className="min-h-11 rounded-lg border border-amber-700 px-3 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700">Emergency information</button>
      </div>
      <EmergencyInformationModal isOpen={showModal} onClose={() => setShowModal(false)} />
    </>
  );
}
