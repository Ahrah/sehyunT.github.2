import { type FormEvent, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SITE, loadPretendard } from '../config/site';
import {
  EMPTY_FORM,
  EMPTY_WISH,
  MI_CONFIG,
  MI_STATUS,
  type MiForm,
  type MiWish,
  type PublicSlot,
  CANCEL_INQUIRY,
  checkLinkSearch,
  extraRequestFrom,
  formatDateLabel,
  formatShortKst,
  isOpen,
  msUntilOpen,
  normalizePhone,
  validateExtraRequest,
  statusLabel,
} from '../lib/mockInterview';
import {
  type SubmitResponse,
  fetchCheck,
  fetchStatus,
  isLiveSiteWithoutBackend,
  isTestMode,
  previewNowOverride,
  resetMock,
  submitExtraRequest,
} from '../lib/mockInterviewApi';
import { type MemberProfile, type PrefillMap, applyMemberPrefill, loadMemberProfile } from '../lib/memberPrefill';
import { MockInterviewAdmin } from '../components/MockInterviewAdmin';
import './mock-interview.css';

/** 회원 프로필 → 신청서 칸: 학생 이름(childName) → 학생이름(입금자명), 휴대폰 → 휴대폰 */
const MI_PREFILL: PrefillMap<MiForm> = { name: 'studentName', phone: 'phone' };

/** 01012345678 → 010-1234-5678. 모양이 다르면 적은 그대로 보여 줍니다. */
function displayPhone(phone: string): string {
  const d = normalizePhone(phone);
  return /^01\d{8,9}$/.test(d) ? d.replace(/^(\d{3})(\d{3,4})(\d{4})$/, '$1-$2-$3') : phone;
}


const ROOM_PHOTO_ROWS = [
  { title: '대기실', photos: [{ file: 'room-2.webp', width: 520, height: 390 }, { file: 'room-3.webp', width: 520, height: 243 }] },
  { title: '공통문항실', photos: [{ file: 'room-1.webp', width: 880, height: 660 }, { file: 'room-7.webp', width: 290, height: 620 }] },
  { title: '면접실', photos: [{ file: 'room-4.webp', width: 520, height: 275 }, { file: 'room-6.webp', width: 520, height: 290 }, { file: 'room-8.webp', width: 640, height: 358 }] },
];

function renderRoomPhotoGroup({ title, photos }: (typeof ROOM_PHOTO_ROWS)[number]) {
  return (
    <div key={title} className="mi-room-row">
      <p className="mi-room-label">{title}</p>
      <div className="mi-room-thumbs">
        {photos.map(({ file, width, height }, index) => (
          <img
            key={file}
            src={`/mock-interview-rooms/${file}`}
            alt={`${title} 사진 ${index + 1}`}
            width={width}
            height={height}
            decoding="async"
          />
        ))}
      </div>
    </div>
  );
}

function InterviewRoomPhotos() {
  return (
    <div className="mi-room-photos" role="group" aria-label="모의면접 공간 사진">
      <div className="mi-room-top">
        {ROOM_PHOTO_ROWS.slice(0, 2).map(renderRoomPhotoGroup)}
      </div>
      {ROOM_PHOTO_ROWS.slice(2).map(renderRoomPhotoGroup)}
    </div>
  );
}

const EVALUATION_EXAMPLES = ['평가 결과 요약', '면접관 코멘트', '스피치 코칭', '면접관별 평가 기록 1', '면접관별 평가 기록 2', '면접관별 평가 기록 3'];

function renderEvaluationExample(label: string, index: number, offset = 0) {
  const page = index + offset + 1;
  const src = `/mock-interview-evaluation/example-${page}.webp`;
  return (
    <figure className="mi-example-figure" key={page}>
      <a href={src} target="_blank" rel="noopener noreferrer" aria-label={`${label} 크게 보기 (새 창)`}>
        <img src={src} alt={label} width={850} height={page <= 3 ? 1203 : 1202} loading="lazy" decoding="async" />
      </a>
      <figcaption>{label}</figcaption>
    </figure>
  );
}

function EvaluationExamples() {
  const exampleRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const revealFromLink = () => {
      if (window.location.hash !== '#evaluation-example' || !exampleRef.current) return;
      const element = exampleRef.current;
      element.open = true;
      element.scrollIntoView({ block: 'start' });
    };
    const frame = window.requestAnimationFrame(revealFromLink);
    window.addEventListener('hashchange', revealFromLink);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('hashchange', revealFromLink);
    };
  }, []);

  return (
    <details ref={exampleRef} className="mi-example" id="evaluation-example">
      <summary>모의면접 평가지 예시 보기</summary>
      <div className="mi-example-content">
        <div className="mi-example-grid">
          {EVALUATION_EXAMPLES.slice(0, 3).map((label, index) => renderEvaluationExample(label, index))}
        </div>
        <details className="mi-example-records">
          <summary>면접관별 평가 기록 보기</summary>
          <div className="mi-example-grid">
            {EVALUATION_EXAMPLES.slice(3).map((label, index) => renderEvaluationExample(label, index, 3))}
          </div>
        </details>
      </div>
    </details>
  );
}

const FEE_LABEL = `${MI_CONFIG.fee.toLocaleString('ko-KR')}원`;
const EXTRA_TITLE = '목록에 없는 날짜 신청';
const won = (n: number) => `${n.toLocaleString('ko-KR')}원`;

/**
 * 화면 시각. 서버(Apps Script)가 알려 준 시각과 이 기기 시계의 차이를 더해 씁니다(기기 시계가 틀려도 같은 시각에 열림).
 * 15초마다 다시 읽고, 오픈 15초 전부터는 오픈 시각에 맞춰 한 번 더 깨어나 새로고침 없이 바로 열립니다.
 */
function useNow(): [number, boolean, (serverNow: number) => void] {
  const override = useMemo(() => (typeof window === 'undefined' ? null : previewNowOverride(window.location.search)), []);
  const skew = useRef(0);
  const [now, setNow] = useState(() => override ?? Date.now());
  useEffect(() => {
    if (override != null) return;
    let id = 0;
    const tick = () => {
      const t = Date.now() + skew.current;
      setNow(t);
      const until = msUntilOpen(t);
      id = window.setTimeout(tick, until > 0 && until < 15000 ? until + 50 : 15000);
    };
    tick();
    return () => window.clearTimeout(id);
  }, [override]);
  const setServerNow = useCallback(
    (serverNow: number) => {
      if (override != null || !Number.isFinite(serverNow)) return;
      skew.current = serverNow - Date.now();
    },
    [override],
  );
  return [now, override != null, setServerNow];
}

/** 기존 예약 확인 화면에 넘기는 서버 결과 */
type Done = { res: SubmitResponse };

/** 이 브라우저에 남겨 두는 마지막 신청(신청완료 화면을 닫아도 다시 열면 보입니다) */
const SAVED_KEY = 'mi-last-application-v1';
type Saved = { id: string; token: string; res: SubmitResponse; savedAt: number };

function loadSaved(): Saved | null {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    const s = raw ? (JSON.parse(raw) as Saved) : null;
    return s && s.id && s.token && s.res ? s : null;
  } catch {
    return null;
  }
}
function saveDone(res: SubmitResponse) {
  if (!res.id || !res.token) return;
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify({ id: res.id, token: res.token, res, savedAt: Date.now() } satisfies Saved));
  } catch {
    /* 저장 공간이 없으면 확인 링크로만 다시 봅니다. */
  }
}
function clearSaved() {
  try {
    localStorage.removeItem(SAVED_KEY);
  } catch {
    /* noop */
  }
}
function checkUrlOf(res: SubmitResponse | null): string {
  if (!res?.id || !res.token || typeof window === 'undefined') return '';
  return `${window.location.origin}${window.location.pathname}${checkLinkSearch(res.id, res.token)}`;
}

/** 취소 안내 한 줄(카카오채널로 문의) */
const CANCEL_LINE = `${CANCEL_INQUIRY} 연락이 도착한 시각을 기준으로 합니다.`;

/** /mock-interview/?admin 이면 관리자 화면, 아니면 신청 화면 */
export function MockInterviewPage() {
  const admin = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('admin');
  return admin ? <MockInterviewAdmin /> : <MockInterviewApply />;
}

function MockInterviewApply() {
  const [now, overridden, setServerNow] = useNow();
  const notReady = isLiveSiteWithoutBackend();
  const [extraReady, setExtraReady] = useState(false);
  const open = extraReady && isOpen(now) && !notReady;
  const todayKst = new Date(now + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const [slots, setSlots] = useState<PublicSlot[]>([]);
  const [loadError, setLoadError] = useState('');
  const [wish, setWish] = useState<MiWish>(EMPTY_WISH);
  const [extraSent, setExtraSent] = useState<{ id: string; date: string; time: string } | null>(null);
  const sendLock = useRef(false);
  const [form, setForm] = useState<MiForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<Done | null>(null);
  const [checkError, setCheckError] = useState('');

  useEffect(() => {
    loadPretendard();
  }, []);

  // 확인 링크(?check=&k=)로 열었거나, 이 브라우저에 남은 신청이 있으면 신청완료 화면을 다시 보여 주고 지금 상태로 새로 읽습니다.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const id = q.get('check');
    const k = q.get('k');
    const saved = loadSaved();
    const target = id && k ? { id, token: k } : saved;
    if (!target) return;
    if (!(id && k) && saved) setDone({ res: saved.res });
    let alive = true;
    fetchCheck(target.id, target.token, now)
      .then((r) => {
        if (!alive) return;
        if (r.ok) {
          setDone({ res: r });
          if (saved && saved.id === r.id) saveDone(r);
          setCheckError('');
        } else if (id && k) setCheckError(r.error || '신청을 찾지 못했습니다.');
      })
      .catch(() => {
        if (alive && id && k) setCheckError('신청 상태를 불러오지 못했습니다. 잠시 뒤 새로고침해 주세요.');
      });
    return () => {
      alive = false;
    };
    // 처음 한 번만 읽습니다.
  }, []);

  // 신청완료 화면에서 브라우저 '뒤로'를 누르면 신청 화면으로 돌아갑니다(남겨 둔 신청은 그대로 둡니다).
  useEffect(() => {
    const onPop = () => {
      if (window.location.hash !== '#done') setDone(null);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const refresh = useCallback(async () => {
    if (notReady) return;
    try {
      const res = await fetchStatus(nowRef.current);
      if (res.ok) {
        setExtraReady(res.directExtraRequest === true && res.open);
        setSlots(res.slots);
        setServerNow(res.now);
        setLoadError('');
      } else {
        setExtraReady(false);
        setLoadError('신청 상태를 불러오지 못했습니다.');
      }
    } catch {
      setExtraReady(false);
      setLoadError('신청 상태를 불러오지 못했습니다. 잠시 뒤 새로고침해 주세요.');
    }
    // now 를 의존성에 넣으면 15초 시계마다 모든 탭이 동시에 서버를 읽습니다(오픈 순간 몰림). 시각은 ref 로 읽습니다.
  }, [notReady, setServerNow]);

  const nowRef = useRef(now);
  nowRef.current = now;
  const wasOpen = useRef(open);
  useEffect(() => {
    void refresh();
    // 60초(+0~10초 흩뿌림)마다 빈자리를 다시 읽습니다.
    let id = 0;
    const loop = () => {
      id = window.setTimeout(() => {
        if (document.visibilityState === 'visible') void refresh();
        loop();
      }, 60000 + Math.random() * 10000);
    };
    loop();
    return () => window.clearTimeout(id);
  }, [refresh]);
  // 오픈되는 순간에는 0~5초 사이에 흩어서 한 번 다시 읽습니다.
  useEffect(() => {
    if (open && !wasOpen.current) {
      const id = window.setTimeout(() => void refresh(), Math.random() * 5000);
      wasOpen.current = open;
      return () => window.clearTimeout(id);
    }
    wasOpen.current = open;
  }, [open, refresh]);

  // 로그인한 회원이면 이름·휴대폰을 미리 채웁니다. 이미 적은 칸은 그대로 두고, 채운 칸도 고칠 수 있습니다.
  const touched = useRef(new Set<keyof MiForm>());
  const member = useRef<MemberProfile | null>(null);
  useEffect(() => {
    let alive = true;
    void loadMemberProfile({ allowPreviewMember: isTestMode() }).then((profile) => {
      if (!alive || !profile) return;
      member.current = profile;
      setForm((f) => applyMemberPrefill(f, profile, MI_PREFILL, touched.current));
    });
    return () => {
      alive = false;
    };
  }, []);

  /** 신청을 보낸 뒤 빈 신청서로 돌립니다. 회원이면 이름·휴대폰은 다시 채워 둡니다. */
  const resetForm = () => {
    touched.current = new Set();
    setForm(applyMemberPrefill(EMPTY_FORM, member.current, MI_PREFILL));
  };

  const set = <K extends keyof MiForm>(key: K, value: MiForm[K]) => {
    touched.current.add(key);
    setForm((f) => ({ ...f, [key]: value }));
  };

  /** '새로 신청하기': 이 브라우저에 남긴 신청을 지우고 빈 신청서로 돌아갑니다(확인 링크는 그대로 열립니다). */
  const startNew = () => {
    clearSaved();
    setDone(null);
    setExtraSent(null);
    setCheckError('');
    try {
      window.history.replaceState(null, '', window.location.pathname + (isTestMode() ? keepNowParam(window.location.search) : ''));
    } catch {
      /* noop */
    }
    void refresh();
    window.scrollTo({ top: 0 });
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!open || sendLock.current) return;
    const request = extraRequestFrom(form, wish);
    const errs = validateExtraRequest(request);
    if (wish.dateText && wish.dateText < todayKst) errs.push('지난 날짜는 신청할 수 없습니다.');
    if ((MI_CONFIG.dates as readonly string[]).includes(wish.dateText) || slots.some((x) => x.date === wish.dateText)) {
      errs.push('이미 공개한 날짜입니다. 목록에 없는 다른 날짜를 적어 주세요.');
    }
    setErrors(errs);
    if (errs.length) return;
    sendLock.current = true;
    setSending(true);
    try {
      const res = await submitExtraRequest(request, now);
      if (!res.ok || !res.id || res.id === 'ignored') {
        setErrors([res.error || '신청을 저장하지 못했습니다.']);
        return;
      }
      setExtraSent({ id: res.id, date: wish.dateText, time: wish.timeText.trim() });
      setWish(EMPTY_WISH);
      resetForm();
      window.scrollTo({ top: 0 });
    } catch {
      setErrors(['신청 결과를 받지 못했습니다. 인터넷 연결을 확인해 주세요.']);
    } finally {
      sendLock.current = false;
      setSending(false);
    }
  };

  return (
    <div className="mi-page">
      {isTestMode() && (
        <div className="mi-test-banner" role="status">
          <span>
            미리보기(테스트 모드) · 신청 내용은 이 브라우저에만 저장됩니다
            {overridden ? ` · 화면 시각 ${formatShortKst(now)}` : ''}
          </span>
          <button
            type="button"
            onClick={() => {
              resetMock();
              startNew();
            }}
          >
            테스트 신청 지우기
          </button>
          {!isOpen(now) && <a href="?now=2026-11-09T21:01">오픈 뒤 화면 보기</a>}
        </div>
      )}

      <header className="mi-top">
        <div className="mi-wrap">
          <a href="/" className="mi-brand">입시는세연쌤</a>
        </div>
      </header>

      {checkError && !done ? (
        <main className="mi-wrap">
          <section className="mi-hero" role="alert">
            <h1>신청 확인</h1>
            <p className="mi-lead">{checkError}</p>
            <p className="mi-back">
              <button type="button" className="mi-extra-link" onClick={startNew}>신청 화면으로 가기</button>
            </p>
          </section>
        </main>
      ) : done ? (
        <DoneScreen done={done} onNew={startNew} />
      ) : (
      <main className="mi-wrap">
        <section className="mi-hero">
          <p className="mi-eyebrow">특목·자사고 면접 대비</p>
          <h1>3:1 모의면접 희망일 신청</h1>
          <p className="mi-lead">별도로 희망하는 날짜와 시간을 알려 주세요. 일정을 열 수 있으면 연락드립니다.</p>
          <p className="mi-note">희망일 신청은 예약 확정이 아닙니다. 지금 입금하지 않습니다.</p>
        </section>

        <InterviewRoomPhotos />
        <EvaluationExamples />

        <section className="mi-section" aria-labelledby="mi-form-title">
          <h2 id="mi-form-title">{EXTRA_TITLE}</h2>
          {extraSent ? (
            <div className="mi-result-inline" role="status">
              <p>희망일 신청을 받았습니다. 신청번호 <b>{extraSent.id}</b></p>
              <p>희망 일정: {extraSent.date} · {extraSent.time}</p>
              <button type="button" className="mi-extra-link" onClick={startNew}>다른 희망일 신청하기</button>
            </div>
          ) : !open ? (
            <p className="mi-note" role="status">{loadError || '희망일 신청 접수 준비 중입니다.'}</p>
          ) : (
            <form onSubmit={onSubmit} noValidate>
              <fieldset disabled={sending} className="mi-fieldset">
                <div className="mi-grid">
                  <label>학생 이름<input required value={form.studentName} maxLength={40} onChange={(e) => set('studentName', e.target.value)} autoComplete="name" /></label>
                  <label>연락처<input required type="tel" value={form.phone} placeholder="010-0000-0000" onChange={(e) => set('phone', e.target.value)} autoComplete="tel" /></label>
                  <label>희망 날짜<input required type="date" min={todayKst} value={wish.dateText} onChange={(e) => setWish((w) => ({ ...w, dateText: e.target.value }))} /></label>
                  <label>희망 시간<input required value={wish.timeText} maxLength={40} placeholder="예: 오후 4시, 저녁 아무 때나" onChange={(e) => setWish((w) => ({ ...w, timeText: e.target.value }))} /></label>
                  <label className="mi-hp" aria-hidden="true">
                    website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set('website', e.target.value)} />
                  </label>
                </div>
                <div className="mi-consents">
                  <Consent checked={form.consentPrivacy} onChange={(v) => set('consentPrivacy', v)} title="(필수) 개인정보 수집·이용 동의">
                    <li>수집 항목: 학생 이름, 연락처, 희망 날짜와 시간.</li>
                    <li>이용 목적: 희망 일정 확인 및 추가 일정 연락.</li>
                    <li>보관 기간: 신청서를 제출한 날부터 1개월. 기간이 지나면 삭제합니다.</li>
                    <li>동의하지 않으면 희망일을 신청할 수 없습니다.</li>
                  </Consent>
                </div>
                {errors.length > 0 && (
                  <ul className="mi-error" role="alert">
                    {errors.map((error) => <li key={error}>{error}</li>)}
                  </ul>
                )}
                <button type="submit" className="mi-submit" disabled={sending}>{sending ? '보내는 중…' : '희망일 신청하기'}</button>
              </fieldset>
            </form>
          )}
        </section>
      </main>
      )}

      <footer className="mi-footer">
        <div className="mi-wrap">
          <p>입시는세연쌤 / 대표: {SITE.founder}</p>
          <p>사업자등록번호 {SITE.businessNumber} · {SITE.address} · {SITE.phone}</p>
        </div>
      </footer>
    </div>
  );
}

/** 미리보기에서 ?now= 는 남깁니다. */
function keepNowParam(search: string): string {
  const v = new URLSearchParams(search).get('now');
  return v ? `?now=${encodeURIComponent(v)}` : '';
}

function RefundSection() {
  return (
    <section className="mi-section" aria-labelledby="mi-refund-title">
      <h2 id="mi-refund-title">취소와 환불은 어떻게 하나요?</h2>
      <RefundList />
    </section>
  );
}

function QnaSection({ refundAbove = false }: { refundAbove?: boolean }) {
  return (
    <section className="mi-section" aria-labelledby="mi-qna-title">
      <h2 id="mi-qna-title">자주 묻는 질문</h2>
      <div className="mi-qna">
        <Qna q="모의면접은 보통 몇 번 신청하나요?">
          평균적으로 모의면접을 5회 정도 신청하고, 외대부고는 8회 정도 신청합니다.
        </Qna>
        <Qna q="여러 타임을 한 번에 신청할 수 있나요?">
          네. 원하는 타임을 모두 눌러 고른 뒤 신청서를 한 번 보내면 됩니다. 입금은 자리를 잡은 타임 수만큼(타임마다{' '}
          {FEE_LABEL}) 한 번에 보내 주세요. 대기로 접수된 타임은 입금 안내 문자를 받은 뒤 따로 입금합니다.
        </Qna>
        <Qna q="수강료는 얼마인가요?">
          1회 {FEE_LABEL}입니다. 1시간이고, 대기 시간과 공통문항 푸는 시간이 들어 있습니다.
        </Qna>
        <Qna q="입금은 언제까지 하나요?">
          신청 후 1시간 이내에 신청 회차당 {FEE_LABEL}을 입금해 주세요. 1시간은 은행에 찍힌 입금 시각으로 판단합니다. 1시간
          안에 입금하지 않으면 신청이 취소되고 대기 1번 학생에게 자리가 넘어갑니다. 입금 후 예약확정 문자를 받으면 예약이
          확정됩니다. 대기로 신청해 입금 안내 문자를 받으셨다면 문자를 받은 때부터 {PROMOTED_HOURS}시간 이내에 입금해 주세요.
          계좌는 신청완료 화면에서 안내합니다.
        </Qna>
        <Qna q="취소하면 환불되나요?">
          면접 10일 전까지 취소하면 낸 금액을 모두 돌려 드립니다. 면접 9일 전부터 7일 전까지는 ⅔, 6일 전부터 5일 전까지는
          ⅓을 돌려 드리고, 4일 전부터와 노쇼는 환불되지 않습니다. {CANCEL_LINE}{' '}
          {refundAbove ? '자세한 내용은 위 환불 안내를 봐 주세요.' : '자세한 환불 기준은 신청 뒤 신청완료 화면에서 안내합니다.'}
        </Qna>

      </div>
    </section>
  );
}

/** 대기로 올라간 뒤 입금 기한(시간) */
const PROMOTED_HOURS = Math.round(MI_CONFIG.promotedPayWindowMs / 3600000);

/** 신청완료 화면: '(대기)' 타임으로 신청한 학생에게 보여 주는 대기 흐름 안내 */
export function waitlistGuideItems(items: readonly { date: string; time: string }[]): string[] {
  const atOpen = items.some((x) => MI_CONFIG.waitlistAtOpen.includes(`${x.date} ${x.time}`));
  const full = items.some((x) => !MI_CONFIG.waitlistAtOpen.includes(`${x.date} ${x.time}`));
  const n = MI_CONFIG.waitlistReleaseCount;
  return [
    '대기 중에는 입금하지 않습니다.',
    ...(atOpen ? [`처음부터 대기로 받는 타임은 대기 신청이 ${n}명이 되면 대기 순서대로 입금 안내 문자를 보내 드립니다.`] : []),
    ...(full ? ['자리가 다 찬 타임은 앞서 신청한 학생이 취소하면 대기 1번부터 순서대로 입금 안내 문자를 보내 드립니다.'] : []),
    `문자를 받은 때부터 ${PROMOTED_HOURS}시간 이내에 입금해 주세요. 입금이 확인되면 예약확정 문자를 보내 드리고 예약이 확정됩니다.`,
    `${PROMOTED_HOURS}시간 안에 입금하지 않으면 신청이 취소되고 다음 대기 학생에게 차례가 넘어갑니다.`,
  ];
}

function WaitlistGuide({ items }: { items: readonly { date: string; time: string }[] }) {
  return (
    <section className="mi-section" aria-labelledby="mi-done-wait">
      <h2 id="mi-done-wait">대기 안내</h2>
      <ul className="mi-list">
        {waitlistGuideItems(items).map((t) => <li key={t}>{t}</li>)}
      </ul>
    </section>
  );
}

/** 신청완료 화면의 입금 안내(11/3 세연님 문구 그대로). 계좌·금액은 설정값에서 넣습니다. */
function PayGuide() {
  return (
    <ul className="mi-list mi-pay-guide">
      <li>계좌이체: {MI_CONFIG.bankAccount}</li>
      <li>신청 후 1시간 이내에 신청 회차당 {FEE_LABEL}을 입금해 주세요. 입금자명은 신청서에 적은 입금자명과 같게 해 주세요.</li>
      <li>1시간은 은행에 찍힌 입금 시각으로 판단합니다.</li>
      <li>
        입금 시 예약이 확정됩니다. 10분 이내로 확정 문자가 오지 않았다면{' '}
        <a href={SITE.kakaoChannelUrl} target="_blank" rel="noreferrer">채널</a>에 문의를 남겨주세요.
      </li>
      <li className="mi-strong">1시간 안에 입금하지 않으면 신청이 취소되고 대기 1번 학생에게 자리가 넘어갑니다.</li>
    </ul>
  );
}

function CheckLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      ref.current?.select();
      setCopied(false);
    }
  };
  return (
    <section className="mi-section mi-checklink" aria-labelledby="mi-done-link">
      <h2 id="mi-done-link">내 신청 확인 링크</h2>
      <p className="mi-note">
        이 링크를 저장해 두면 이 화면을 닫아도 입금 안내와 지금 신청 상태를 다시 볼 수 있습니다. 이 브라우저에서는 이
        페이지를 다시 열어도 보입니다. 링크는 다른 사람에게 보내지 마세요.
      </p>
      <div className="mi-copy-row">
        <input ref={ref} readOnly value={url} aria-label="내 신청 확인 링크" onFocus={(e) => e.currentTarget.select()} />
        <button type="button" className="mi-copy" onClick={() => void copy()}>{copied ? '복사했습니다' : '링크 복사'}</button>
      </div>
    </section>
  );
}

function DoneScreen({ done, onNew }: { done: Done; onNew: () => void }) {
  const { res } = done;
  const items = res?.items ?? [];
  const pending = items.filter((x) => x.status === MI_STATUS.pending);
  const waiting = items.filter((x) => x.status === MI_STATUS.waitlist);
  const confirmed = items.filter((x) => x.status === MI_STATUS.confirmed);
  const amount = res?.amount ?? pending.length * MI_CONFIG.fee;
  const bookingDone = items.length > 0;
  const checkUrl = checkUrlOf(res);
  const name = res?.studentName || '';
  const lead = pending.length
    ? '아래 입금 기한까지 입금해 주세요. 입금 후 예약확정 문자를 받으면 예약이 확정됩니다.'
    : waiting.length && !confirmed.length
      ? '고른 타임은 모두 대기로 접수되었습니다. 아직 입금하지 마세요. 아래 대기 안내를 확인해 주세요.'
      : confirmed.length
        ? '예약이 확정된 타임이 있습니다. 아래에서 신청 상태를 확인해 주세요.'
        : '아래에서 신청 상태를 확인해 주세요.';
  return (
    <main className="mi-wrap">
      <section className="mi-hero mi-done-hero" role="status">
        <p className="mi-eyebrow">신청완료</p>
        <h1>{bookingDone ? '모의면접 신청이 접수되었습니다' : '모의면접 신청 확인'}</h1>
        {res?.duplicate && (
          <p className="mi-strong">같은 이름·휴대폰 번호로 이미 신청한 타임이 있어 새로 접수하지 않았습니다. 기존 신청 내용을 보여 드립니다.</p>
        )}
        <p className="mi-lead">{lead}</p>
      </section>

      {bookingDone && (
        <section className="mi-section" aria-labelledby="mi-done-items">
          <h2 id="mi-done-items">신청 내용</h2>
          <p>신청번호 <b>{res?.id}</b></p>
          <ul className="mi-done-list">
            {items.map((x) => (
              <li key={x.id} className={x.status === MI_STATUS.waitlist ? 'is-wait' : ''}>
                <span>{formatDateLabel(x.date)} {x.time}</span>
                <b>{statusLabel(x.status)}</b>
              </li>
            ))}
          </ul>
          <p className="mi-note">학생 {name}{res?.school ? ` · ${res.school}` : ''}{res?.track ? ` · ${res.track}` : ''}</p>
        </section>
      )}

      {pending.length > 0 && (
        <section className="mi-section mi-pay" aria-labelledby="mi-done-pay">
          <h2 id="mi-done-pay">입금 안내</h2>
          <dl className="mi-pay-grid">
            <dt>입금할 금액</dt>
            <dd><b>{won(amount)}</b>{pending.length > 1 ? ` (${FEE_LABEL} × ${pending.length}타임, 한 번에 입금)` : ''}</dd>
            <dt>계좌</dt>
            <dd><b>{res?.bankAccount || MI_CONFIG.bankAccount}</b></dd>
            <dt>입금자명</dt>
            <dd>{name}</dd>
            <dt>입금 기한</dt>
            <dd><b>{res?.payDeadline != null ? `${formatShortKst(res.payDeadline)} (한국 시간)` : '신청 후 1시간'}</b></dd>
          </dl>
          <PayGuide />
        </section>
      )}

      {checkUrl && <CheckLink url={checkUrl} />}

      {bookingDone && (pending.length > 0 || waiting.length > 0) && (
        <section className="mi-section" aria-labelledby="mi-done-next">
          <h2 id="mi-done-next">다음 단계</h2>
          <ol className="mi-list">
            {pending.length > 0 && <li>위 계좌로 {won(amount)}을 입금 기한까지 보냅니다.</li>}
            {pending.length > 0 && <li>입금 후 예약확정 문자를 받으면 예약이 확정됩니다.</li>}
            {waiting.length > 0 && (
              <li>대기 타임은 차례가 되면 문자로 알려 드립니다. 문자를 받은 때부터 {PROMOTED_HOURS}시간 이내에 입금해 주세요.</li>
            )}
          </ol>
        </section>
      )}

      {waiting.length > 0 && <WaitlistGuide items={waiting} />}

      {bookingDone && (
        <p className="mi-note mi-cancel-inquiry">
          {CANCEL_INQUIRY}{' '}
          <a href={SITE.kakaoChannelUrl} target="_blank" rel="noreferrer">카카오채널 열기</a>
        </p>
      )}

      <RefundSection />
      <QnaSection refundAbove />

      <p className="mi-back">
        <button type="button" className="mi-extra-link" onClick={onNew}>새로 신청하기</button>
      </p>
    </main>
  );
}

function Qna({ q, children }: { q: string; children: ReactNode }) {
  return (
    <details className="mi-qna-item">
      <summary>{q}</summary>
      <p>{children}</p>
    </details>
  );
}

/**
 * 환불 안내: 세연님 환불 규정 문서(11/3 수정본) 문구입니다. 11/3 추가 결정: 9~8일 전은 7일 전 기준, 6일 전은 5일 전 기준으로 구간을 이어 붙였고, 서류 미제출 항목을 더했습니다.
 * 규정을 고치면 여기와 Q&A 를 함께 고칩니다.
 * 문서의 마지막 항목 번호(10)는 순서대로 8로 적었습니다.
 */
export const REFUND_SECTIONS: { title: string; items: string[] }[] = [
  {
    title: '기본 원칙',
    items: [
      `수강료는 1회 ${FEE_LABEL}입니다.`,
      `입금 계좌: ${MI_CONFIG.bankAccount}. 신청 후 1시간 안에 입금합니다.`,
      '1시간은 은행에 찍힌 입금 시각으로 봅니다.',
      '세연쌤이 입금을 확인한 뒤 예약을 확정합니다. 확정은 문자로 알려 드립니다.',
      '환불은 입금하신 계좌로 돌려 드립니다.',
      '환불 사유가 생긴 날부터 5일 안에 돌려 드립니다.',
    ],
  },
  {
    title: '면접 전에 취소할 때',
    items: [
      '면접 질문 준비가 10일 전부터 이루어집니다. 면접 10일 전까지 취소하면 낸 금액을 모두 돌려 드립니다.',
      CANCEL_LINE,
    ],
  },
  {
    title: '면접 10일 전 이후',
    items: [
      '면접 10일 전까지: 전액 환불',
      '면접 9일 전 ~ 7일 전: ⅔ 환불',
      '면접 6일 전 ~ 5일 전: ⅓ 환불',
      '면접 4일 전부터, 노쇼: 환불 불가',
    ],
  },
  {
    title: '입금 기한을 넘겼을 때',
    items: [
      '신청 후 1시간 안에 입금하지 않으면 신청이 취소됩니다.',
      `대기에서 차례가 되어 입금 안내 문자를 받으셨다면 문자를 받은 때부터 ${Math.round(MI_CONFIG.promotedPayWindowMs / 3600000)}시간 안에 입금합니다.`,
      '기한이 지난 뒤 입금하셔서 신청이 취소되셨다면 전액 환불해드립니다.',
    ],
  },
  { title: '대기 신청', items: ['대기 중에는 입금하지 않습니다.', '대기 중 입금 시 전액 환불해드립니다.'] },
  {
    title: '추가 날짜 및 시간 오픈 신청',
    items: [
      "'열어주세요'는 대기가 없으며, 입금도 하지 않습니다.",
      '새로운 타임이 열리면 남겨 주신 연락처로 알려 드립니다.',
      '남겨 주신 이름·연락처는 12월 20일까지 보관합니다.',
    ],
  },
  {
    title: '일정 변경(1회)',
    items: ['12월 일정 중 남은 자리가 있다면 일정을 한 번 바꿀 수 있습니다.', '바꾼 일정은 다시 바꿀 수 없습니다.', '바꾼 일정을 취소할 때도 2,3번 기준을 적용합니다.'],
  },
  {
    title: '세연쌤 사정으로 진행하지 못할 때',
    items: ['세연쌤 사정으로 면접을 열지 못하면 낸 금액을 모두 돌려 드립니다.', '원하시면 다른 날짜로 옮겨 드립니다.'],
  },
  {
    title: '서류를 내지 않았을 때',
    items: ['서류를 내지 않아도 면접은 그대로 진행합니다. 이때는 당일 즉석 질문으로 진행합니다.'],
  },
];

function RefundList() {
  return (
    <ol className="mi-list mi-refund">
      {REFUND_SECTIONS.map((s) => (
        <li key={s.title}>
          <b>{s.title}</b>
          <ul>
            {s.items.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </li>
      ))}
    </ol>
  );
}

function Consent({
  checked,
  onChange,
  title,
  children,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="mi-consent">
      <label className="mi-check">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span>{title}</span>
      </label>
      <ul className="mi-list mi-small">{children}</ul>
    </div>
  );
}

