"use client";

import { useState } from "react";

export default function Home() {
  const [form, setForm] = useState({
    buildingType: "", buildingSize: "", targetLevel: "", budget: "",
    buildingConditions: "", occupancyType: "", usgbcStatus: "",
  });
  const [report, setReport] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setReport("");
    try {
      const res = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Failed");
      else setReport(data.report);
    } catch { setError("An error occurred"); }
    finally { setLoading(false); }
  };

  const isValid = Object.values(form).every((v) => v);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-cyan-400 mb-2">AI LEED Certification Roadmap</h1>
          <p className="text-slate-400">Generate LEED certification checklists and implementation roadmaps</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-slate-800 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: "Building Type", name: "buildingType", options: ["New Construction", "Core & Shell", "Commercial Interiors", "Existing Building Operations"] },
              { label: "Certification Level Target", name: "targetLevel", options: ["Certified (40-49 pts)", "Silver (50-59 pts)", "Gold (60-79 pts)", "Platinum (80+ pts)"] },
              { label: "USGBC Registration Status", name: "usgbcStatus", options: ["Not registered", "Registered - in progress", "Registered - submitted"] },
            ].map((s) => (
              <div key={s.name}>
                <label className="block text-sm font-medium text-slate-300 mb-1">{s.label}</label>
                <select name={s.name} value={form[s.name as keyof typeof form]} onChange={handleChange}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500">
                  <option value="">Select</option>
                  {s.options.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            ))}
            {[
              { label: "Building Size (sq ft)", name: "buildingSize", type: "number", placeholder: "50000" },
              { label: "Budget for Upgrades ($)", name: "budget", type: "number", placeholder: "500000" },
            ].map((f) => (
              <div key={f.name}>
                <label className="block text-sm font-medium text-slate-300 mb-1">{f.label}</label>
                <input name={f.name} type={f.type || "text"} placeholder={f.placeholder} value={form[f.name as keyof typeof form]} onChange={handleChange}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
              </div>
            ))}
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-300 mb-1">Current Building Conditions</label>
              <textarea name="buildingConditions" placeholder="Describe current HVAC, lighting, envelope condition..." value={form.buildingConditions} onChange={handleChange}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500" rows={2} />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-300 mb-1">Occupancy Type</label>
              <input name="occupancyType" type="text" placeholder="Office, Retail, Warehouse, Mixed-use..." value={form.occupancyType} onChange={handleChange}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
            </div>
          </div>

          <button type="submit" disabled={!isValid || loading}
            className={`w-full py-3 px-6 rounded-lg font-semibold transition-colors ${isValid && !loading ? "bg-cyan-500 hover:bg-cyan-600 text-slate-900" : "bg-slate-700 text-slate-500 cursor-not-allowed"}`}>
            {loading ? "Generating Roadmap..." : "Generate LEED Roadmap"}
          </button>
        </form>

        {error && <div className="mt-6 p-4 bg-red-900/30 border border-red-700 rounded-lg text-red-300">{error}</div>}

        {report && (
          <div className="mt-8 bg-slate-900 rounded-xl p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-green-400 mb-4">LEED Certification Roadmap</h2>
            <div className="text-slate-300 whitespace-pre-wrap">{report}</div>
          </div>
        )}
      </div>
    </div>
  );
}