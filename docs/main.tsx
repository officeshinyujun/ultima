import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'wanted-sans/fonts/webfonts/variable/split/WantedSansVariable.css';
// 라이브러리 사용자와 똑같이 스타일을 명시적으로 불러온다 (JS import는 sideEffects 설정으로 CSS를 끌고 오지 않음)
import '@ultima/ds/styles.css';
import './docs.css';
import { ToastProvider } from '@ultima/ds';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <App />
    </ToastProvider>
  </StrictMode>,
);
