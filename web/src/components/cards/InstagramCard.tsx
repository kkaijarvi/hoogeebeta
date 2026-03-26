"use client";

export default function InstagramCard() {
  return (
    <section
      id="instagram"
      className="rounded-card shadow-card p-4 flex items-center justify-center text-center col-span-1 sm:col-span-1 lg:col-span-3 h-full"
    >
      <img
        src="/instagram.png"
        alt="Instagram-logo"
        className="w-8 h-8 object-contain"
      />
    </section>
  );
}

