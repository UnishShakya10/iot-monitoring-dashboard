export default function PageHeading({ eyebrow, title, description, aside }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:mb-7 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-400">{eyebrow}</p>}
        <h1 className="m-0 text-[25px] font-semibold leading-tight tracking-tight text-white sm:text-[29px]">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-slate-400">{description}</p>}
      </div>
      {aside && <div className="pb-0.5 text-[11px] font-medium text-slate-500">{aside}</div>}
    </div>
  )
}
