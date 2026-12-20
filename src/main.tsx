import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

if (typeof window !== 'undefined') {
  const blockContextMenu = (event: Event) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const blockDrag = (event: Event) => {
    event.preventDefault();
  };

  const blockSelect = (event: Event) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest('.select-all, input, textarea')) return;
    event.preventDefault();
  };

  window.addEventListener('contextmenu', blockContextMenu, { capture: true, passive: false });
  document.addEventListener('contextmenu', blockContextMenu, { capture: true, passive: false });
  document.addEventListener('dragstart', blockDrag, { capture: true, passive: false });
  document.addEventListener('selectstart', blockSelect, { capture: true, passive: false });
}

createRoot(document.getElementById('root')!).render(<App />);
