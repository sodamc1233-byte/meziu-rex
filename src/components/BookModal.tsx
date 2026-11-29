import { BOOK_PAGES } from '../game/rules';

interface BookModalProps {
  open: boolean;
  page: 1 | 2 | 3;
  onTurnLeft: () => void;
  onTurnRight: () => void;
  onClose: () => void;
}

export function BookModal({ open, page, onTurnLeft, onTurnRight, onClose }: BookModalProps) {
  if (!open) return null;

  const pageNumberGlyph = BOOK_PAGES[page];
  const canGoLeft = page < 3;
  const canGoRight = page > 1;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#0d110c]/80">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Cuốn sách cổ Meziu"
        data-testid="book-reader-modal"
        className="w-full max-w-md rounded-2xl bg-[#342a1e] border-2 border-[#c9b478] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.75)] text-[#f6ecd2]"
      >
        <div className="flex items-center justify-between border-b border-[#7a6544] pb-3">
          <div>
            <h2 className="font-display text-xl font-extrabold text-[#f7e7b4]">
              Cuốn sách cổ Meziu
            </h2>
            <p className="text-xs text-[#cbb88b] mt-0.5">
              Bấm nút Trái (◀) để lật sang trang tiếp theo
            </p>
          </div>
          <span className="font-mono-tabular text-xs font-bold text-[#e5c158] bg-[#211a12] border border-[#7a6544] rounded-lg px-2.5 py-1">
            Trang {page} / 3
          </span>
        </div>

        {/* Parchment Page Surface */}
        <div className="my-5 rounded-xl bg-[#ead9b0] border-2 border-[#a88d58] shadow-inner px-6 py-10 flex flex-col items-center justify-center text-center min-h-[210px] relative">
          <div className="text-[11px] uppercase tracking-[0.22em] text-[#6d5633] font-bold mb-2">
            Mật mã trang {page}
          </div>
          <div
            data-testid="book-page-value"
            className="font-display text-7xl sm:text-8xl font-black text-[#2a1f12] leading-none select-none"
          >
            {pageNumberGlyph}
          </div>
          <div className="mt-4 text-xs font-semibold text-[#5a4629]">
            {page === 1 && 'Trang đầu tiên — Ấn mũi tên Trái để lật tiếp'}
            {page === 2 && 'Trang thứ hai — Tiếp tục ấn Trái để xem trang cuối'}
            {page === 3 && 'Trang thứ ba — Chuỗi ký tự cổ: 1 - 6 - 6'}
          </div>
        </div>

        {/* Page Flip Controls: Left turns forward (1 -> 6 -> 6), Right steps back */}
        <div className="flex items-center justify-between gap-2.5">
          <button
            type="button"
            data-testid="book-left-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              onTurnLeft();
            }}
            disabled={!canGoLeft}
            aria-label="Lật trang sang trái"
            className={`flex-1 py-3 px-4 rounded-xl font-display font-extrabold text-sm flex items-center justify-center gap-2 transition-colors ${
              canGoLeft
                ? 'bg-[#e5c158] hover:bg-[#f1d170] text-[#1c160e]'
                : 'bg-[#2a2117] text-[#6d5e49] border border-[#4a3c2b] cursor-not-allowed'
            }`}
          >
            <span>◀</span>
            <span>Lật trái</span>
          </button>

          <button
            type="button"
            data-testid="book-right-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              onTurnRight();
            }}
            disabled={!canGoRight}
            aria-label="Quay lại trang trước"
            className={`py-3 px-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-1.5 transition-colors ${
              canGoRight
                ? 'bg-[#4b3c2b] hover:bg-[#5c4a35] text-[#f6ecd2] border border-[#967e55]'
                : 'bg-[#2a2117] text-[#6d5e49] border border-[#4a3c2b] cursor-not-allowed'
            }`}
          >
            <span>Quay lại</span>
            <span>▶</span>
          </button>

          <button
            type="button"
            data-testid="book-close-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              onClose();
            }}
            className="py-3 px-4 rounded-xl bg-[#241c14] hover:bg-[#33271c] border border-[#7a6544] text-[#e6d7b0] font-semibold text-sm transition-colors"
          >
            Đóng [E]
          </button>
        </div>
      </div>
    </div>
  );
}
