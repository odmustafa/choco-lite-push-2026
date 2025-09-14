"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";

export default function DataManagerCitiesForm() {
  const createCity = useMutation(api.cities.createCity);
  const [form, setForm] = useState({
    name: "",
    state: "",
    country: "USA",
    showsPerYear: 2,
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: name === "showsPerYear" ? Number(value) : value }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.state || !form.country || !form.showsPerYear) return;
    try {
      setSubmitting(true);
      await createCity({
        name: form.name.trim(),
        state: form.state.trim(),
        country: form.country.trim(),
        showsPerYear: form.showsPerYear,
        notes: form.notes?.trim() || undefined,
      });
      setForm({ name: "", state: "", country: "USA", showsPerYear: 2, notes: "" });
      alert("City added");
    } catch (err) {
      console.error(err);
      alert("Failed to add city");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="bg-gray-800 rounded-lg p-4 mb-6">
      <h3 className="text-white font-semibold mb-4">Add City</h3>
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        <input name="name" value={form.name} onChange={onChange} placeholder="City name"
          className="bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" required />
        <input name="state" value={form.state} onChange={onChange} placeholder="State"
          className="bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" required />
        <input name="country" value={form.country} onChange={onChange} placeholder="Country"
          className="bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" required />
        <input name="showsPerYear" type="number" min={0} value={form.showsPerYear} onChange={onChange} placeholder="Shows/yr"
          className="bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" required />
        <button type="submit" disabled={submitting} className="px-4 py-2 rounded bg-pink-600 hover:bg-pink-700 text-white font-medium">
          {submitting ? "Saving..." : "Add City"}
        </button>
      </div>
      <textarea name="notes" value={form.notes} onChange={onChange} placeholder="Notes (optional)"
        className="mt-3 w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" />
    </form>
  );
}

