import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

if (import.meta.env.DEV) {
  import('./dev/commentLayer').then((m) => m.mountCommentLayer());
}

createRoot(document.getElementById('root')!).render(<App />);
