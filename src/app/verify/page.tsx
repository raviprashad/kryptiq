import type { Metadata } from "next";
import VerifyClient from "@/components/VerifyClient";

export const metadata: Metadata = {
  title: "Verify a Certificate",
  description:
    "Verify a kryptiq certificate using the verification code printed on it.",
};

export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return (
    <section className="mx-auto max-w-4xl px-5 py-16 sm:px-8 sm:py-20">
      <p className="text-sm font-medium text-brand-blue">
        Certificate verification
      </p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
        Verify a kryptiq certificate
      </h1>
      <p className="mt-5 max-w-3xl text-lg leading-relaxed text-slate-600">
        Every kryptiq certificate carries a signed verification code and a QR
        link. Paste the code below — or scan the QR code on the certificate —
        to confirm it is genuine and see the name, marks and date it was
        issued with. A tampered code will not validate.
      </p>
      <div className="mt-10">
        <VerifyClient initialToken={token ?? ""} />
      </div>
    </section>
  );
}
