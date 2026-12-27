import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search, SearchX, X } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useWishlist } from "../context/WishlistContext";
import BoutiqueCard from "../components/ui/BoutiqueCard";
import { Alert, PageHeader, State } from "../components/ui/Feedback";
import { groupServices, lowestPrice, matchesType, SERVICE_TYPES } from "../utils/catalog";

const FILTERS = [
  { key: "", label: "All", test: () => true },
  { key: "urgent", label: "Urgent", test: (b) => b.isAvailableForUrgentOrders },
  { key: "verified", label: "Verified", test: (b) => b.isVerified },
  { key: "top", label: "Top Rated", test: (b) => b.rating >= 4 },
];

export default function Boutiques() {
  const { user } = useAuth();
  const { ids, toggle, pendingId } = useWishlist();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();

  const q = params.get("q") || "";
  const type = SERVICE_TYPES.find((t) => t.key === params.get("service"));
  const filter = FILTERS.find((f) => f.key === (params.get("filter") || "")) || FILTERS[0];
  const sort = params.get("sort") === "rating" ? "rating" : "latest";

  const [data, setData] = useState({ status: "loading", boutiques: [], services: {}, servicesFailed: false, message: "" });
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState(q);
  const [saveError, setSaveError] = useState("");

  useEffect(() => setQuery(q), [q]);

  // Keep the selected service chip in view where the row scrolls sideways.
  const chipRow = useRef(null);
  useEffect(() => {
    const row = chipRow.current;
    const active = row?.querySelector('[aria-pressed="true"]');
    if (active) row.scrollLeft = active.offsetLeft - row.offsetLeft - (row.clientWidth - active.offsetWidth) / 2;
  }, [type]);

  useEffect(() => {
    let cancelled = false;
    setData((d) => ({ ...d, status: "loading" }));
    Promise.all([api.get("/boutiques"), api.get("/services").catch(() => null)])
      .then(([boutiques, services]) => {
        if (cancelled) return;
        setData({ status: "ready", boutiques: boutiques.data, services: groupServices(services?.data || []), servicesFailed: !services });
      })
      .catch((error) => {
        if (cancelled) return;
        setData((d) => ({ ...d, status: "error", message: error.response?.data?.message || "Could not load boutiques." }));
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    setParams(next, { replace: true });
  };

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = data.boutiques.filter((b) => {
      const services = data.services[b._id] || [];
      const text = [b.name, b.city, b.description, ...services.flatMap((s) => [s.name, s.category])];
      return (
        filter.test(b) &&
        (!type || services.some((s) => matchesType(s, type))) &&
        (!needle || text.some((t) => t?.toLowerCase().includes(needle)))
      );
    });
    return list.sort((a, b) =>
      sort === "rating" ? (b.rating || 0) - (a.rating || 0) : new Date(b.createdAt) - new Date(a.createdAt),
    );
  }, [data, q, type, filter, sort]);

  const save = async (id) => {
    if (!user) return navigate("/login");
    setSaveError("");
    try {
      await toggle(id);
    } catch (error) {
      setSaveError(error.response?.data?.message || "Could not update your wishlist. Please try again.");
    }
  };

  const filtered = q || type || filter.key;

  return (
    <main>
      <PageHeader title="Find your" script="boutique" lead="Search by name, city or the service you need.">
        <form
          className="search"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            update("q", query.trim());
          }}
        >
          <Search size={20} aria-hidden="true" />
          <input
            type="search"
            aria-label="Search by boutique name, city or service"
            placeholder="Boutique, city or service"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className="sn-btn">Search</button>
        </form>
      </PageHeader>

      <div className="sn-container sn-page">
        <div ref={chipRow} className="chips chips--services" role="group" aria-label="Filter by service">
          {[{ key: "", name: "All services" }, ...SERVICE_TYPES].map((t) => (
            <button
              key={t.key}
              type="button"
              className="chip"
              aria-pressed={(type?.key || "") === t.key}
              onClick={() => update("service", t.key)}
            >
              {t.name}
            </button>
          ))}
        </div>

        <div className="toolbar">
          <div className="chips" role="group" aria-label="Filter by boutique">
            {FILTERS.map((f) => (
              <button key={f.key} type="button" className="chip chip--small" aria-pressed={filter.key === f.key} onClick={() => update("filter", f.key)}>
                {f.label}
              </button>
            ))}
          </div>
          <label className="sort">
            Sort by
            <select value={sort} onChange={(e) => update("sort", e.target.value === "rating" ? "rating" : "")}>
              <option value="latest">Latest</option>
              <option value="rating">Top Rated</option>
            </select>
          </label>
        </div>

        <Alert>{saveError}</Alert>
        {data.servicesFailed && type && <Alert>Services could not be loaded, so service filtering is unavailable right now.</Alert>}

        {data.status === "ready" && (
          <div className="results-line">
            <p role="status">
              {results.length} {results.length === 1 ? "boutique" : "boutiques"}
              {type && ` offering ${type.name.toLowerCase()}`}
              {q && ` for “${q}”`}
            </p>
            {filtered && (
              <button type="button" className="link-btn" onClick={() => setParams({}, { replace: true })}>
                <X size={14} aria-hidden="true" /> Clear filters
              </button>
            )}
          </div>
        )}

        {data.status === "loading" && (
          <div className="grid-boutiques" role="status">
            <span className="sr-only">Loading boutiques</span>
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="sn-shimmer sk-card" aria-hidden="true" />
            ))}
          </div>
        )}

        {data.status === "error" && (
          <State title="Boutiques didn't load" action={<button type="button" className="sn-btn" onClick={() => setAttempt((n) => n + 1)}>Try again</button>}>
            {data.message}
          </State>
        )}

        {data.status === "ready" && results.length === 0 && (
          <State
            icon={SearchX}
            title="No boutiques found"
            action={filtered && <button type="button" className="sn-btn" onClick={() => setParams({}, { replace: true })}>Clear filters</button>}
          >
            {filtered ? "Try another service, search or filter." : "No boutiques are listed yet."}
          </State>
        )}

        {data.status === "ready" && results.length > 0 && (
          <div className="grid-boutiques">
            <h2 className="sr-only">Results</h2>
            {results.map((b) => {
              const services = data.services[b._id] || [];
              return (
                <BoutiqueCard
                  key={b._id}
                  boutique={b}
                  fromPrice={lowestPrice(type ? services.filter((s) => matchesType(s, type)) : services)}
                  description={b.description}
                  saved={ids.includes(b._id)}
                  busy={pendingId === b._id}
                  onToggleSave={() => save(b._id)}
                />
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
