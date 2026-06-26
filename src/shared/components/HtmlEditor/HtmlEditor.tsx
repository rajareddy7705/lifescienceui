interface HtmlEditorProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  rows?: number;
  placeholder?: string;
}

export default function HtmlEditor({
  value,
  onChange,
  label = 'Notes',
  rows = 6,
  placeholder = 'Enter rich text content...',
}: HtmlEditorProps) {
  return (
    <div className="ls-html-editor">
      <label className="form-label fw-semibold">{label}</label>
      <div className="ls-html-toolbar btn-toolbar mb-2" role="toolbar">
        <div className="btn-group btn-group-sm me-1">
          <button type="button" className="btn btn-outline-secondary" title="Bold">
            <i className="bi bi-type-bold" />
          </button>
          <button type="button" className="btn btn-outline-secondary" title="Italic">
            <i className="bi bi-type-italic" />
          </button>
          <button type="button" className="btn btn-outline-secondary" title="Underline">
            <i className="bi bi-type-underline" />
          </button>
        </div>
        <div className="btn-group btn-group-sm">
          <button type="button" className="btn btn-outline-secondary" title="Bullet list">
            <i className="bi bi-list-ul" />
          </button>
          <button type="button" className="btn btn-outline-secondary" title="Numbered list">
            <i className="bi bi-list-ol" />
          </button>
        </div>
      </div>
      <textarea
        className="form-control"
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
      <small className="text-muted">
        Rich text toolbar placeholder — integrate CKEditor/TinyMCE when ready.
      </small>
    </div>
  );
}
