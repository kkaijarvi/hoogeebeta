import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-4 py-12">
      <h2 className="text-lg font-semibold text-slate-700">Sivua ei löydy</h2>
      <p className="text-sm text-slate-500">
        Etusivu:{" "}
        <Link href="/" className="text-hoogeeBlue underline hover:no-underline">
          HOOGEESSA ON HYVÄ OLLA
        </Link>
      </p>
    </div>
  );
}
