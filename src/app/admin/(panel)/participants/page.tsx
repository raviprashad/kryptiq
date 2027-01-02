import ParticipantsTable from "@/components/admin/ParticipantsTable";
import { listRecords } from "@/lib/records.server";

export const dynamic = "force-dynamic";

export default async function ParticipantsPage() {
  const records = [...(await listRecords())].sort((a, b) =>
    b.takenAt.localeCompare(a.takenAt),
  );
  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">Participants</h1>
      <p className="mt-2 max-w-3xl text-slate-600">
        Everyone who has taken a kryptiq certificate exam — passed and failed —
        with their details, marks and certificate ID.
      </p>
      <div className="mt-8">
        <ParticipantsTable records={records} />
      </div>
    </div>
  );
}
