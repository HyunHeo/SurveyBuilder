import { useEffect } from 'react';
import { PreviewPane } from './PreviewPane';
import type { SurveyStore } from '../lib/store';

interface Props {
  store: SurveyStore;
  onClose: () => void;
}

export function PreviewModal({ store, onClose }: Props) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal--fullscreen" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Preview</h3>
          <button className="modal-close-btn" onClick={onClose}>×</button>
        </div>
        <div className="modal-body modal-body--preview">
          <PreviewPane store={store} hideToolbar />
        </div>
      </div>
    </div>
  );
}
