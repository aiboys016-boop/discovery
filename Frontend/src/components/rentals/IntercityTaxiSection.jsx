import React, { useState, useMemo } from 'react';
import {
  MapPin,
  ArrowRight,
  Calendar,
  Users,
  ShieldCheck,
  Car,
  Navigation,
  Clock,
  CheckCircle2,
  MessageCircle,
  Phone
} from 'lucide-react';

const ORIGIN_HUBS = ['Delhi', 'Haldwani', 'Kathgodam', 'Dehradun', 'Rishikesh', 'Haridwar'];
const DESTINATION_HUBS = [
  'Pithoragarh',
  'Nainital',
  'Almora',
  'Munsiyari',
  'Mussoorie',
  'Chopta',
  'Kedarnath (Sonprayag)'
];

const CORRIDOR_PACKAGES = [
  {
    id: 'del-pit-max',
    from: 'Delhi',
    to: 'Pithoragarh',
    distanceKm: 465,
    duration: '11–12 hrs',
    serviceType: 'Shared Max / Sumo',
    vehicleName: 'Mahindra Bolero Max / Tata Sumo',
    seats: '8–9 seats (Shared / Full)',
    farePerSeat: 1450,
    fullCabFare: 8800,
    image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80',
    matchCity: 'Pithoragarh'
  },
  {
    id: 'del-pit-innova',
    from: 'Delhi',
    to: 'Pithoragarh',
    distanceKm: 465,
    duration: '10–11 hrs',
    serviceType: 'Private Cab (SUV)',
    vehicleName: 'Toyota Innova Crysta (AC + Hill Driver)',
    seats: '6–7 seats (Private)',
    farePerSeat: null,
    fullCabFare: 11500,
    image: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=80',
    matchCity: 'Nainital'
  },
  {
    id: 'del-nai-sedan',
    from: 'Delhi',
    to: 'Nainital',
    distanceKm: 315,
    duration: '7–8 hrs',
    serviceType: 'Private Cab (Sedan)',
    vehicleName: 'Maruti Suzuki Dzire / Etios',
    seats: '4 seats (Private)',
    farePerSeat: null,
    fullCabFare: 5200,
    image: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=80',
    matchCity: 'Haldwani'
  },
  {
    id: 'ktg-nai-shared',
    from: 'Kathgodam',
    to: 'Nainital',
    distanceKm: 35,
    duration: '1.5 hrs',
    serviceType: 'Shared Max / Sumo',
    vehicleName: 'Alto / Bolero Taxi Union Stand',
    seats: '4–7 seats',
    farePerSeat: 250,
    fullCabFare: 1200,
    image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80',
    matchCity: 'Ranikhet'
  },
  {
    id: 'hld-mun-max',
    from: 'Haldwani',
    to: 'Munsiyari',
    distanceKm: 275,
    duration: '9–10 hrs',
    serviceType: 'Shared Max / Sumo',
    vehicleName: 'Kumaon Hill Max / Scorpio 4x4',
    seats: '7–9 seats',
    farePerSeat: 1100,
    fullCabFare: 6800,
    image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80',
    matchCity: 'Ranikhet'
  },
  {
    id: 'ddn-mus-sedan',
    from: 'Dehradun',
    to: 'Mussoorie',
    distanceKm: 34,
    duration: '1.5 hrs',
    serviceType: 'Private Cab (Sedan)',
    vehicleName: 'Tata Nexon / Dzire Hill Cab',
    seats: '4–5 seats',
    farePerSeat: null,
    fullCabFare: 1500,
    image: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=80',
    matchCity: 'Mussoorie'
  },
  {
    id: 'ris-ked-innova',
    from: 'Rishikesh',
    to: 'Kedarnath (Sonprayag)',
    distanceKm: 210,
    duration: '7–8 hrs',
    serviceType: 'Private Cab (SUV)',
    vehicleName: 'Innova / Bolero Char Dham Cab',
    seats: '6–7 seats',
    farePerSeat: 1200,
    fullCabFare: 6200,
    image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80',
    matchCity: 'Rudraprayag'
  },
  {
    id: 'har-cho-tempo',
    from: 'Haridwar',
    to: 'Chopta',
    distanceKm: 215,
    duration: '7–8 hrs',
    serviceType: 'Tempo Traveller',
    vehicleName: '12-Seater Pushback Tempo Traveller',
    seats: '12 seats (Group)',
    farePerSeat: 950,
    fullCabFare: 9500,
    image: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=80',
    matchCity: 'Bhimtal'
  }
];

export default function IntercityTaxiSection({ rentals = [], onSelectRental }) {
  const [fromCity, setFromCity] = useState('All');
  const [toCity, setToCity] = useState('All');
  const [serviceFilter, setServiceFilter] = useState('All');
  const [travelDate, setTravelDate] = useState(new Date().toISOString().slice(0, 10));
  const [passengers, setPassengers] = useState('2');
  const [requestedId, setRequestedId] = useState(null);

  const filteredRoutes = useMemo(() => {
    return CORRIDOR_PACKAGES.filter((pkg) => {
      const matchFrom = fromCity === 'All' || pkg.from === fromCity;
      const matchTo = toCity === 'All' || pkg.to === toCity;
      const matchService =
        serviceFilter === 'All' ||
        pkg.serviceType.toLowerCase().includes(serviceFilter.toLowerCase());
      return matchFrom && matchTo && matchService;
    });
  }, [fromCity, toCity, serviceFilter]);

  const handleBookRoute = (pkg) => {
    const matchedPartner = rentals.find(
      (r) => r.city && r.city.toLowerCase() === pkg.matchCity.toLowerCase()
    );
    if (matchedPartner && onSelectRental) {
      onSelectRental({
        ...matchedPartner,
        name: `${pkg.from} → ${pkg.to} • ${pkg.vehicleName}`,
        pricePerDay: pkg.fullCabFare,
        type: pkg.serviceType
      });
      return;
    }
    setRequestedId(pkg.id);
  };

  return (
    <div className="space-y-8">
      {/* Route Planner Bar (From -> To + Date + Service Type) */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-stone-200/90 shadow-lg p-4 sm:p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-4 items-end">
          <div className="lg:col-span-3">
            <label className="text-xs font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1.5 mb-1.5">
              <MapPin size={14} className="text-emerald-700" />
              <span>From (Pickup)</span>
            </label>
            <select
              value={fromCity}
              onChange={(e) => setFromCity(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm font-semibold text-stone-800 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 cursor-pointer"
            >
              <option value="All">All Pickup Cities</option>
              {ORIGIN_HUBS.map((city) => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3">
            <label className="text-xs font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1.5 mb-1.5">
              <Navigation size={14} className="text-emerald-700" />
              <span>To (Destination)</span>
            </label>
            <select
              value={toCity}
              onChange={(e) => setToCity(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm font-semibold text-stone-800 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 cursor-pointer"
            >
              <option value="All">All Hill Destinations</option>
              {DESTINATION_HUBS.map((city) => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label className="text-xs font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1.5 mb-1.5">
              <Calendar size={14} className="text-emerald-700" />
              <span>Travel Date</span>
            </label>
            <input
              type="date"
              value={travelDate}
              min={new Date().toISOString().slice(0, 10)}
              onChange={(e) => setTravelDate(e.target.value)}
              className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm font-semibold text-stone-800 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
            />
          </div>

          <div className="lg:col-span-2">
            <label className="text-xs font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1.5 mb-1.5">
              <Car size={14} className="text-emerald-700" />
              <span>Cab / Max Type</span>
            </label>
            <select
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
              className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm font-semibold text-stone-800 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 cursor-pointer"
            >
              <option value="All">All Services</option>
              <option value="Shared Max">Shared Max / Sumo</option>
              <option value="Private Cab">Private Cab (Sedan/SUV)</option>
              <option value="Tempo">Tempo Traveller</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <label className="text-xs font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1.5 mb-1.5">
              <Users size={14} className="text-emerald-700" />
              <span>Passengers</span>
            </label>
            <select
              value={passengers}
              onChange={(e) => setPassengers(e.target.value)}
              className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm font-semibold text-stone-800 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 cursor-pointer"
            >
              <option value="1">1 Seat (Shared)</option>
              <option value="2">2 Passengers</option>
              <option value="4">3–4 (Sedan)</option>
              <option value="6">5–7 (Innova/Max)</option>
              <option value="10">8–12 (Tempo)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-stone-900">
            Verified Intercity Cabs &amp; Hill Max Services
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Includes experienced hill driver, toll/state permit guidance, and point-to-point pickup ({filteredRoutes.length} routes available).
          </p>
        </div>
        {(fromCity !== 'All' || toCity !== 'All' || serviceFilter !== 'All') && (
          <button
            type="button"
            onClick={() => {
              setFromCity('All');
              setToCity('All');
              setServiceFilter('All');
            }}
            className="text-xs font-bold text-emerald-800 hover:underline self-start sm:self-auto cursor-pointer"
          >
            Reset Route Filters
          </button>
        )}
      </div>

      {/* Corridor Cards */}
      {filteredRoutes.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-10 text-center">
          <p className="text-base font-bold text-stone-800">No direct corridor matched that filter</p>
          <p className="text-xs text-stone-500 mt-1 mb-4">
            Reset filters to view all Delhi, Haldwani, Kathgodam, and Rishikesh hill routes.
          </p>
          <button
            type="button"
            onClick={() => {
              setFromCity('All');
              setToCity('All');
              setServiceFilter('All');
            }}
            className="px-4 py-2 rounded-xl bg-[#0f3d2e] text-white text-xs font-bold cursor-pointer"
          >
            Show All Routes
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRoutes.map((pkg) => (
            <div
              key={pkg.id}
              className="bg-white rounded-2xl sm:rounded-3xl overflow-hidden border border-stone-200/90 hover:border-emerald-700/40 hover:shadow-lg transition-all flex flex-col justify-between"
            >
              <div className="relative aspect-[16/10] bg-stone-100 overflow-hidden">
                <img
                  src={pkg.image}
                  alt={pkg.vehicleName}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#0f3d2e] text-white shadow-xs">
                  <ShieldCheck size={12} className="text-emerald-300" />
                  <span>With Hill Driver</span>
                </span>
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/95 text-stone-800 shadow-xs">
                  {pkg.serviceType}
                </span>
              </div>

              <div className="p-4 sm:p-5 flex flex-col flex-grow justify-between space-y-4">
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-black text-stone-900">
                    <span>{pkg.from}</span>
                    <ArrowRight size={14} className="text-emerald-700 shrink-0" />
                    <span>{pkg.to}</span>
                  </div>
                  <p className="text-xs font-semibold text-stone-700 mt-1">{pkg.vehicleName}</p>

                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-stone-500 mt-2.5">
                    <span className="inline-flex items-center gap-1">
                      <Clock size={12} className="text-emerald-700" />
                      {pkg.duration} ({pkg.distanceKm} km)
                    </span>
                    <span>• {pkg.seats}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-base font-black text-stone-900">
                      ₹{pkg.fullCabFare.toLocaleString('en-IN')}
                      <span className="text-[11px] font-medium text-stone-500"> / full cab</span>
                    </div>
                    {pkg.farePerSeat && (
                      <div className="text-[11px] font-semibold text-emerald-800">
                        or ₹{pkg.farePerSeat.toLocaleString('en-IN')} / shared seat
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={`https://wa.me/918126552228?text=${encodeURIComponent(
                        `Hi, I want to book ${pkg.from} to ${pkg.to} (${pkg.vehicleName}) on ${travelDate} for ${passengers} passenger(s).`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="WhatsApp Cab Dispatch"
                      className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition"
                    >
                      <MessageCircle size={15} />
                    </a>
                    <a
                      href="tel:+918126552228"
                      title="Call Cab Dispatch"
                      className="p-2 rounded-xl bg-stone-50 hover:bg-stone-100 text-stone-700 border border-stone-200 transition"
                    >
                      <Phone size={15} />
                    </a>
                    {requestedId === pkg.id ? (
                      <span className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
                        <CheckCircle2 size={14} />
                        <span>Quote Ready</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleBookRoute(pkg)}
                        className="px-4 py-2 rounded-xl bg-[#0f3d2e] hover:bg-[#0a2b20] text-white text-xs font-bold transition cursor-pointer shrink-0"
                      >
                        Book Route
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
