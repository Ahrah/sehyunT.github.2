import { useState, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Mail, Lock, User, Phone, Sparkles, ChevronRight } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, sendPasswordResetEmail } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

const authSchema = z.object({
  email: z.string().trim().email("올바른 이메일 형식이 아닙니다."),
  password: z.string().min(1, "비밀번호를 입력해주세요."),
  isSignUp: z.boolean(),
  childName: z.string().optional(),
  interestService: z.string().optional(),
  phone: z.string().optional(),
  emailWeeklyOptIn: z.boolean().optional(),
}).superRefine((data, ctx) => {
  // 비밀번호 규칙과 추가 정보는 회원가입에서만 검사합니다. 로그인은 Firebase가 확인합니다.
  if (!data.isSignUp) return;
  if (data.password.length < 8) {
    ctx.addIssue({ code: "custom", path: ["password"], message: "비밀번호는 8자 이상이어야 합니다." });
  } else if (!/[0-9]/.test(data.password)) {
    ctx.addIssue({ code: "custom", path: ["password"], message: "숫자를 포함해야 합니다." });
  } else if (!/[^a-zA-Z0-9]/.test(data.password)) {
    ctx.addIssue({ code: "custom", path: ["password"], message: "특수문자를 포함해야 합니다." });
  }
  if (!data.childName || !data.interestService || !data.phone) {
    ctx.addIssue({ code: "custom", path: ["childName"], message: "필수 정보를 모두 입력해주세요." });
  }
});

type AuthFormValues = z.infer<typeof authSchema>;

interface AuthModalProps {
  initialMode?: 'login' | 'signup';
  onClose: () => void;
}

export const AuthModal = ({ onClose, initialMode = 'login' }: AuthModalProps) => {
  const [isSignUp, setIsSignUp] = useState(initialMode === 'signup');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState<string | null>(null);
  const [forgotError, setForgotError] = useState<string | null>(null);
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleForgotSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) {
      setForgotError("이메일을 입력해주세요.");
      return;
    }
    setForgotLoading(true);
    setForgotError(null);
    setForgotSuccess(null);
    try {
      await sendPasswordResetEmail(auth, forgotEmail.trim());
      setForgotSuccess("비밀번호 재설정 이메일이 발송되었습니다. 이메일을 확인해 주세요.");
    } catch (err: any) {
      console.error(err);
      let errMsg = "이메일 발송 중 오류가 발생했습니다. 이메일 주소를 다시 확인해 주세요.";
      if (err.code === 'auth/user-not-found') {
        errMsg = "가입되지 않은 이메일 주소입니다.";
      } else if (err.code === 'auth/invalid-email') {
        errMsg = "올바르지 않은 이메일 형식입니다.";
      }
      setForgotError(errMsg);
    } finally {
      setForgotLoading(false);
    }
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue
  } = useForm<AuthFormValues>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      isSignUp: false,
    }
  });

  const onSubmit = async (data: AuthFormValues) => {
    setLoading(true);
    setError(null);
    try {
      if (isSignUp) {
        const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
        await updateProfile(userCredential.user, { displayName: data.childName });
        
        // Store extra info in Firestore
        await setDoc(doc(db, 'users', userCredential.user.uid), {
          email: data.email,
          childName: data.childName,
          phone: data.phone,
          interestService: data.interestService,
          emailWeeklyOptIn: data.emailWeeklyOptIn || false,
          emailWeeklyOptInAt: data.emailWeeklyOptIn ? serverTimestamp() : null,
          createdAt: serverTimestamp()
        });
      } else {
        await signInWithEmailAndPassword(auth, data.email, data.password);
      }
      onClose();
      reset();
    } catch (err: any) {
      console.error(err);
      let message = '오류가 발생했습니다. 다시 시도해주세요.';
      const errorCode = err.code || '';
      
      if (errorCode === 'auth/invalid-credential' || errorCode === 'auth/wrong-password' || errorCode === 'auth/user-not-found') {
        message = '이메일 또는 비밀번호가 올바르지 않습니다. 가입되지 않은 이메일이거나 비밀번호가 틀렸을 수 있습니다.';
      } else if (errorCode === 'auth/email-already-in-use') {
        message = '이미 가입된 이메일입니다. 로그인으로 전환해주세요.';
      } else if (errorCode === 'auth/too-many-requests') {
        message = '로그인 시도가 너무 많습니다. 잠시 후 다시 시도해주세요.';
      } else if (errorCode === 'auth/network-request-failed') {
        message = '네트워크 연결 상태를 확인해주세요.';
      } else {
        message = `인증 오류: ${err.message || errorCode}`;
      }
      
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleMode = () => {
    const newMode = !isSignUp;
    setIsSignUp(newMode);
    setValue('isSignUp', newMode);
    setError(null);
    reset({
      email: '',
      password: '',
      isSignUp: newMode,
      childName: '',
      interestService: '',
      phone: '',
      emailWeeklyOptIn: false
    });
  };

  const services = [
    "진로 컨설팅",
    "고등학교 입학 전략",
    "1:1 자기주도학습",
    "그룹 자기주도학습",
    "특목·자사고 입시",
    "생기부·대입 컨설팅"
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 bg-brand-text/90 backdrop-blur-md"
    >
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 20, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-brand-bg w-full max-w-lg max-h-[90vh] overflow-y-auto relative shadow-2xl"
      >
            <div className="sticky top-0 right-0 z-10 flex justify-end p-4 bg-gradient-to-b from-brand-bg to-transparent pointer-events-none">
              <button 
                onClick={onClose}
                className="p-2 bg-brand-bg border border-brand-light-gray hover:bg-brand-secondary transition-colors pointer-events-auto"
                aria-label="닫기"
              >
                <X size={20} />
              </button>
            </div>

            <div className="px-8 pb-12 pt-4 md:px-12">
              <div className="mb-8">
                <div className="flex h-10 w-10 items-center justify-center bg-brand-text text-brand-bg font-black text-sm mb-6">ST</div>
                <h2 className="text-3xl md:text-4xl font-black tracking-tighter uppercase mb-2">
                  {isForgotPassword ? 'Reset PW' : (isSignUp ? 'Member Join' : 'Log In')}
                </h2>
                <p className="text-brand-gray text-[10px] uppercase tracking-widest font-black">
                  {isForgotPassword ? '비밀번호를 분실하셨나요?' : (isSignUp ? '맞춤형 입시 전략의 시작' : '다시 오신 것을 환영합니다')}
                </p>
              </div>

              {isForgotPassword ? (
                <form onSubmit={handleForgotSubmit} className="space-y-6">
                  <p className="text-xs text-brand-gray leading-relaxed font-normal">
                    가입하신 이메일 주소를 입력하시면, 안전하게 비밀번호를 재설정할 수 있는 링크를 전송해 드립니다.
                  </p>
                  
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-gray" size={18} />
                    <input
                      id="reset-email"
                      name="reset-email"
                      type="email"
                      autoComplete="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="가입한 이메일 주소"
                      required
                      className="w-full bg-brand-secondary border border-brand-light-gray h-14 pl-12 pr-4 text-sm font-bold focus:border-brand-accent outline-none transition-colors"
                    />
                  </div>

                  {forgotError && <p className="text-[10px] text-red-500 font-black uppercase tracking-widest text-center">{forgotError}</p>}
                  {forgotSuccess && <p className="text-xs text-green-600 font-bold text-center leading-relaxed">{forgotSuccess}</p>}

                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="w-full bg-brand-text text-brand-bg h-16 font-black uppercase tracking-[0.3em] flex items-center justify-center gap-3 hover:bg-brand-accent transition-colors disabled:opacity-50"
                  >
                    {forgotLoading ? 'Sending link...' : 'Send Reset Link'}
                    <ChevronRight size={18} />
                  </button>

                  <div className="text-center pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsForgotPassword(false);
                        setForgotError(null);
                        setForgotSuccess(null);
                      }}
                      className="text-[10px] font-black uppercase tracking-widest text-brand-gray hover:text-brand-text transition-colors"
                    >
                      로그인 화면으로 돌아가기
                    </button>
                  </div>
                </form>
              ) : isSignUp ? (
                <>
                  <form
                    id="member-join-form"
                    name="member-join"
                    method="post"
                    autoComplete="on"
                    onSubmit={handleSubmit(onSubmit)}
                    className="space-y-5"
                  >
                    <div className="space-y-4">
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-gray" size={18} />
                        <input
                          {...register("email")}
                          id="signup-email"
                          type="email"
                          inputMode="email"
                          autoComplete="email"
                          autoCapitalize="none"
                          spellCheck={false}
                          placeholder="아이디 (이메일)"
                          className="w-full bg-brand-secondary border border-brand-light-gray h-14 pl-12 pr-4 text-sm font-bold focus:border-brand-accent outline-none transition-colors"
                        />
                        {errors.email && <p className="text-[10px] text-red-500 mt-1 font-black uppercase tracking-widest">{errors.email.message}</p>}
                      </div>

                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-gray" size={18} />
                        <input
                          {...register("password")}
                          id="signup-new-password"
                          type="password"
                          autoComplete="new-password"
                          placeholder="비밀번호 (8자 이상, 숫자+특수문자)"
                          className="w-full bg-brand-secondary border border-brand-light-gray h-14 pl-12 pr-4 text-sm font-bold focus:border-brand-accent outline-none transition-colors"
                        />
                        {errors.password && <p className="text-[10px] text-red-500 mt-1 font-black uppercase tracking-widest">{errors.password.message}</p>}
                      </div>

                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="space-y-4 overflow-hidden pt-2"
                      >
                        <div className="relative">
                          <User className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-gray" size={18} />
                          <input
                            {...register("childName")}
                            id="signup-full-name"
                            type="text"
                            autoComplete="name"
                            placeholder="자녀 이름"
                            className="w-full bg-brand-secondary border border-brand-light-gray h-14 pl-12 pr-4 text-sm font-bold focus:border-brand-accent outline-none transition-colors"
                          />
                        </div>

                        <div className="relative">
                          <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-gray" size={18} />
                          <input
                            {...register("phone")}
                            id="signup-tel"
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            placeholder="휴대폰 번호 (- 제외)"
                            className="w-full bg-brand-secondary border border-brand-light-gray h-14 pl-12 pr-4 text-sm font-bold focus:border-brand-accent outline-none transition-colors"
                          />
                        </div>

                        <div className="relative">
                          <Sparkles className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-gray" size={18} />
                          <select
                            {...register("interestService")}
                            id="signup-interest-service"
                            autoComplete="off"
                            className="w-full bg-brand-secondary border border-brand-light-gray h-14 pl-12 pr-4 text-sm font-bold focus:border-brand-accent outline-none transition-colors appearance-none"
                          >
                            <option value="">관심 서비스 선택</option>
                            {services.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </div>

                        <div className="pt-2">
                          <label className="flex items-start gap-3 cursor-pointer group">
                            <input
                              type="checkbox"
                              {...register("emailWeeklyOptIn")}
                              id="signup-email-weekly-opt-in"
                              className="w-4 h-4 mt-0.5 accent-brand-text cursor-pointer shrink-0"
                            />
                            <span className="text-xs text-brand-gray group-hover:text-brand-text transition-colors leading-relaxed">
                              이메일로 매주 새 글 알림을 받을게요 (선택)
                            </span>
                          </label>
                        </div>
                      </motion.div>
                    </div>

                    {error && <p className="text-[10px] text-red-500 font-black uppercase tracking-widest text-center">{error}</p>}

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-brand-text text-brand-bg h-16 font-black uppercase tracking-[0.3em] flex items-center justify-center gap-3 hover:bg-brand-accent transition-colors disabled:opacity-50"
                    >
                      {loading ? 'Processing...' : 'Join Now'}
                      <ChevronRight size={18} />
                    </button>
                  </form>

                  <div className="mt-8 text-center border-t border-brand-light-gray/40 pt-6">
                    <button
                      type="button"
                      onClick={handleToggleMode}
                      className="text-[10px] font-black uppercase tracking-widest text-brand-gray hover:text-brand-text transition-colors"
                    >
                      이미 회원이신가요? 로그인
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <form
                    id="login-form"
                    name="login"
                    method="post"
                    autoComplete="on"
                    onSubmit={handleSubmit(onSubmit)}
                    className="space-y-5"
                  >
                    <div className="space-y-4">
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-gray" size={18} />
                        <input
                          {...register("email")}
                          id="login-username"
                          type="email"
                          inputMode="email"
                          autoComplete="username"
                          autoCapitalize="none"
                          spellCheck={false}
                          placeholder="아이디 (이메일)"
                          className="w-full bg-brand-secondary border border-brand-light-gray h-14 pl-12 pr-4 text-sm font-bold focus:border-brand-accent outline-none transition-colors"
                        />
                        {errors.email && <p className="text-[10px] text-red-500 mt-1 font-black uppercase tracking-widest">{errors.email.message}</p>}
                      </div>

                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-gray" size={18} />
                        <input
                          {...register("password")}
                          id="login-current-password"
                          type="password"
                          autoComplete="current-password"
                          placeholder="비밀번호"
                          className="w-full bg-brand-secondary border border-brand-light-gray h-14 pl-12 pr-4 text-sm font-bold focus:border-brand-accent outline-none transition-colors"
                        />
                        {errors.password && <p className="text-[10px] text-red-500 mt-1 font-black uppercase tracking-widest">{errors.password.message}</p>}
                      </div>

                      <div className="text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setIsForgotPassword(true);
                            setError(null);
                          }}
                          className="text-[10px] font-black uppercase tracking-widest text-brand-gray hover:text-brand-text transition-colors"
                        >
                          비밀번호를 잊으셨나요?
                        </button>
                      </div>
                    </div>

                    {error && <p className="text-[10px] text-red-500 font-black uppercase tracking-widest text-center">{error}</p>}

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-brand-text text-brand-bg h-16 font-black uppercase tracking-[0.3em] flex items-center justify-center gap-3 hover:bg-brand-accent transition-colors disabled:opacity-50"
                    >
                      {loading ? 'Processing...' : 'Login Now'}
                      <ChevronRight size={18} />
                    </button>
                  </form>

                  <div className="mt-8 text-center border-t border-brand-light-gray/40 pt-6">
                    <button
                      type="button"
                      onClick={handleToggleMode}
                      className="text-[10px] font-black uppercase tracking-widest text-brand-gray hover:text-brand-text transition-colors"
                    >
                      아직 회원이 아니신가요? 회원가입
                    </button>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
  );
};
