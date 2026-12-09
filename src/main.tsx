import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);

// m-17: 以具名函式掛載 SW load listener，並保留對齊的 cleanup 參考
let removeSwLoadListener: (() => void) | undefined;

if (typeof window !== 'undefined' && 'serviceWorker' in navigator && import.meta.env.PROD) {
  const onLoad = () => {
    // 觸發後自我卸載，釋放閉包；cleanup 仍保留供日後 unmount 流程使用。
    window.removeEventListener('load', onLoad);
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  };
  window.addEventListener('load', onLoad);
  removeSwLoadListener = () => window.removeEventListener('load', onLoad);
}

// React 18/19 createRoot 目前無顯著 unmount 場景；若日後加入卸載流程，呼叫此 cleanup 即可
void removeSwLoadListener;
