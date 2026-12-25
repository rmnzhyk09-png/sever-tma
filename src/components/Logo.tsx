export function Logo({ light = true }: { light?: boolean }) {
  return (
    <div className="flex select-none items-start gap-1.5">
      <span className={`font-grot text-[20px] font-bold leading-none tracking-[0.18em] ${light ? 'text-white' : 'text-ink'}`}>
        SEVER
      </span>
      <span className="mt-[1px] inline-block h-[7px] w-[7px] rounded-[2px] bg-clay" />
    </div>
  );
}
