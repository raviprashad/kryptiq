"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Enquiry } from "@/lib/content-types";
import { ErrorList, adminFetch, btnGhost } from "./ui";

export default function EnquiriesManager({ enquiries }: { enquiries: Enquiry[] }) {
  const router = useRouter();
  const [errors, setErrors] = useState<string[]>([]);
  const [busyId, setBusyId] = useState("");

  async function act(id: string, init: RequestInit) {
    setBusyId(id);
    setErrors([]);
    try {
      await adminFetch("/api/admin/enquiries", init);
      router.refresh();
    } catch (err) {
      setErrors((err as { errors?: string[] }).errors ?? ["Action failed."]);
    } finally {
      setBusyId("");
    }
  }

  if (!enquiries.length) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
        No enquiries yet. Messages from the public Contact form will appear here.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <ErrorList errors={errors} />
      {enquiries.map((e) => (
        <article
          key={e.id}
          className={`rounded-xl border bg-white p-6 ${
            e.read ? "border-slate-200" : "border-brand-blue/50"
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-semibold">
                {e.name}{" "}
                {!e.read && (
                  <span className="ml-1 rounded-full bg-brand-blue px-2.5 py-0.5 text-xs font-semibold text-white">
                    New
                  </span>
                )}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                <a href={`mailto:${e.email}`} className="text-brand-blue underline underline-offset-4">
                  {e.email}
                </a>{" "}
                · {e.topic} ·{" "}
                {new Date(e.at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                className={btnGhost}
                disabled={busyId === e.id}
                onClick={() =>
                  void act(e.id, {
                    method: "PATCH",
                    body: JSON.stringify({ id: e.id, read: !e.read }),
                  })
                }
              >
                {e.read ? "Mark unread" : "Mark read"}
              </button>
              <button
                type="button"
                className={`${btnGhost} border-rose-300 text-rose-700 hover:border-rose-400`}
                disabled={busyId === e.id}
                onClick={() => {
                  if (window.confirm(`Delete the enquiry from ${e.name}?`))
                    void act(e.id, {
                      method: "DELETE",
                      body: JSON.stringify({ id: e.id }),
                    });
                }}
              >
                Delete
              </button>
            </div>
          </div>
          <p className="mt-4 whitespace-pre-wrap leading-relaxed text-slate-700">{e.message}</p>
        </article>
      ))}
    </div>
  );
}
