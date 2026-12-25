import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { loadTelegramSdk, setupTelegram } from './lib/telegram';

function boot(): void {
  setupTelegram();
  const container = document.getElementById('root');
  if (!container) throw new Error('Root element #root is missing');
  createRoot(container).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void loadTelegramSdk().then(boot);
