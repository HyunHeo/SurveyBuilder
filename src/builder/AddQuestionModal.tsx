import { useState, useEffect } from 'react';
import { registry } from '../questions/types';

const TYPE_ORDER = ['single', 'multi', 'numeric', 'grid'];

interface Props {
  onAdd: (type: string) => void;
  onClose: () => void;
}

function ModalPreviewPanel({ type }: { type: string }) {
  const impl = registry[type];
  if (!impl) return null;
  const PreviewView = impl.PreviewView;
  return (
    <>
      <div className="modal-type-info">
        <h4>{impl.label}</h4>
        <p className="modal-type-description">{impl.description}</p>
      </div>
      <div className="modal-example-preview">
        <p className="modal-example-prompt">{impl.examplePrompt}</p>
        <PreviewView config={impl.example} value={null} onChange={() => {}} />
      </div>
    </>
  );
}

export function AddQuestionModal({ onAdd, onClose }: Props) {
  const [selectedType, setSelectedType] = useState<string | null>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal--fixed" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Add a question</h3>
          <button className="modal-close-btn" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <div className="modal-sidebar">
            {TYPE_ORDER.map(type => (
              <button
                key={type}
                className={`modal-type-item${selectedType === type ? ' modal-type-item--active' : ''}`}
                onClick={() => setSelectedType(type)}
              >
                {registry[type]?.label ?? type}
              </button>
            ))}
          </div>
          <div className="modal-preview-panel">
            {selectedType === null
              ? <p className="modal-empty-hint">Select a question type to see a preview.</p>
              : <ModalPreviewPanel type={selectedType} />
            }
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button
            className="btn-primary"
            disabled={selectedType === null}
            onClick={() => { if (selectedType) { onAdd(selectedType); onClose(); } }}
          >
            Add question
          </button>
        </div>
      </div>
    </div>
  );
}
