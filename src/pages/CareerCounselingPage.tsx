import { useEffect } from 'react';
import { loadPretendard } from '../config/site';
import {
  APPLY_INTRO,
  BIZ_INFO,
  CAREER_COUNSELING_APPLY_URL,
  CAREER_COUNSELING_CLOSED_MESSAGE,
  COST_GUIDE,
  ELIGIBILITY_NOTE,
  FAQS,
  HERO_COPY,
  PAGE_META,
  PAY_GUIDE,
  PROGRAM_INTRO,
  PROGRAM_STEPS,
  REFUND_ITEMS,
  SCHEDULE_CARDS,
  SCHEDULE_TITLE,
  SUBMIT_LABEL,
  WHY_COPY,
  isCareerCounselingOpen,
} from '../lib/careerCounseling';
import './career-counseling.css';

export const CareerCounselingPage = () => {
  const applicationsOpen = isCareerCounselingOpen();

  useEffect(() => {
    if (!document.querySelector('link[href*="pretendard"]')) {
      loadPretendard();
    }
    document.title = PAGE_META.title;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', PAGE_META.description);
  }, []);

  return (
    <div className="cc-page">
      <div className="elig-bar" role="note">
        <b>{ELIGIBILITY_NOTE.label}</b>{ELIGIBILITY_NOTE.text}
      </div>

      <header className="top">
        <div className="wrap">
          <a className="brand" href="/">
            <img src="/logo-mark.svg" alt="" width={40} height={40} />
            <span className="en"><strong>SEHYUN T</strong><span>ADMISSIONS LAB</span></span>
          </a>
          <div className="top-actions">
            <a className="top-call" href={BIZ_INFO.phoneHref}>{BIZ_INFO.phone}</a>
          </div>
        </div>
      </header>

      <div className="hero">
        <div className="wrap">
          <span className="tag">{HERO_COPY.tag}</span>
          <h1>{HERO_COPY.titleBefore}<br /><em>{HERO_COPY.titleEm}</em></h1>
          <p className="lead">{HERO_COPY.lead}</p>
          <div className="meta">
            {HERO_COPY.chips.map((chip) => <span key={chip}>{chip}</span>)}
          </div>
          <p className="slogan">DESIGN YOUR SUCCESS.</p>
        </div>
      </div>

      <section className="alt">
        <div className="wrap">
          <h2>{WHY_COPY.title}</h2>
          {WHY_COPY.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </section>

      <section id="구성">
        <div className="wrap">
          <h2>{PROGRAM_INTRO.title}</h2>
          <p>{PROGRAM_INTRO.text}</p>
          <div className="steps">
            {PROGRAM_STEPS.map((step) => (
              <div className={`step${step.main ? ' main' : ''}`} key={step.title}>
                <span className="n">{step.n}</span>
                <h3>{step.title}</h3>
                <ul>
                  {step.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="gb" id="일정">
        <div className="wrap">
          <h2>{SCHEDULE_TITLE}</h2>
          <div className="info">
            {SCHEDULE_CARDS.map((card) => (
              <div className="card" key={card.h}>
                <h3>{card.h}</h3>
                <div className={`big${card.red ? ' red' : ''}`}>{card.big}</div>
                <p>{card.p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="alt" id="자격">
        <div className="wrap">
          <h2>신청하기</h2>
          {applicationsOpen ? <p>{APPLY_INTRO} {COST_GUIDE}</p> : null}

          {!applicationsOpen ? (
            <div className="form-success" role="status">
              <p>{CAREER_COUNSELING_CLOSED_MESSAGE}</p>
            </div>
          ) : (
            <div className="apply-cta" id="신청서">
              <p className="pay-guide">{PAY_GUIDE}</p>
              <div className="refund">
                <b>환불 안내</b>
                <ul>
                  {REFUND_ITEMS.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
              <a
                className="btn"
                href={CAREER_COUNSELING_APPLY_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                {SUBMIT_LABEL}
              </a>
              <p className="btn-note">{COST_GUIDE}</p>
            </div>
          )}
        </div>
      </section>

      <section id="faq">
        <div className="wrap">
          <h2>자주 묻는 질문</h2>
          <div className="faq">
            {FAQS.map((item, index) => (
              <details key={item.q} open={index === 0}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <footer className="site">
        <div className="wrap">
          <div>
            <strong>SEHYUN T ADMISSIONS LAB</strong><br />
            입시는세연쌤 · <span className="sl">DESIGN YOUR SUCCESS.</span>
          </div>
          <div>
            문의 <a href={BIZ_INFO.phoneHref}>{BIZ_INFO.phone}</a> · <a href={`mailto:${BIZ_INFO.email}`}>{BIZ_INFO.email}</a>
            <br />
            <a href="https://sehyunt.re.kr">sehyunt.re.kr</a> · Instagram {BIZ_INFO.instagram}
          </div>
          <div className="biz">
            <b>사업자 정보</b>
            <ul>
              <li>상호 {BIZ_INFO.name}</li>
              <li>대표 {BIZ_INFO.ceo}</li>
              <li>사업장 주소 {BIZ_INFO.address}</li>
              <li>전화 {BIZ_INFO.phone}</li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
};
