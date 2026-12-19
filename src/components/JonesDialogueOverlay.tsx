import { JONES_NAME } from '../game/rules';
import type { JonesDialogueHud } from '../game/types';

interface JonesDialogueOverlayProps {
  dialogue: JonesDialogueHud;
  onContinueGreeting: () => void;
  onAnswerQuiz: (optionIndex: number) => void;
  onRetryQuiz: () => void;
  onClose: () => void;
}

export function JonesDialogueOverlay({
  dialogue,
  onContinueGreeting,
  onAnswerQuiz,
  onRetryQuiz,
  onClose,
}: JonesDialogueOverlayProps) {
  const lockedByFeedback = dialogue.mode === 'quiz' && dialogue.feedback !== null;

  return (
    <div
      className="fixed inset-x-0 bottom-5 z-40 flex justify-center px-4 pointer-events-none"
      data-testid="jones-dialogue-overlay"
    >
      <div className="pointer-events-auto w-full max-w-xl rounded-2xl border border-[#d6c28f]/45 bg-[#121614]/88 px-5 py-4 shadow-[0_18px_50px_rgba(0,0,0,0.65)] backdrop-blur-md">
        <div className="flex items-center justify-between gap-3 mb-2">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-[#e3b756]" />
            <span className="text-xs font-semibold tracking-[0.14em] uppercase text-[#e7d4a6]">
              {JONES_NAME}
            </span>
          </div>

          {dialogue.mode === 'quiz' && (
            <span className="text-xs font-medium text-[#b9c6b8] tabular-nums">
              Câu {dialogue.questionIndex + 1}/{dialogue.totalQuestions}
            </span>
          )}
        </div>

        <p className="text-[15px] leading-relaxed text-[#f3efe6] mb-3.5">
          {dialogue.text}
        </p>

        {dialogue.mode === 'greeting' && (
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onContinueGreeting}
              className="rounded-xl bg-[#d6a94e] px-4 py-2 text-sm font-semibold text-[#18150f] transition hover:bg-[#e5ba62] active:scale-[0.98] cursor-pointer"
            >
              Tiếp tục trò chuyện
            </button>
          </div>
        )}

        {dialogue.mode === 'quiz' && (
          <div className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {dialogue.options.map((opt, idx) => {
                const isSelected = dialogue.selectedOption === idx;
                let btnStyle =
                  'border-[#d6c28f]/30 bg-[#1e2622]/90 text-[#f1ede3] hover:border-[#e3b756] hover:bg-[#2a342d]';
                if (lockedByFeedback && isSelected) {
                  btnStyle = dialogue.feedback?.startsWith('Chính xác')
                    ? 'border-[#6ee7b7] bg-[#143d2f] text-[#ecfdf5]'
                    : 'border-[#fca5a5] bg-[#451a1a] text-[#fef2f2]';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={lockedByFeedback}
                    onClick={() => onAnswerQuiz(idx)}
                    className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition cursor-pointer disabled:cursor-default ${btnStyle}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {dialogue.feedback && (
              <p
                className={`text-xs font-medium ${
                  dialogue.feedback.startsWith('Chính xác')
                    ? 'text-[#6ee7b7]'
                    : 'text-[#fca5a5]'
                }`}
              >
                {dialogue.feedback}
              </p>
            )}
          </div>
        )}

        {dialogue.mode === 'result' && (
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-[#c7d1c5] tabular-nums">
              Đúng {dialogue.score}/{dialogue.totalQuestions} câu
            </span>
            <div className="flex items-center gap-2">
              {dialogue.passed ? (
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl bg-[#d6a94e] px-4 py-2 text-sm font-semibold text-[#18150f] transition hover:bg-[#e5ba62] active:scale-[0.98] cursor-pointer"
                >
                  Lên đường!
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl border border-[#ffffff]/20 bg-transparent px-3.5 py-2 text-sm font-medium text-[#d5ddd3] transition hover:bg-white/10 cursor-pointer"
                  >
                    Để sau
                  </button>
                  <button
                    type="button"
                    onClick={onRetryQuiz}
                    className="rounded-xl bg-[#d6a94e] px-4 py-2 text-sm font-semibold text-[#18150f] transition hover:bg-[#e5ba62] active:scale-[0.98] cursor-pointer"
                  >
                    Thử lại
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
