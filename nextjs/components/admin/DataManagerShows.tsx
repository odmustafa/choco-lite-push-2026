"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import type { Doc } from "@/convex/_generated/dataModel";


export default function DataManagerShows() {
  const cities = useQuery(api.cities.getAll);
  const [cityId, setCityId] = useState<Id<"cities"> | null>(null);
  useEffect(() => {
    if (!cityId && cities && cities.length > 0) setCityId(cities[0]._id);
  }, [cities, cityId]);

  const venues = useQuery(
    api.venues.getVenuesByCity,
    cityId ? { cityId } : "skip"
  );

  const [venueId, setVenueId] = useState<Id<"venues"> | null>(null);
  useEffect(() => {
    if (venues && venues.length > 0) setVenueId(venues[0]._id);
  }, [venues]);

  const createShow = useMutation(api.shows.createShow);
  const [form, setForm] = useState({
    title: "",
    description: "",
    date: "",
    endDate: "",
    startTime: "19:00",
    endTime: "23:00",
    ticketRegular: "",
    regularSaleStartDate: "",
    regularSaleEndDate: "",
    isAcceptingApplications: false,
  });
  const [submitting, setSubmitting] = useState(false);

  const CitySelect = useMemo(
    () => (
      <select
        className="bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white"
        value={cityId ?? ""}
        onChange={(e) => setCityId(e.target.value as Id<"cities">)}
      >
        {cities?.map((c: { _id: Id<'cities'>; name: string; state: string }) => (
          <option key={c._id} value={c._id as string}>
            {c.name}, {c.state}
          </option>
        ))}
      </select>
    ),
    [cities, cityId]
  );

  const VenueSelect = useMemo(
    () => (
      <select
        className="bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white"
        value={venueId ?? ""}
        onChange={(e) => setVenueId(e.target.value as Id<"venues">)}
      >
        {venues?.map((v: { _id: Id<'venues'>; name: string }) => (
          <option key={v._id} value={v._id as string}>
            {v.name}
          </option>
        ))}
      </select>
    ),
    [venues, venueId]
  );

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityId || !venueId || !form.title || !form.date) return;
    try {
      setSubmitting(true);
      await createShow({
        cityId,
        venueId,
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        date: Date.parse(form.date),
        endDate: form.endDate ? Date.parse(form.endDate) : undefined,
        startTime: form.startTime,
        endTime: form.endTime,
        ticketPrice: { regular: Number(form.ticketRegular) },
        regularSaleStartDate: Date.parse(form.regularSaleStartDate),
        regularSaleEndDate: Date.parse(form.regularSaleEndDate),
        isAcceptingApplications: form.isAcceptingApplications,
      });
      setForm({
        title: "",
        description: "",
        date: "",
        endDate: "",
        startTime: "19:00",
        endTime: "23:00",
        ticketRegular: "",
        regularSaleStartDate: "",
        regularSaleEndDate: "",
        isAcceptingApplications: false,
      });
      alert("Show created");
    } catch (err) {
      console.error(err);
      alert("Failed to create show");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="text-gray-300">City:</div>
        {CitySelect}
        <div className="text-gray-300">Venue:</div>
        {VenueSelect}
      </div>

      <form onSubmit={onSubmit} className="bg-gray-800 rounded-lg p-4">
        <h4 className="text-white font-medium mb-3">Create Show</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input placeholder="Title" value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            required className="bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" />
          <input type="date" placeholder="Date" value={form.date}
            onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
            required className="bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" />
          <input type="date" placeholder="End date (optional)" value={form.endDate}
            onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
            className="bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" />
          <input type="time" placeholder="Start time" value={form.startTime}
            onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))}
            className="bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" />
          <input type="time" placeholder="End time" value={form.endTime}
            onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))}
            className="bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" />
          <input type="number" min={0} step="0.01" placeholder="Regular ticket price" value={form.ticketRegular}
            onChange={(e) => setForm((f) => ({ ...f, ticketRegular: e.target.value }))}
            className="bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" />
          <input type="date" placeholder="Regular sale start" value={form.regularSaleStartDate}
            onChange={(e) => setForm((f) => ({ ...f, regularSaleStartDate: e.target.value }))}
            required className="bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" />
          <input type="date" placeholder="Regular sale end" value={form.regularSaleEndDate}
            onChange={(e) => setForm((f) => ({ ...f, regularSaleEndDate: e.target.value }))}
            required className="bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" />
        </div>
        <textarea placeholder="Description" value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          className="mt-3 w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" />

        <label className="mt-3 inline-flex items-center gap-2 text-gray-200 text-sm">
          <input type="checkbox" className="accent-pink-600"
            checked={form.isAcceptingApplications}
            onChange={(e) => setForm((f) => ({ ...f, isAcceptingApplications: e.target.checked }))} />
          Accepting applications
        </label>

        <div className="mt-4">
          <button type="submit" disabled={submitting} className="px-4 py-2 rounded bg-pink-600 hover:bg-pink-700 text-white font-medium">
            {submitting ? "Saving..." : "Create Show"}
          </button>
        </div>
      </form>
    </div>
  );
}
