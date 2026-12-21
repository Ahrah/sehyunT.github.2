const reviewTitle = '2027학년도 고입 모의면접 후기';
const photos = [
  {
    "file": "/class-reviews/2027-mock-interview/feedback-01.webp",
    "width": 1000,
    "height": 1624
  },
  {
    "file": "/class-reviews/2027-mock-interview/feedback-02.webp",
    "width": 1000,
    "height": 1576
  },
  {
    "file": "/class-reviews/2027-mock-interview/feedback-03.webp",
    "width": 1000,
    "height": 1466
  },
  {
    "file": "/class-reviews/2027-mock-interview/feedback-04.webp",
    "width": 1000,
    "height": 1488
  },
  {
    "file": "/class-reviews/2027-mock-interview/feedback-05.webp",
    "width": 1000,
    "height": 1432
  },
  {
    "file": "/class-reviews/2027-mock-interview/feedback-06.webp",
    "width": 1000,
    "height": 1525
  },
  {
    "file": "/class-reviews/2027-mock-interview/feedback-07.webp",
    "width": 1000,
    "height": 1501
  },
  {
    "file": "/class-reviews/2027-mock-interview/feedback-08.webp",
    "width": 1000,
    "height": 1586
  }
];

export function ClassReviews({ searchQuery }: { searchQuery: string }) {
  const terms = searchQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = terms.every((word) => (reviewTitle + ' 수업 후기 사진 평가지').toLowerCase().includes(word));

  return (
    <div id="class-reviews-panel">
      {matches ? (
        <article aria-labelledby="class-review-2027-heading" className="border border-brand-light-gray bg-brand-bg p-5 sm:p-8">
          <h3 id="class-review-2027-heading" className="text-xl font-extrabold tracking-tight text-brand-text sm:text-2xl">{reviewTitle}</h3>
          <p className="mt-2 text-xs leading-5 text-brand-gray">{'*평가지를 작성해준 모든 친구들에게 감사 인사를 드립니다<3'}</p>
          <a href="/mock-interview/#evaluation-example" className="mt-3 inline-block text-sm font-semibold text-brand-accent underline underline-offset-2">모의면접 평가지 예시 보기</a>
          <div className="mt-5 grid grid-cols-1 items-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map(({ file, width, height }, index) => (
              <a
                key={file}
                href={file}
                target="_blank"
                rel="noopener noreferrer"
                className="block border border-brand-light-gray bg-white transition-colors hover:border-brand-accent focus-visible:outline-2 focus-visible:outline-brand-accent"
                aria-label={`모의면접 후기 사진 ${index + 1} 크게 보기 (새 창)`}
              >
                <img
                  src={file}
                  alt={`2027학년도 고입 모의면접 학생 후기 ${index + 1}`}
                  width={width}
                  height={height}
                  loading="lazy"
                  decoding="async"
                  className="block h-auto w-full"
                />
              </a>
            ))}
          </div>
        </article>
      ) : (
        <p className="border border-dashed border-brand-light-gray bg-brand-bg py-16 text-center text-sm text-brand-gray">검색 조건과 일치하는 후기가 없습니다.</p>
      )}
    </div>
  );
}
