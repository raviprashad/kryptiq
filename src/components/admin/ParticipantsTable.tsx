"use client";

import { useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { adminApiUrl } from "@/lib/admin-path";
import type { ExamRecord } from "@/lib/records.server";
import { inputClass } from "./ui";

export default function ParticipantsTable({ records }: { records: ExamRecord[] }) {
  const pathname = usePathname();
  const [search, setSearch] = useState("");
  const [result, setResult] = useState("");
  const [course, setCourse] = useState("");
  const courses = useMemo(
    () => [...new Set(records.map((r) => r.course))].sort(),
    [records],
  );
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((r) => {
      if (result === "passed" && !r.passed) return false;
      if (result === "failed" && r.passed) return false;
      if (course && r.course !== course) return false;
      if (q && !`${r.name} ${r.email} ${r.organisation} ${r.contact}`.toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [records, search, result, course]);

  const exportParams = new URLSearchParams();
  if (search) exportParams.set("search", search);
  if (result) exportParams.set("result", result);
  if (course) exportParams.set("course", course);

  return (
    <div>
      <div className="flex flex-wrap items-end gap-4">
        <div className="min-w-56 flex-1">
          <label htmlFor="participant-search" className="block text-sm font-medium">
            Search name, email, organisation or contact
          </label>
          <input id="participant-search" value={search}
            onChange={(e) => setSearch(e.target.value)} className={inputClass}
            placeholder="Search participants…" />
        </div>
        <div>
          <label htmlFor="participant-result" className="block text-sm font-medium">Result</label>
          <select id="participant-result" value={result}
            onChange={(e) => setResult(e.target.value)} className={inputClass}>
            <option value="">All results</option>
            <option value="passed">Passed</option>
            <option value="failed">Failed</option>
          </select>
        </div>
        <div>
          <label htmlFor="participant-course" className="block text-sm font-medium">Course</label>
          <select id="participant-course" value={course}
            onChange={(e) => setCourse(e.target.value)} className={inputClass}>
            <option value="">All courses</option>
            {courses.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <a
          href={adminApiUrl(`/api/admin/participants/export?${exportParams.toString()}`, pathname)}
          className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-medium transition hover:border-brand-blue/50"
        >
          Export CSV
        </a>
      </div>

      <p className="mt-4 text-sm text-slate-600" role="status">
        Showing {filtered.length} of {records.length} attempts, newest first.
      </p>

      <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              {["Participant", "Organisation", "Course", "Score", "Result", "Date", "Certificate"].map((h) => (
                <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => (
              <tr key={`${r.takenAt}-${r.email}-${i}`} className="border-t border-slate-100 align-top">
                <td className="px-4 py-3">
                  <span className="font-medium">{r.name}</span>
                  <span className="block text-xs text-slate-500">{r.email}</span>
                  <span className="block text-xs text-slate-500">{r.contact}</span>
                </td>
                <td className="px-4 py-3">{r.organisation}</td>
                <td className="px-4 py-3">{r.course}</td>
                <td className="px-4 py-3 whitespace-nowrap">{r.score}/{r.total} ({r.percent}%)</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    r.passed ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                  }`}>
                    {r.passed ? "Passed" : "Failed"}
                  </span>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {new Date(r.takenAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                </td>
                <td className="px-4 py-3 text-xs">{r.certificateId || "—"}</td>
              </tr>
            ))}
            {!filtered.length && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                  No participants match. Exam attempts will appear here as people take the test.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
