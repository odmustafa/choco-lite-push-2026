"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id, Doc } from "@/convex/_generated/dataModel";

const PARKING_OPTIONS = ["free", "paid", "lot", "street", "valet", "rideshare_area"] as const;

type VenueWithCounts = Doc<"venues"> & { pastShows: number; upcomingShows: number };

type ParkingOption = typeof PARKING_OPTIONS[number];

export default function DataManagerVenues() {
  const cities = useQuery(api.cities.getAll);
  const [cityId, setCityId] = useState<Id<"cities"> | null>(null);
  useEffect(() => {
    if (!cityId && cities && cities.length > 0) setCityId(cities[0]._id);
  }, [cities, cityId]);

  const venues = useQuery(
    api.venues.getVenuesWithShowCounts,
    cityId ? { cityId } : "skip"
  ) as (VenueWithCounts[] | undefined);

  const createVenue = useMutation(api.venues.createVenue);
  const updateVenue = useMutation(api.venues.updateVenue);
  const [viewVenue, setViewVenue] = useState<VenueWithCounts | null>(null);
  const [editVenue, setEditVenue] = useState<VenueWithCounts | null>(null);

  const [form, setForm] = useState({
    name: "",
    address: "",
    capacity: "",
    contactPerson: "",
    contactEmail: "",
    contactPhone: "",
    notes: "",
    parking: [] as ParkingOption[],
  });
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityId || !form.name) return;
    try {
      setSubmitting(true);
      await createVenue({
        cityId,
        name: form.name.trim(),
        address: form.address.trim(),
        capacity: form.capacity ? Number(form.capacity) : undefined,
        contactPerson: form.contactPerson.trim() || undefined,
        contactEmail: form.contactEmail.trim() || undefined,
        contactPhone: form.contactPhone.trim() || undefined,
        notes: form.notes.trim() || undefined,
        parkingOptions: form.parking.length ? form.parking : undefined,
      });
      setForm({
        name: "",
        address: "",
        capacity: "",
        contactPerson: "",
        contactEmail: "",
        contactPhone: "",
        notes: "",
        parking: [],
      });
      alert("Venue added");
    } catch (err) {
      console.error(err);
      alert("Failed to add venue");
    } finally {
      setSubmitting(false);
    }
  };

  const CitySelect = useMemo(
    () => (
      <select
        className="bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white"
        value={cityId ?? ""}
        onChange={(e) => setCityId(e.target.value as Id<"cities">)}
      >
        {cities?.map((c: Doc<'cities'>) => (
          <option key={c._id} value={c._id as string}>
            {c.name}, {c.state}
          </option>
        ))}
      </select>
    ),
    [cities, cityId]
  );

  const selectedCity = useMemo(() => cities?.find((c: Doc<'cities'>) => c._id === cityId) ?? null, [cities, cityId]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-white font-semibold">Venues</h3>
        <div className="flex items-center gap-2">City: {CitySelect}</div>
      </div>

      <form onSubmit={onSubmit} className="bg-gray-800 rounded-lg p-4">
        <h4 className="text-white font-medium mb-3">Add Venue</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input placeholder="Venue name" value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            required className="bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" />
          <input placeholder="Address" value={form.address}
            onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
            className="bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" />
          <input placeholder="Capacity" type="number" min={0} value={form.capacity}
            onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))}
            className="bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" />
          <input placeholder="Contact person" value={form.contactPerson}
            onChange={(e) => setForm((f) => ({ ...f, contactPerson: e.target.value }))}
            className="bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" />
          <input placeholder="Contact email" type="email" value={form.contactEmail}
            onChange={(e) => setForm((f) => ({ ...f, contactEmail: e.target.value }))}
            className="bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" />
          <input placeholder="Contact phone" value={form.contactPhone}
            onChange={(e) => setForm((f) => ({ ...f, contactPhone: e.target.value }))}
            className="bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" />
        </div>
        <textarea placeholder="Notes" value={form.notes}
          onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
          className="mt-3 w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" />

        <div className="mt-3 flex flex-wrap gap-3 items-center">
          <div className="text-sm text-gray-300">Parking:</div>
          {PARKING_OPTIONS.map((p) => (
            <label key={p} className="text-gray-200 text-sm inline-flex items-center gap-2">
              <input type="checkbox" className="accent-pink-600"
                checked={form.parking.includes(p)}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    parking: e.target.checked
                      ? [...f.parking, p]
                      : f.parking.filter((x) => x !== p),
                  }))
                }
              />
              {p}
            </label>
          ))}

          <button type="submit" disabled={submitting} className="ml-auto px-4 py-2 rounded bg-pink-600 hover:bg-pink-700 text-white font-medium">
            {submitting ? "Saving..." : "Add Venue"}
          </button>
        </div>
      </form>

      <div className="bg-gray-800 rounded-lg p-4">
        <h4 className="text-white font-medium mb-3">Venues in Selected City</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {venues?.slice().sort((a, b) => a.name.localeCompare(b.name)).map((v) => (
            <div key={v._id} className="border border-gray-700 rounded p-3 text-gray-200 flex flex-col gap-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold text-white">{v.name}</div>
                  <div className="text-xs text-gray-400">{selectedCity ? `${selectedCity.name}, ${selectedCity.state}` : ''}</div>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded ${v.isActive ? 'bg-green-900 text-green-200' : 'bg-gray-700 text-gray-300'}`}>{v.isActive ? 'Active' : 'Inactive'}</span>
              </div>
              <div className="text-sm text-gray-400">{v.address || "No address"}</div>
              <div className="text-xs text-gray-500">
                {v.capacity ? `${v.capacity} capacity` : "Capacity n/a"}
              </div>
              <div className="text-xs text-gray-300 mt-1">
                Past: <strong>{v.pastShows ?? 0}</strong> • Upcoming/Ongoing: <strong>{v.upcomingShows ?? 0}</strong>
              </div>
              <div className="mt-2 flex gap-2">
                <button onClick={() => setViewVenue(v)} className="px-3 py-1 rounded bg-gray-700 hover:bg-gray-600 text-white text-sm">View Details</button>






                <button onClick={() => setEditVenue(v)} className="px-3 py-1 rounded bg-pink-600 hover:bg-pink-700 text-white text-sm">Edit</button>
              </div>
            </div>
          ))}
          {venues && venues.length === 0 && (
            <div className="text-gray-400">No venues yet.</div>
          )}
        </div>
      </div>

      {/* Details Modal */}
      {viewVenue && (
        <VenueDetailsModal venue={viewVenue} onClose={() => setViewVenue(null)} />
      )}

      {/* Edit Modal */}
      {editVenue && (
        <VenueEditModal
          venue={editVenue}
          onClose={() => setEditVenue(null)}
          onSave={async (vals) => {
            await updateVenue({ venueId: editVenue._id, ...vals });
            setEditVenue(null);
          }}
        />
      )}
    </div>
  );
}

function VenueDetailsModal({ venue, onClose }: { venue: Doc<'venues'>; onClose: () => void }) {
  const shows = useQuery(api.shows.getShowsByVenue, { venueId: venue._id as Id<'venues'> });
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
      <div className="w-full max-w-3xl bg-gray-900 border border-gray-700 rounded-lg p-6 relative">
        <button aria-label="Close" onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-white">×</button>
        <h3 className="text-xl font-semibold text-white mb-2">{venue.name}</h3>
        <div className="text-sm text-gray-300 mb-4">{venue.address}</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          <div className="bg-gray-800 rounded p-3">
            <div><strong>Capacity:</strong> {venue.capacity ?? 'N/A'}</div>
            <div><strong>Status:</strong> {venue.isActive ? 'Active' : 'Inactive'}</div>
            <div><strong>Parking:</strong> {(venue.parkingOptions?.join(', ')) || 'N/A'}</div>
          </div>
          <div className="bg-gray-800 rounded p-3">
            <div className="text-gray-400 whitespace-pre-wrap"><strong className="text-gray-200">Notes:</strong> {venue.notes || '—'}</div>
          </div>
        </div>
        <div className="mt-6">
          <h4 className="text-white font-medium mb-2">Upcoming / Ongoing Shows</h4>
          {shows === undefined && <div className="text-sm text-gray-400">Loading…</div>}
          {shows && shows.upcomingOrOngoing.length === 0 && <div className="text-sm text-gray-500">None</div>}
          <ul className="space-y-1">
            {shows?.upcomingOrOngoing.map((s: Doc<'shows'>) => (
              <li key={s._id} className="text-sm">
                <a href={`/shows/${s.slugYear}/${s.slugCity}/${s.slugDate}`} className="text-pink-400 hover:text-pink-300 underline">
                  {s.title}
                </a>
                <span className="text-gray-400"> — {new Date(s.date).toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-6">
          <h4 className="text-white font-medium mb-2">Past Shows</h4>
          {shows && shows.past.length === 0 && <div className="text-sm text-gray-500">None</div>}
          <ul className="space-y-1 max-h-64 overflow-auto pr-2">
            {shows?.past.map((s: Doc<'shows'>) => (
              <li key={s._id} className="text-sm">
                <a href={`/shows/${s.slugYear}/${s.slugCity}/${s.slugDate}`} className="text-pink-400 hover:text-pink-300 underline">
                  {s.title}
                </a>
                <span className="text-gray-400"> — {new Date(s.date).toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 text-xs text-gray-400">Albums: Coming soon (link to /gallery tagged for this venue)</div>
        </div>
      </div>
    </div>
  );
}

function VenueEditModal({ venue, onClose, onSave }: { venue: Doc<'venues'>; onClose: () => void; onSave: (vals: Partial<Doc<'venues'>>) => Promise<void> }) {
  const [vals, setVals] = useState({
    name: venue.name ?? '',
    address: venue.address ?? '',
    capacity: venue.capacity ?? '',
    contactPerson: venue.contactPerson ?? '',
    contactEmail: venue.contactEmail ?? '',
    contactPhone: venue.contactPhone ?? '',
    notes: venue.notes ?? '',
    isActive: venue.isActive ?? true,
    parkingOptions: (venue.parkingOptions ?? []) as ParkingOption[],
  });
  const [saving, setSaving] = useState(false);

  const toggleParking = (p: ParkingOption) => {
    setVals((v) => {
      const has = v.parkingOptions.includes(p);
      return { ...v, parkingOptions: has ? v.parkingOptions.filter((x: ParkingOption) => x !== p) : [...v.parkingOptions, p] };
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
      <div className="w-full max-w-2xl bg-gray-900 border border-gray-700 rounded-lg p-6 relative">
        <button aria-label="Close" onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-white">×</button>
        <h3 className="text-xl font-semibold text-white mb-4">Edit Venue</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input className="bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white" placeholder="Name" value={vals.name} onChange={(e) => setVals({ ...vals, name: e.target.value })} />
          <input className="bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white" placeholder="Address" value={vals.address} onChange={(e) => setVals({ ...vals, address: e.target.value })} />
          <input className="bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white" placeholder="Capacity" type="number" value={vals.capacity} onChange={(e) => setVals({ ...vals, capacity: e.target.valueAsNumber || '' })} />
          <input className="bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white" placeholder="Contact person" value={vals.contactPerson} onChange={(e) => setVals({ ...vals, contactPerson: e.target.value })} />
          <input className="bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white" placeholder="Contact email" type="email" value={vals.contactEmail} onChange={(e) => setVals({ ...vals, contactEmail: e.target.value })} />
          <input className="bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white" placeholder="Contact phone" value={vals.contactPhone} onChange={(e) => setVals({ ...vals, contactPhone: e.target.value })} />
        </div>
        <textarea className="mt-3 w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white" placeholder="Notes" value={vals.notes} onChange={(e) => setVals({ ...vals, notes: e.target.value })} />

        <div className="mt-3 flex flex-wrap gap-3 items-center">
          <label className="text-gray-200 text-sm inline-flex items-center gap-2">
            <input type="checkbox" className="accent-pink-600" checked={vals.isActive} onChange={(e) => setVals({ ...vals, isActive: e.target.checked })} /> Active
          </label>
          <div className="text-sm text-gray-300">Parking:</div>
          {PARKING_OPTIONS.map((p) => (
            <label key={p} className="text-gray-200 text-sm inline-flex items-center gap-2">
              <input type="checkbox" className="accent-pink-600" checked={vals.parkingOptions.includes(p)} onChange={() => toggleParking(p)} />
              {p}
            </label>
          ))}
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 rounded bg-gray-700 hover:bg-gray-600 text-white">Cancel</button>
          <button
            onClick={async () => {
              setSaving(true);
              await onSave({
                name: vals.name || undefined,
                address: vals.address || undefined,
                capacity: typeof vals.capacity === 'number' ? vals.capacity : undefined,
                contactPerson: vals.contactPerson || undefined,
                contactEmail: vals.contactEmail || undefined,
                contactPhone: vals.contactPhone || undefined,
                notes: vals.notes || undefined,
                isActive: vals.isActive,
                parkingOptions: vals.parkingOptions.length ? vals.parkingOptions : undefined,
              });
              setSaving(false);
            }}
            disabled={saving}
            className="px-4 py-2 rounded bg-pink-600 hover:bg-pink-700 text-white disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
