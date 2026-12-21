import { ChevronDown } from 'lucide-react';
import { daeipArchive } from '../data/daeipArchive';

const summaryStyle = 'flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 [&::-webkit-details-marker]:hidden';

export function DaeipArchive() {
  return (
    <section id="daeip-dates" aria-labelledby="daeip-dates-title" className="mt-8 scroll-mt-28 rounded-[2rem] border border-brand-ink/10 bg-brand-paper p-6 sm:p-10">
      <p className="section-label text-brand-accent">2027학년도 대입</p>
      <h3 id="daeip-dates-title" className="mt-4 text-2xl font-black tracking-[-0.04em] sm:text-3xl">수시 원서접수·면접 일정</h3>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-brand-ink/65">
        수시 원서접수와 면접은 끝났습니다. 대학별 학생부교과·학생부종합 면접일과 수능최저학력기준은 아래에서 펼쳐 볼 수 있습니다.
      </p>
      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {daeipArchive.overview.map((item) => (
          <article key={item.label} className="rounded-[1.4rem] bg-white p-5 first:bg-brand-ink first:text-white">
            <p className="text-xs font-black opacity-75">{item.label}</p>
            <p className="mt-2 text-xl font-black tracking-[-0.04em]">{item.date}</p>
            <p className="mt-2 text-xs leading-5 opacity-75">{item.note}</p>
            <a href={item.href} target={item.href.startsWith("#") ? undefined : "_blank"} rel={item.href.startsWith("#") ? undefined : "noopener noreferrer"} className="mt-2 inline-block text-xs font-bold underline underline-offset-2">{item.sourceLabel}</a>
          </article>
        ))}
      </div>
      <details id="daeip-universities" className="mt-8 scroll-mt-28">
        <summary className={`${summaryStyle} inline-flex w-fit rounded-full border border-brand-ink/15 bg-white px-5 text-sm font-black`}>
          대학별 일정 보기 <ChevronDown size={16} aria-hidden="true" />
        </summary>
        <p className="mt-5 text-sm leading-6 text-brand-ink/65">{daeipArchive.note}</p>
        <div className="mt-4 grid items-start gap-3 sm:grid-cols-2">
          {daeipArchive.schools.map((school) => (
            <details key={school.id} className="rounded-2xl border border-brand-ink/10 bg-white px-4 py-1">
              <summary className={`${summaryStyle} py-2`}>
                <span><span className="block font-black">{school.name}</span><span className="mt-1 block text-xs font-semibold text-brand-ink/65">원서 {school.apply}</span></span>
                <ChevronDown size={16} aria-hidden="true" className="shrink-0" />
              </summary>
              <div className="space-y-3 border-t border-brand-ink/10 py-3">
                {school.tracks.map((track) => (
                  <div key={track.name} className="rounded-xl bg-brand-paper px-3 py-2.5">
                    <p className="text-sm font-black">{track.name}</p>
                    <dl className="mt-1.5 grid grid-cols-[3.4rem_minmax(0,1fr)] gap-x-1 gap-y-1 text-xs leading-6">
                      <dt className="font-bold text-brand-ink/65">면접</dt><dd>{track.interview}</dd>
                      <dt className="font-bold text-brand-ink/65">수능최저</dt><dd>{track.minimum}</dd>
                    </dl>
                  </div>
                ))}
                <div className="flex flex-wrap gap-3 pb-1 text-xs font-bold text-brand-accent">
                  {school.sources.map((source) => (
                    <a key={source.href} href={source.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{source.label}</a>
                  ))}
                </div>
              </div>
            </details>
          ))}
        </div>
      </details>
    </section>
  );
}
