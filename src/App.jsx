import { useCallback, useEffect, useState } from "react";
import { ArrowDownRight, ArrowRight, Check, Crosshair, MapPin, Minus, Navigation, Plane, Plus, RotateCcw, Search, X } from "lucide-react";
import { ComposableMap, Geographies, Geography, Graticule, Line, Marker, ZoomableGroup } from "react-simple-maps";
import world from "world-atlas/countries-110m.json";
import { ARRIVAL, DEPARTURE, DESTINATION, getCountdown, getProgress, isCraneTraveler, planePosition } from "./trip";

const formatNumber = (number) => String(number).padStart(2, "0");
const cityLabel = (city) => [city.name, city.admin1, city.country].filter(Boolean).join(", ");
const INITIAL_MAP_CENTER = [-17, 10];
const allowMapZoom = (event) => !event.button && (!event.ctrlKey || event.type === "wheel");

function CraneIcon({ size = 17, x, y }) {
  return (
    <svg x={x} y={y} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-label="Construction crane" role="img">
      <path d="M7 22h10M10 22V6l3-4 3 4v16M3 6h19M3 6l1-2h3l3 2M13 2l9 4M10 10l6 4m-6 0 6 4m-6 0 6 4M21 6v8a2 2 0 1 1-2 2" />
    </svg>
  );
}

export function TripMap({ travelers, progress }) {
  const [view, setView] = useState({ coordinates: INITIAL_MAP_CENTER, zoom: 1 });
  const handleMoveEnd = useCallback(({ coordinates, zoom }) => {
    setView({ coordinates, zoom });
  }, []);

  function handleMapKeyDown(event) {
    if (event.target !== event.currentTarget) return;
    const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
    const direction = directions[event.key];
    if (!direction) return;
    event.preventDefault();
    setView((current) => ({
      ...current,
      coordinates: [
        Math.max(-180, Math.min(180, current.coordinates[0] + direction[0] * 20 / current.zoom)),
        Math.max(-85, Math.min(85, current.coordinates[1] + direction[1] * 20 / current.zoom)),
      ],
    }));
  }

  return (
    <div className="map-wrap" role="region" aria-label="World map showing travelers on their way to Reykjavik" aria-describedby="map-help" tabIndex={0} onKeyDown={handleMapKeyDown}>
      <div className="map-overlay map-overlay-top"><Crosshair size={13} /> LIVE JOURNEY VISUALIZATION</div>
      <div className="map-overlay map-overlay-bottom"><span className="pulse-dot" /> TRACKING {formatNumber(travelers.length)} TRAVELERS</div>
      <ComposableMap projection="geoEqualEarth" projectionConfig={{ scale: 150, center: [-17, 10] }} width={900} height={440}>
        <defs>
          <radialGradient id="ocean-glow"><stop stopColor="#0d3650" stopOpacity=".52" /><stop offset="1" stopColor="#071522" stopOpacity="0" /></radialGradient>
          <filter id="glow"><feGaussianBlur stdDeviation="3" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        <ellipse cx="450" cy="210" rx="440" ry="230" fill="url(#ocean-glow)" />
        <ZoomableGroup center={view.coordinates} zoom={view.zoom} minZoom={1} maxZoom={8} onMoveEnd={handleMoveEnd} filterZoomEvent={allowMapZoom}>
        <Graticule stroke="#204054" strokeWidth={0.45} />
        <Geographies geography={world}>
          {({ geographies }) => geographies.map((geo) => (
            <Geography key={geo.rsmKey} geography={geo} tabIndex={-1} fill="#143348" stroke="#326077" strokeWidth={0.55} style={{ default: { outline: "none" }, hover: { outline: "none", fill: "#19445b" }, pressed: { outline: "none" } }} />
          ))}
        </Geographies>
        {travelers.map((traveler) => {
          const origin = [traveler.longitude, traveler.latitude];
          const current = planePosition(origin, progress);
          return (
            <g key={traveler.id}>
              <Line from={origin} to={DESTINATION} stroke="#3b95ab" strokeWidth={0.9} strokeDasharray="3 5" opacity={0.6} />
              <Marker coordinates={origin}><circle r="2.5" fill="#87dbe7" /><circle r="6" fill="none" stroke="#6bcedb" opacity=".45" /></Marker>
              <Marker coordinates={current}>
                {isCraneTraveler(traveler) ? (
                  <g filter="url(#glow)" color="#c6fbff"><CraneIcon x={-11} y={-12} size={22} /></g>
                ) : (
                  <g filter="url(#glow)" transform="rotate(45)">
                    <path d="M0 -9 L2 -2 L7 1 L7 3 L2 2 L2 7 L4 9 L4 10 L0 9 L-4 10 L-4 9 L-2 7 L-2 2 L-7 3 L-7 1 L-2 -2 Z" fill="#c6fbff" stroke="#70e7ee" strokeWidth=".5" />
                  </g>
                )}
              </Marker>
            </g>
          );
        })}
        <Marker coordinates={DESTINATION}>
          <circle r="15" fill="#55e8e1" opacity=".09" />
          <circle r="9" fill="none" stroke="#67e9e4" opacity=".48" />
          <circle r="4" fill="#b5fff6" filter="url(#glow)" />
          <text x="15" y="-7" className="map-label">REYKJAVÍK</text>
          <text x="15" y="6" className="map-sublabel">64.1466° N / 21.9426° W</text>
        </Marker>
        </ZoomableGroup>
      </ComposableMap>
      <div className="map-zoom-controls" aria-label="Map controls">
        <button type="button" aria-label="Zoom in" disabled={view.zoom >= 8} onClick={() => setView((current) => ({ ...current, zoom: Math.min(8, current.zoom * 2) }))}><Plus size={16} /></button>
        <button type="button" aria-label="Zoom out" disabled={view.zoom <= 1} onClick={() => setView((current) => ({ ...current, zoom: Math.max(1, current.zoom / 2) }))}><Minus size={16} /></button>
        <button type="button" aria-label="Reset map view" onClick={() => setView({ coordinates: INITIAL_MAP_CENTER, zoom: 1 })}><RotateCcw size={14} /></button>
      </div>
      <div id="map-help" className="map-help">DRAG OR USE ARROW KEYS TO PAN <span> / </span> SCROLL OR PINCH TO ZOOM</div>
      <div className="map-coordinates">GLOBAL VIEW <span> / </span> EPSG: 4326</div>
    </div>
  );
}

function JoinModal({ onClose, onJoin }) {
  const [name, setName] = useState("");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [city, setCity] = useState(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    function handleKey(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  async function searchCity(event) {
    event.preventDefault();
    if (query.trim().length < 2) {
      setMessage("Enter at least two characters to search for a city.");
      return;
    }
    setBusy(true);
    setMessage("");
    setCity(null);
    setResults([]);
    try {
      const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=8&language=en&format=json`);
      if (!response.ok) throw new Error("City search is unavailable. Please try again.");
      const data = await response.json();
      setResults(data.results || []);
      if (!data.results?.length) setMessage("No cities found. Try a different search.");
    } catch {
      setMessage("City search is unavailable. Please check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (!name.trim() || !city) {
      setMessage("Add your name and select a city from the search results.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/travelers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ traveler: { name: name.trim(), city: cityLabel(city), latitude: city.latitude, longitude: city.longitude } }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.errors?.join(", ") || "Could not add your flight.");
      onJoin(data);
    } catch (error) {
      setMessage(error.message || "Could not add your flight. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <button className="icon-button close" onClick={onClose} aria-label="Close"><X size={19} /></button>
        <div className="eyebrow"><span className="pulse-dot" /> JOIN THE JOURNEY</div>
        <h2 id="modal-title">Get on the map<span className="accent">.</span></h2>
        <p>Every journey starts somewhere. Add your name and starting city to join the countdown.</p>
        <form onSubmit={submit}>
          <label htmlFor="traveler-name">YOUR NAME</label>
          <input id="traveler-name" value={name} onChange={(event) => setName(event.target.value)} maxLength={80} placeholder="What should we call you?" required autoFocus />
          <label htmlFor="city-search">YOUR STARTING CITY</label>
          <div className="search-field">
            <input id="city-search" value={query} onChange={(event) => { setQuery(event.target.value); setCity(null); setResults([]); }} onKeyDown={(event) => { if (event.key === "Enter") searchCity(event); }} placeholder="Search for a city" />
            <button type="button" onClick={searchCity} disabled={busy} aria-label="Search cities"><Search size={18} /></button>
          </div>
          <p className="field-note">City searches are sent to Open-Meteo. Your name is not.</p>
          {results.length > 0 && <div className="city-results" aria-label="Choose a city">
            {results.map((result) => <button type="button" key={result.id} onClick={() => { setCity(result); setQuery(cityLabel(result)); setResults([]); setMessage(""); }}><MapPin size={14} />{cityLabel(result)}</button>)}
          </div>}
          {city && <div className="selected-city"><Check size={14} /> {cityLabel(city)}</div>}
          {message && <p className="error" role="alert">{message}</p>}
          <button className="primary-button submit" type="submit" disabled={busy}>{busy ? "PLEASE WAIT..." : "ADD MY FLIGHT"} <ArrowRight size={17} /></button>
        </form>
        <p className="privacy-note">Your name and city will be visible to everyone on this page.</p>
      </section>
    </div>
  );
}

export function TravelerList({ travelers, now }) {
  return (
    <div className="traveler-list">
      {travelers.map((traveler, index) => (
        <div className="traveler" key={traveler.id}>
          <span className="traveler-number">{formatNumber(index + 1)}</span>
          <span className="traveler-avatar">{isCraneTraveler(traveler) ? <CraneIcon /> : <Plane size={17} />}</span>
          <div className="traveler-info"><strong>{traveler.name}</strong><span><MapPin size={12} /> {traveler.city}</span></div>
          <span className="traveler-status"><span className="pulse-dot" /> {now < DEPARTURE ? "READY" : now >= ARRIVAL ? "ARRIVED" : "EN ROUTE"}</span>
          <ArrowRight className="traveler-arrow" size={16} />
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [now, setNow] = useState(() => new Date());
  const [travelers, setTravelers] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [joining, setJoining] = useState(false);
  const [retry, setRetry] = useState(0);
  const progress = getProgress(now);
  const countdown = getCountdown(now);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    function loadTravelers() {
      fetch("/api/travelers", { signal: controller.signal })
        .then((response) => {
          if (!response.ok) throw new Error("Could not load travelers.");
          return response.json();
        })
        .then((data) => {
          setTravelers((current) => [...data, ...current.filter((item) => !data.some((loaded) => loaded.id === item.id))]);
          setLoadError("");
        })
        .catch((error) => { if (error.name !== "AbortError") setLoadError("Unable to load travelers. Check that the server is running."); });
    }
    loadTravelers();
    const timer = setInterval(loadTravelers, 30000);
    return () => { controller.abort(); clearInterval(timer); };
  }, [retry]);

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Northbound home"><span className="brand-mark"><Navigation size={17} fill="currentColor" /></span><span>NORTHBOUND<span className="brand-period">.</span><small>THE ICELAND EXPEDITION</small></span></a>
        <div className="topbar-right"><span className="status"><span className="pulse-dot" /> {now < DEPARTURE ? "JOURNEY UPCOMING" : now >= ARRIVAL ? "DESTINATION REACHED" : "JOURNEY IN PROGRESS"}</span><span className="top-divider" /><span className="header-date">SEP 20, 2027 <span> / </span> ICELAND</span></div>
      </header>

      <main>
        <section className="intro">
          <div><div className="eyebrow"><span className="line" /> THE COUNTDOWN IS ON <span className="eyebrow-index"> / &nbsp; 01 — 01</span></div>
            <h1>Next stop,<br /><span>Iceland<span className="accent">.</span></span></h1>
            <p className="intro-copy">Different starting points. One unforgettable destination.<br className="desktop-break" /> Follow the journey north, one day at a time.</p>
          </div>
          <div className="destination-card"><div className="card-kicker"><span>DESTINATION LOCKED</span><Crosshair size={15} /></div><div className="destination-name">Reykjavík <ArrowDownRight size={20} /></div><div className="destination-meta">ICELAND <span>·</span> 64°08′ N, 21°56′ W</div></div>
        </section>

        <section className="dashboard" aria-label="Trip countdown and map">
          <div className="dashboard-head"><div><div className="eyebrow"><span className="pulse-dot" /> THE JOURNEY</div><h2>All routes lead north<span className="accent">.</span></h2></div><div className="head-tag"><span>●</span> LIVE COUNTDOWN</div></div>
          <div className="dashboard-body">
            <div className="map-panel"><TripMap travelers={travelers} progress={progress} /></div>
            <aside className="countdown-panel">
              <div className="panel-kicker">TIME UNTIL TOUCHDOWN <span>↗</span></div>
              <div className="countdown-grid">{Object.entries(countdown).map(([label, value]) => <div key={label}><strong>{formatNumber(value)}</strong><span>{label}</span></div>)}</div>
              <div className="countdown-caption">Until we're all in the same place.</div>
              <div className="panel-rule" />
              <div className="progress-title"><span>JOURNEY PROGRESS</span><strong>{Math.floor(progress * 100)}%</strong></div>
              <div className="progress-track"><div style={{ width: `${progress * 100}%` }} /></div>
              <div className="progress-dates"><span>OCT 15, 2026</span><span>SEP 20, 2027</span></div>
              <div className="arrival-line"><span className="arrival-icon"><MapPin size={16} /></span><div><small>FINAL DESTINATION</small><strong>Reykjavík, Iceland</strong></div></div>
              <p className="utc-note">Countdown based on 00:00 UTC, Sep 20.</p>
            </aside>
          </div>
          <div className="dashboard-foot"><span><span className="legend-origin" /> STARTING CITY</span><span><span className="legend-route" /> FLIGHT PATH</span><span><span className="legend-destination" /> DESTINATION</span><span className="foot-right">THE JOURNEY IS THE DESTINATION <span>✳</span></span></div>
        </section>

        <section className="travelers-section">
          <div className="travelers-heading"><div><div className="eyebrow"><span className="line" /> THE CREW <span className="eyebrow-index"> / &nbsp; 02 — 02</span></div><h2>Better together<span className="accent">.</span></h2><p>See who's making their way to Iceland.</p></div><button className="primary-button" onClick={() => setJoining(true)}><Plus size={17} /> ADD YOUR FLIGHT</button></div>
          {loadError ? <div className="empty-state error-state"><p role="alert">{loadError}</p><button className="text-button" onClick={() => setRetry((value) => value + 1)}>TRY AGAIN <ArrowRight size={14} /></button></div> : travelers.length === 0 ? <div className="empty-state"><span className="empty-icon"><Plane size={20} /></span><div><strong>The map is waiting for you.</strong><p>Be the first to add your starting point.</p></div><button className="text-button" onClick={() => setJoining(true)}>JOIN THE JOURNEY <ArrowRight size={14} /></button></div> : <TravelerList travelers={travelers} now={now} />}
        </section>
      </main>
      <footer><span>© 2027 NORTHBOUND <span className="footer-dot">✳</span> MADE FOR THE JOURNEY</span><span>SEE YOU IN ICELAND <span className="accent">↗</span></span></footer>
      {joining && <JoinModal onClose={() => setJoining(false)} onJoin={(traveler) => { setTravelers((current) => [...current.filter((item) => item.id !== traveler.id), traveler]); setLoadError(""); setRetry((value) => value + 1); setJoining(false); }} />}
    </div>
  );
}
