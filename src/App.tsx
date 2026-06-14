import { useState, useCallback, useEffect } from "react";
import { flashcards, lectures, type Flashcard } from "./data/flashcards";

type CardStatus = "unreviewed" | "known" | "learning";

interface QuizState {
  cards: Flashcard[];
  currentIndex: number;
  isFlipped: boolean;
  statuses: Record<number, CardStatus>;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const lectureColors: Record<number, { bg: string; border: string; badge: string; text: string }> = {
  1: { bg: "from-violet-500 to-purple-600", border: "border-violet-200", badge: "bg-violet-100 text-violet-700", text: "text-violet-600" },
  2: { bg: "from-blue-500 to-cyan-600", border: "border-blue-200", badge: "bg-blue-100 text-blue-700", text: "text-blue-600" },
  3: { bg: "from-emerald-500 to-teal-600", border: "border-emerald-200", badge: "bg-emerald-100 text-emerald-700", text: "text-emerald-600" },
  8: { bg: "from-orange-500 to-amber-600", border: "border-orange-200", badge: "bg-orange-100 text-orange-700", text: "text-orange-600" },
};

function getLectureColor(num: number) {
  return lectureColors[num] || lectureColors[1];
}

// ─── Card Component ───────────────────────────────────────────────────────────
function FlashCard({
  card,
  isFlipped,
  onFlip,
  status,
  showActions,
  onKnown,
  onLearning,
  index,
  total,
}: {
  card: Flashcard;
  isFlipped: boolean;
  onFlip: () => void;
  status?: CardStatus;
  showActions?: boolean;
  onKnown?: () => void;
  onLearning?: () => void;
  index?: number;
  total?: number;
}) {
  const colors = getLectureColor(card.lectureNum);

  return (
    <div className="w-full flex flex-col items-center select-none">
      {/* Progress bar */}
      {index !== undefined && total !== undefined && (
        <div className="w-full max-w-2xl mb-4 flex items-center gap-3">
          <span className="text-sm font-semibold text-slate-500 min-w-[60px]">
            {index + 1} / {total}
          </span>
          <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${colors.bg} transition-all duration-500`}
              style={{ width: `${((index + 1) / total) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Card */}
      <div
        className="w-full max-w-2xl cursor-pointer"
        style={{ perspective: "1200px" }}
        onClick={onFlip}
      >
        <div
          className="relative transition-transform duration-500"
          style={{
            transformStyle: "preserve-3d",
            transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
            minHeight: "340px",
          }}
        >
          {/* Front */}
          <div
            className="absolute inset-0 rounded-2xl shadow-xl overflow-hidden"
            style={{ backfaceVisibility: "hidden" }}
          >
            <div className={`h-2 bg-gradient-to-r ${colors.bg}`} />
            <div className="bg-white p-8 h-full flex flex-col">
              <div className="flex items-start justify-between mb-4">
                <span className={`text-xs font-semibold px-3 py-1 rounded-full ${colors.badge}`}>
                  {card.lecture}
                </span>
                <span className="text-xs text-slate-400 font-medium">Вопрос #{card.id}</span>
              </div>
              <div className="flex-1 flex flex-col justify-center">
                <div className={`text-4xl mb-4 font-black ${colors.text}`}>?</div>
                <h2 className="text-xl font-bold text-slate-800 leading-snug">
                  {card.question}
                </h2>
              </div>
              <div className="mt-6 flex items-center gap-2 text-slate-400 text-sm">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5" />
                </svg>
                Нажмите, чтобы увидеть ответ
              </div>
            </div>
          </div>

          {/* Back */}
          <div
            className="absolute inset-0 rounded-2xl shadow-xl overflow-hidden"
            style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
          >
            <div className={`h-2 bg-gradient-to-r ${colors.bg}`} />
            <div className="bg-white p-8 h-full flex flex-col overflow-y-auto">
              <div className="flex items-start justify-between mb-4">
                <span className={`text-xs font-semibold px-3 py-1 rounded-full ${colors.badge}`}>
                  Ответ
                </span>
                {status && (
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                    status === "known"
                      ? "bg-green-100 text-green-700"
                      : status === "learning"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-slate-100 text-slate-500"
                  }`}>
                    {status === "known" ? "✓ Знаю" : status === "learning" ? "↺ Учу" : "Новая"}
                  </span>
                )}
              </div>
              <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-line flex-1">
                {card.answer}
              </p>
              {card.keyPoints && card.keyPoints.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Ключевые моменты
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {card.keyPoints.map((kp, i) => (
                      <span
                        key={i}
                        className={`text-xs px-2 py-1 rounded-lg font-medium ${colors.badge}`}
                      >
                        {kp}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      {showActions && isFlipped && (
        <div className="mt-6 flex gap-4">
          <button
            onClick={(e) => { e.stopPropagation(); onLearning?.(); }}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-yellow-50 border-2 border-yellow-200 text-yellow-700 font-bold text-sm hover:bg-yellow-100 transition-all active:scale-95"
          >
            <span className="text-lg">↺</span> Ещё учу
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onKnown?.(); }}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-green-50 border-2 border-green-200 text-green-700 font-bold text-sm hover:bg-green-100 transition-all active:scale-95"
          >
            <span className="text-lg">✓</span> Знаю!
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Results Screen ───────────────────────────────────────────────────────────
function ResultsScreen({
  statuses,
  total,
  onRestart,
  onRepeatLearning,
  onHome,
}: {
  statuses: Record<number, CardStatus>;
  total: number;
  onRestart: () => void;
  onRepeatLearning: () => void;
  onHome: () => void;
}) {
  const known = Object.values(statuses).filter((s) => s === "known").length;
  const learning = Object.values(statuses).filter((s) => s === "learning").length;
  const pct = Math.round((known / total) * 100);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-10 text-center">
        <div className="text-6xl mb-4">{pct >= 80 ? "🎉" : pct >= 50 ? "📚" : "💪"}</div>
        <h2 className="text-3xl font-black text-slate-800 mb-2">Результаты</h2>
        <p className="text-slate-500 mb-8">Вы завершили сессию!</p>

        {/* Circle */}
        <div className="relative inline-flex items-center justify-center mb-8">
          <svg className="w-36 h-36 -rotate-90" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="50" fill="none" stroke="#e2e8f0" strokeWidth="12" />
            <circle
              cx="60" cy="60" r="50" fill="none"
              stroke={pct >= 80 ? "#22c55e" : pct >= 50 ? "#f59e0b" : "#ef4444"}
              strokeWidth="12"
              strokeDasharray={`${2 * Math.PI * 50}`}
              strokeDashoffset={`${2 * Math.PI * 50 * (1 - pct / 100)}`}
              strokeLinecap="round"
              className="transition-all duration-1000"
            />
          </svg>
          <div className="absolute text-center">
            <div className="text-3xl font-black text-slate-800">{pct}%</div>
            <div className="text-xs text-slate-400 font-semibold">знаю</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-slate-50 rounded-2xl p-4">
            <div className="text-2xl font-black text-slate-700">{total}</div>
            <div className="text-xs text-slate-400 font-semibold mt-1">Всего</div>
          </div>
          <div className="bg-green-50 rounded-2xl p-4">
            <div className="text-2xl font-black text-green-600">{known}</div>
            <div className="text-xs text-green-400 font-semibold mt-1">Знаю ✓</div>
          </div>
          <div className="bg-yellow-50 rounded-2xl p-4">
            <div className="text-2xl font-black text-yellow-600">{learning}</div>
            <div className="text-xs text-yellow-400 font-semibold mt-1">Учу ↺</div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {learning > 0 && (
            <button
              onClick={onRepeatLearning}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-bold text-sm hover:opacity-90 transition-all active:scale-95 shadow-lg shadow-orange-200"
            >
              Повторить «учу» ({learning} карточек)
            </button>
          )}
          <button
            onClick={onRestart}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-bold text-sm hover:opacity-90 transition-all active:scale-95 shadow-lg shadow-violet-200"
          >
            Начать заново (все карточки)
          </button>
          <button
            onClick={onHome}
            className="w-full py-3 rounded-xl bg-slate-100 text-slate-600 font-bold text-sm hover:bg-slate-200 transition-all active:scale-95"
          >
            ← На главную
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Home Screen ─────────────────────────────────────────────────────────────
function HomeScreen({
  onStartQuiz,
  onBrowse,
  selectedLecture,
  setSelectedLecture,
}: {
  onStartQuiz: () => void;
  onBrowse: () => void;
  selectedLecture: number;
  setSelectedLecture: (n: number) => void;
}) {
  const filtered = selectedLecture === 0
    ? flashcards
    : flashcards.filter((c) => c.lectureNum === selectedLecture);

  const stats = lectures.slice(1).map((l) => ({
    ...l,
    count: flashcards.filter((c) => c.lectureNum === l.num).length,
    colors: getLectureColor(l.num),
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-violet-950 to-slate-900 flex flex-col items-center justify-start p-6 pb-16">
      {/* Header */}
      <div className="w-full max-w-3xl mt-10 mb-8 text-center">
        <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white/70 text-xs font-semibold px-4 py-2 rounded-full mb-6 border border-white/20">
          <span>📖</span> Подготовка к экзамену
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-white leading-tight mb-3">
          Архитектура
          <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent"> предприятия</span>
        </h1>
        <p className="text-slate-400 text-lg">
          {flashcards.length} карточек · 4 лекции · Интерактивные тесты
        </p>
      </div>

      {/* Stat cards */}
      <div className="w-full max-w-3xl grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        {stats.map((s) => (
          <button
            key={s.num}
            onClick={() => setSelectedLecture(selectedLecture === s.num ? 0 : s.num)}
            className={`rounded-2xl p-4 text-left transition-all border-2 ${
              selectedLecture === s.num
                ? "border-white/50 bg-white/20 scale-105"
                : "border-white/10 bg-white/5 hover:bg-white/10"
            }`}
          >
            <div className={`text-2xl font-black text-white mb-1`}>{s.count}</div>
            <div className="text-xs text-white/60 font-medium leading-tight">{s.label}</div>
            <div className={`mt-2 h-1 rounded-full bg-gradient-to-r ${s.colors.bg}`} />
          </button>
        ))}
      </div>

      {/* Filter */}
      <div className="w-full max-w-3xl mb-6">
        <div className="flex flex-wrap gap-2">
          {lectures.map((l) => (
            <button
              key={l.num}
              onClick={() => setSelectedLecture(l.num)}
              className={`text-sm font-semibold px-4 py-2 rounded-xl transition-all border ${
                selectedLecture === l.num
                  ? "bg-white text-slate-800 border-white shadow-lg"
                  : "bg-white/10 text-white/70 border-white/20 hover:bg-white/20"
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filtered count */}
      <div className="w-full max-w-3xl mb-6">
        <div className="text-white/50 text-sm font-medium">
          Выбрано карточек: <span className="text-white font-bold">{filtered.length}</span>
        </div>
      </div>

      {/* CTA buttons */}
      <div className="w-full max-w-3xl flex flex-col sm:flex-row gap-4 mb-10">
        <button
          onClick={onStartQuiz}
          className="flex-1 py-4 rounded-2xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-black text-lg shadow-2xl shadow-violet-500/30 hover:opacity-90 transition-all active:scale-95 flex items-center justify-center gap-3"
        >
          <span className="text-2xl">🃏</span>
          Режим тренировки
        </button>
        <button
          onClick={onBrowse}
          className="flex-1 py-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 text-white font-black text-lg hover:bg-white/20 transition-all active:scale-95 flex items-center justify-center gap-3"
        >
          <span className="text-2xl">📋</span>
          Просмотр всех
        </button>
      </div>

      {/* Preview cards */}
      <div className="w-full max-w-3xl">
        <h3 className="text-white/60 text-sm font-bold uppercase tracking-wider mb-4">
          Карточки ({filtered.length})
        </h3>
        <div className="space-y-3">
          {filtered.map((card) => {
            const colors = getLectureColor(card.lectureNum);
            return (
              <div
                key={card.id}
                className="bg-white/5 border border-white/10 rounded-2xl p-5 flex items-start gap-4 hover:bg-white/10 transition-all"
              >
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${colors.bg} flex items-center justify-center text-white font-black text-sm flex-shrink-0`}>
                  {card.id}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold text-sm leading-snug line-clamp-2">
                    {card.question}
                  </p>
                  <span className={`mt-1 inline-block text-xs px-2 py-0.5 rounded-full ${colors.badge}`}>
                    {card.lecture}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Browse Screen ────────────────────────────────────────────────────────────
function BrowseScreen({
  cards,
  onBack,
}: {
  cards: Flashcard[];
  onBack: () => void;
}) {
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [filterLecture, setFilterLecture] = useState(0);

  const filtered = cards.filter((c) => {
    const matchesSearch =
      search === "" ||
      c.question.toLowerCase().includes(search.toLowerCase()) ||
      c.answer.toLowerCase().includes(search.toLowerCase());
    const matchesLecture = filterLecture === 0 || c.lectureNum === filterLecture;
    return matchesSearch && matchesLecture;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Sticky header */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <button
            onClick={onBack}
            className="flex items-center gap-1 text-slate-500 hover:text-slate-800 font-semibold text-sm transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Назад
          </button>
          <div className="flex-1 relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск по вопросам и ответам..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-100 text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-400"
            />
          </div>
        </div>
        <div className="max-w-3xl mx-auto mt-2 flex flex-wrap gap-2">
          {lectures.map((l) => (
            <button
              key={l.num}
              onClick={() => setFilterLecture(l.num)}
              className={`text-xs font-semibold px-3 py-1 rounded-full transition-all border ${
                filterLecture === l.num
                  ? "bg-violet-600 text-white border-violet-600"
                  : "bg-white text-slate-500 border-slate-200 hover:border-violet-300"
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-3">
        <p className="text-slate-400 text-sm font-medium">
          Найдено: {filtered.length} карточек
        </p>
        {filtered.map((card) => {
          const colors = getLectureColor(card.lectureNum);
          const isExpanded = expandedId === card.id;
          return (
            <div
              key={card.id}
              className={`bg-white rounded-2xl shadow-sm border-2 transition-all overflow-hidden ${
                isExpanded ? colors.border : "border-slate-100 hover:border-slate-200"
              }`}
            >
              <button
                className="w-full text-left p-5 flex items-start gap-4"
                onClick={() => setExpandedId(isExpanded ? null : card.id)}
              >
                <div
                  className={`w-9 h-9 rounded-xl bg-gradient-to-br ${colors.bg} flex items-center justify-center text-white font-black text-xs flex-shrink-0`}
                >
                  {card.id}
                </div>
                <div className="flex-1 min-w-0">
                  <span className={`text-xs font-semibold ${colors.text} block mb-1`}>
                    {card.lecture}
                  </span>
                  <p className="text-slate-800 font-semibold text-sm leading-snug">
                    {card.question}
                  </p>
                </div>
                <svg
                  className={`w-5 h-5 text-slate-400 flex-shrink-0 transition-transform mt-0.5 ${isExpanded ? "rotate-180" : ""}`}
                  fill="none" stroke="currentColor" viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {isExpanded && (
                <div className="px-5 pb-5">
                  <div className={`h-px bg-gradient-to-r ${colors.bg} opacity-20 mb-4`} />
                  <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">
                    {card.answer}
                  </p>
                  {card.keyPoints && card.keyPoints.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-slate-100">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                        Ключевые моменты
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {card.keyPoints.map((kp, i) => (
                          <span key={i} className={`text-xs px-2 py-1 rounded-lg font-medium ${colors.badge}`}>
                            {kp}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Quiz Screen ──────────────────────────────────────────────────────────────
function QuizScreen({
  quiz,
  onFlip,
  onKnown,
  onLearning,
  onFinish,
  onBack,
}: {
  quiz: QuizState;
  onFlip: () => void;
  onKnown: () => void;
  onLearning: () => void;
  onFinish: () => void;
  onBack: () => void;
}) {
  const card = quiz.cards[quiz.currentIndex];
  const remaining = quiz.cards.length - quiz.currentIndex - 1;
  const known = Object.values(quiz.statuses).filter((s) => s === "known").length;
  const learning = Object.values(quiz.statuses).filter((s) => s === "learning").length;

  const handleKey = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "Enter") {
        if (!quiz.isFlipped) onFlip();
      }
      if (quiz.isFlipped) {
        if (e.key === "ArrowRight" || e.key === "1") onKnown();
        if (e.key === "ArrowLeft" || e.key === "2") onLearning();
      }
    },
    [quiz.isFlipped, onFlip, onKnown, onLearning]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [handleKey]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 flex flex-col">
      {/* Top bar */}
      <div className="bg-white border-b border-slate-200 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center gap-1 text-slate-500 hover:text-slate-800 font-semibold text-sm transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Назад
          </button>
          <div className="flex gap-3">
            <span className="text-xs font-bold bg-green-100 text-green-700 px-2 py-1 rounded-full">
              ✓ {known}
            </span>
            <span className="text-xs font-bold bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full">
              ↺ {learning}
            </span>
            <span className="text-xs font-bold bg-slate-100 text-slate-500 px-2 py-1 rounded-full">
              ⬜ {remaining}
            </span>
          </div>
          <button
            onClick={onFinish}
            className="text-sm font-bold text-violet-600 hover:text-violet-800 transition-colors"
          >
            Завершить
          </button>
        </div>
      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <FlashCard
          card={card}
          isFlipped={quiz.isFlipped}
          onFlip={onFlip}
          status={quiz.statuses[card.id]}
          showActions
          onKnown={onKnown}
          onLearning={onLearning}
          index={quiz.currentIndex}
          total={quiz.cards.length}
        />

        {/* Keyboard hint */}
        <div className="mt-8 text-center">
          <p className="text-xs text-slate-400 font-medium">
            {quiz.isFlipped
              ? "← «Ещё учу» · «Знаю!» → · или клавиши ← / →"
              : "Нажмите Пробел или клик для показа ответа"}
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState<"home" | "browse" | "quiz" | "results">("home");
  const [selectedLecture, setSelectedLecture] = useState(0);
  const [quiz, setQuiz] = useState<QuizState | null>(null);

  const getFilteredCards = useCallback(() => {
    return selectedLecture === 0
      ? flashcards
      : flashcards.filter((c) => c.lectureNum === selectedLecture);
  }, [selectedLecture]);

  const startQuiz = useCallback((cards: Flashcard[]) => {
    const shuffled = shuffle(cards);
    setQuiz({
      cards: shuffled,
      currentIndex: 0,
      isFlipped: false,
      statuses: {},
    });
    setScreen("quiz");
  }, []);

  const handleStartQuiz = useCallback(() => {
    startQuiz(getFilteredCards());
  }, [getFilteredCards, startQuiz]);

  const handleBrowse = useCallback(() => {
    setScreen("browse");
  }, []);

  const handleFlip = useCallback(() => {
    setQuiz((prev) => prev ? { ...prev, isFlipped: !prev.isFlipped } : null);
  }, []);



  const handleKnown = useCallback(() => {
    setQuiz((prev) => {
      if (!prev) return null;
      const card = prev.cards[prev.currentIndex];
      const newStatuses = { ...prev.statuses, [card.id]: "known" as CardStatus };
      const nextIndex = prev.currentIndex + 1;
      if (nextIndex >= prev.cards.length) {
        setTimeout(() => setScreen("results"), 300);
        return { ...prev, statuses: newStatuses, isFlipped: false };
      }
      return { ...prev, currentIndex: nextIndex, isFlipped: false, statuses: newStatuses };
    });
  }, []);

  const handleLearning = useCallback(() => {
    setQuiz((prev) => {
      if (!prev) return null;
      const card = prev.cards[prev.currentIndex];
      const newStatuses = { ...prev.statuses, [card.id]: "learning" as CardStatus };
      const nextIndex = prev.currentIndex + 1;
      if (nextIndex >= prev.cards.length) {
        setTimeout(() => setScreen("results"), 300);
        return { ...prev, statuses: newStatuses, isFlipped: false };
      }
      return { ...prev, currentIndex: nextIndex, isFlipped: false, statuses: newStatuses };
    });
  }, []);

  const handleFinish = useCallback(() => {
    setScreen("results");
  }, []);

  const handleRepeatLearning = useCallback(() => {
    if (!quiz) return;
    const learningIds = Object.entries(quiz.statuses)
      .filter(([, s]) => s === "learning")
      .map(([id]) => parseInt(id));
    const learningCards = flashcards.filter((c) => learningIds.includes(c.id));
    startQuiz(learningCards.length > 0 ? learningCards : getFilteredCards());
  }, [quiz, startQuiz, getFilteredCards]);

  if (screen === "home") {
    return (
      <HomeScreen
        onStartQuiz={handleStartQuiz}
        onBrowse={handleBrowse}
        selectedLecture={selectedLecture}
        setSelectedLecture={setSelectedLecture}
      />
    );
  }

  if (screen === "browse") {
    return (
      <BrowseScreen
        cards={getFilteredCards()}
        onBack={() => setScreen("home")}
      />
    );
  }

  if (screen === "quiz" && quiz) {
    return (
      <QuizScreen
        quiz={quiz}
        onFlip={handleFlip}
        onKnown={handleKnown}
        onLearning={handleLearning}
        onFinish={handleFinish}
        onBack={() => setScreen("home")}
      />
    );
  }

  if (screen === "results" && quiz) {
    return (
      <ResultsScreen
        statuses={quiz.statuses}
        total={quiz.cards.length}
        onRestart={() => startQuiz(getFilteredCards())}
        onRepeatLearning={handleRepeatLearning}
        onHome={() => setScreen("home")}
      />
    );
  }

  return null;
}
