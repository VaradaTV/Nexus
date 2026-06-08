import { useApp } from '../context/AppContext';
import { CheckIcon, CloseIcon } from './Icons';

export default function Toast() {
  const { toasts } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast-alert toast-${t.type}`}>
          <div className="toast-icon">
            {t.type === 'success' && <CheckIcon size={16} />}
            {t.type === 'warning' && <CloseIcon size={16} />}
            {t.type === 'info' && <span style={{ fontWeight: 'bold' }}>i</span>}
          </div>
          <div className="toast-message">{t.message}</div>
        </div>
      ))}
    </div>
  );
}
