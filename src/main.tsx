import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { isCareerCounselingPath } from './lib/careerCounselingPath';
import './index.css';

// Retired public route: keep old bookmarks landing on home (covers /jinro-counseling without slash).
if (isCareerCounselingPath()) {
  window.location.replace('/');
} else {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
