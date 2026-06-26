import { Form, InputGroup } from 'react-bootstrap';

interface SearchBoxProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onSearch?: () => void;
}

export default function SearchBox({
  value,
  onChange,
  placeholder = 'Search...',
  onSearch,
}: SearchBoxProps) {
  return (
    <InputGroup className="ls-search-box">
      <InputGroup.Text>
        <i className="bi bi-search" />
      </InputGroup.Text>
      <Form.Control
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && onSearch?.()}
      />
      {value && (
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={() => onChange('')}
          aria-label="Clear search"
        >
          <i className="bi bi-x-lg" />
        </button>
      )}
    </InputGroup>
  );
}
