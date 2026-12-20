import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, MapPin } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { buildTripDraft } from '../utils/tripDraft';
import { readPlans, removePlan } from '../utils/savedPlans';
import './destination-refined.css';
import './trip-simple.css';

export default function TripPlanner() {
  const [params] = useSearchParams();
  const [form, setForm] = useState({ destination: params.get('destination') || params.get('dest') || '', origin: params.get('origin') || '', days: '1', travelers: '1', budget: '' });
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState('');
  const [plans, setPlans] = useState(() => { try { return readPlans(window.localStorage); } catch { return []; } });
  const update = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  const submit = event => { event.preventDefault(); try { setDraft(buildTripDraft(form)); setError(''); } catch { setError('Enter a destination, starting point, 1–14 days and 1–20 travellers.'); } };
  function remove(item) { try { setPlans(removePlan(window.localStorage, item)); } catch { setError('Unable to update saved places on this device.'); } }
  return <div className="home-page"><Navbar /><main className="planner-shell"><Link className="planner-back" to="/explore"><ArrowLeft size={15} /> Back to exploring</Link><div className="simple-plan-heading"><p className="destination-kicker">YOUR TRIP · NO AI REQUIRED</p><h1>Plan your journey, <em>your way.</em></h1><p>Keep your ideas in one place. Nothing here is a reservation or a verified route.</p></div>
    <section className="simple-saved"><div><p className="destination-kicker">YOUR SAVED PLACES</p><h2>Places on your trip</h2><p>Saved on this browser and device only.</p></div>{plans.length ? <ul>{plans.map(item => <li key={`${item.path}-${item.date}`}><div><span>{item.date}</span><Link to={item.path}>{item.name}</Link></div><button type="button" onClick={() => remove(item)} aria-label={`Remove ${item.name} on ${item.date}`}>Remove</button></li>)}</ul> : <p>No places saved yet. Open a destination or experience and choose “Add to my trip”.</p>}<Link to="/explore">Find places <ArrowRight size={15} /></Link></section>
    {!draft ? <form className="planner-form simple-plan-form" onSubmit={submit}><div><p className="destination-kicker">OPTIONAL TRIP OUTLINE</p><h2>Start with the basics</h2><p>Create a simple day-by-day checklist.</p></div><label>Destination<input required name="destination" value={form.destination} onChange={update} maxLength={120} placeholder="e.g. Kempty Falls" /></label><label>Starting from<input required name="origin" value={form.origin} onChange={update} maxLength={120} placeholder="e.g. Haldwani" /></label><div className="planner-form-row"><label>Number of days<input required type="number" name="days" min="1" max="14" step="1" value={form.days} onChange={update} /></label><label>Travellers<input required type="number" name="travelers" min="1" max="20" step="1" value={form.travelers} onChange={update} /></label></div>{error && <p role="alert" className="planner-error">{error}</p>}<button type="submit">Create trip outline <ArrowRight size={17} /></button><small>This is a simple checklist, not an AI-generated or verified itinerary.</small></form> : <section className="planner-result"><div className="planner-result-heading"><div><p className="destination-kicker">YOUR TRIP OUTLINE</p><h1>{draft.destination}, <em>your way.</em></h1><p><MapPin size={15} /> From {draft.origin} · {draft.days} {draft.days === 1 ? 'day' : 'days'} · {draft.travelers} {draft.travelers === 1 ? 'traveller' : 'travellers'}</p></div><button onClick={() => setDraft(null)} type="button">Edit details</button></div><div className="planner-result-notice">A starting point, not a confirmed itinerary. Check routes, access and conditions before travel.</div><div className="planner-days">{draft.outline.map(day => <article key={day.day}><span>{String(day.day).padStart(2, '0')}</span><div><p>DAY {day.day}</p><h2>{day.title}</h2><p>{day.note}</p></div></article>)}</div><p>This outline stays on this page while it is open; saved places are stored separately on this device.</p></section>}
  </main><Footer /></div>;
}
