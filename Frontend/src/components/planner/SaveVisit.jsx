import { useState } from 'react';
import { Link } from 'react-router-dom';
import { savePlan } from '../../utils/savedPlans';
import './save-visit.css';

export default function SaveVisit({ name, path }) {
  const [date, setDate] = useState('');
  const [message, setMessage] = useState('');
  function submit(event) {
    event.preventDefault();
    try { savePlan(window.localStorage, { name, date, path }); setMessage('Saved to your trip on this device.'); }
    catch { setMessage('Unable to save. Check the date and browser storage settings.'); }
  }
  return <form className="save-visit" onSubmit={submit}><div><strong>Plan your visit</strong><p>Pick a date to save this place in your trip. This is not a booking.</p></div><div className="save-visit-actions"><label>Visit date<input type="date" value={date} onChange={e => setDate(e.target.value)} required /></label><button type="submit">Add to my trip</button></div>{message && <p role="status">{message} <Link to="/trip-planner">View my trip</Link></p>}</form>;
}
