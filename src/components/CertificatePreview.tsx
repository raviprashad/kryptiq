"use client";

import { useState } from "react";
import { course } from "@/data/site";

export default function CertificatePreview() {
  const [name, setName] = useState("");
  const shown = name.trim() || "Your Name";
  return (
    <div>
      <label htmlFor="preview-name" className="block text-sm font-medium">
        Type your name to preview your certificate
      </label>
      <input
        id="preview-name"
        value={name}
        maxLength={80}
        onChange={(e) => setName(e.target.value)}
        placeholder="Your name"
        className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
      />
      <svg viewBox="0 0 842 595" role="img" aria-label={`Sample certificate for ${shown}`} className="mt-4 w-full bg-white shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-2xl">
        <rect x="24" y="24" width="794" height="547" fill="none" stroke="#0b1a3a" strokeWidth="2" />
        <rect x="34" y="47" width="258" height="5" fill="#19b5fe" />
        <rect x="292" y="47" width="258" height="5" fill="#2456d6" />
        <rect x="550" y="47" width="258" height="5" fill="#7c3aed" />
        <image href="/logo.png" x="375" y="75" width="92" height="92" />
        <g textAnchor="middle" fill="#59667a" fontFamily="Georgia, serif" fontSize="17">
          <text x="421" y="205" letterSpacing="2">CERTIFICATE OF ACHIEVEMENT</text>
          <text x="421" y="245">This is to certify that</text>
          <text x="421" y="307" fill="#0b1a3a" fontSize="40" fontWeight="bold" textLength={shown.length > 26 ? 620 : undefined} lengthAdjust="spacingAndGlyphs">{shown}</text>
          <text x="421" y="350">has successfully completed the course</text>
          <text x="421" y="395" fill="#2456d6" fontSize="28" fontWeight="bold">{course.title}</text>
          <text x="421" y="470" fontSize="14">Issued by kryptiq</text>
          <text x="421" y="530" fontSize="13">Sample only. Not a valid certificate.</text>
        </g>
      </svg>
    </div>
  );
}
