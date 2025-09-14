"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

const PARKING_OPTIONS = ["free", "paid", "lot", "street", "valet", "rideshare_area"] as const;

type ParkingOption = typeof PARKING_OPTIONS[number];

export default function DataManagerVenues() {
  const cities = useQuery(api.cities.getAll);
  const [cityId, setCityId] = useState<Id<"cities"> | null>(null);
  useEffect(() => {
    if (!cityId && cities && cities.length > 0) setCityId(cities[0]._id);
  }, [cities, cityId]);

  const venues = useQuery(
    api.venues.getVenuesByCity,
    cityId ? { cityId } : "skip"
  );

  const createVenue = useMutation(api.venues.createVenue);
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
        {cities?.map((c) => (
          <option key={c._id} value={c._id as string}>
            {c.name}, {c.state}
          </option>
        ))}
      </select>
    ),
    [cities, cityId]
  );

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
          {venues?.map((v) => (
            <div key={v._id} className="border border-gray-700 rounded p-3 text-gray-200">
              <div className="font-semibold text-white">{v.name}</div>
              <div className="text-sm text-gray-400">{v.address || "No address"}</div>
              <div className="text-xs text-gray-500 mt-1">
                {v.capacity ? `${v.capacity} capacity` : "Capacity n/a"} · {v.isActive ? "Active" : "Inactive"}
              </div>
            </div>
          ))}
          {venues && venues.length === 0 && (
            <div className="text-gray-400">No venues yet.</div>
          )}
        </div>
      </div>
    </div>
  );
}
