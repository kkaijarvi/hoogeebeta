type Props = { embedded?: boolean };

export default function Fields({ embedded }: Props) {
  return (
    <section
      id="fields"
      className={
        embedded
          ? "card-image-bleed card-image-bleed--fields rounded-card shadow-card overflow-hidden flex flex-col min-h-0 h-full"
          : "card-image-bleed card-image-bleed--fields rounded-card shadow-card overflow-hidden flex flex-col col-span-1 sm:col-span-2 lg:col-span-5"
      }
    >
      <div className="px-4 pt-4 pb-2">
        <h2 className="mb-2 text-xs font-semibold tracking-wide text-slate-500">
          KENTÄT
        </h2>
      </div>
    </section>
  );
}
