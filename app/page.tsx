"use client";

import dynamic from "next/dynamic";

// Dynamically import the upload content to prevent pdfjs-dist from being
// included in the SSR bundle (it uses DOMMatrix which is browser-only)
const UploadContent = dynamic(() => import("@/components/upload/UploadContent"), {
  ssr: false,
  loading: () => (
    <div className="flex-1 flex items-center justify-center min-h-screen">
      <div className="flex flex-col items-center gap-4">
        <div className="w-16 h-16 skeleton rounded-2xl" />
        <div className="w-32 h-4 skeleton" />
      </div>
    </div>
  ),
});

export default function UploadPage() {
  return <UploadContent />;
}
