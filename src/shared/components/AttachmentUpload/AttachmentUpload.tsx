import { useRef, type ChangeEvent } from 'react';
import { Badge, Button, ListGroup } from 'react-bootstrap';

export interface AttachmentFile {
  id: string;
  name: string;
  size: number;
}

interface AttachmentUploadProps {
  files: AttachmentFile[];
  onFilesChange: (files: AttachmentFile[]) => void;
  accept?: string;
  maxFiles?: number;
}

export default function AttachmentUpload({
  files,
  onFilesChange,
  accept = '.pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg',
  maxFiles = 5,
}: AttachmentUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? []);
    const mapped: AttachmentFile[] = selected.map((file) => ({
      id: crypto.randomUUID(),
      name: file.name,
      size: file.size,
    }));
    onFilesChange([...files, ...mapped].slice(0, maxFiles));
    event.target.value = '';
  };

  const removeFile = (id: string) => {
    onFilesChange(files.filter((f) => f.id !== id));
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="ls-attachment-upload border rounded p-3">
      <div className="d-flex align-items-center justify-content-between mb-2">
        <span className="fw-semibold small">
          <i className="bi bi-paperclip me-1" />
          Attachments
        </span>
        <Badge bg="secondary">{files.length}/{maxFiles}</Badge>
      </div>

      <input
        ref={inputRef}
        type="file"
        className="d-none"
        multiple
        accept={accept}
        onChange={handleSelect}
      />

      <Button
        variant="outline-primary"
        size="sm"
        disabled={files.length >= maxFiles}
        onClick={() => inputRef.current?.click()}
      >
        <i className="bi bi-upload me-1" />
        Add Files
      </Button>

      {files.length > 0 && (
        <ListGroup variant="flush" className="mt-3">
          {files.map((file) => (
            <ListGroup.Item
              key={file.id}
              className="d-flex align-items-center justify-content-between px-0"
            >
              <span className="small">
                <i className="bi bi-file-earmark me-2" />
                {file.name}
                <span className="text-muted ms-2">({formatSize(file.size)})</span>
              </span>
              <Button variant="link" size="sm" className="text-danger p-0" onClick={() => removeFile(file.id)}>
                <i className="bi bi-trash" />
              </Button>
            </ListGroup.Item>
          ))}
        </ListGroup>
      )}
    </div>
  );
}
