export const DYNAMIC_FIELD_TYPES = [
  { value: 'text', label: 'Text' },
  { value: 'number', label: 'Number' },
  { value: 'date', label: 'Date' },
  { value: 'dropdown', label: 'Dropdown' },
  { value: 'textarea', label: 'Textarea' },
  { value: 'toggle', label: 'Toggle' },
  { value: 'datetime', label: 'DateTime' },
] as const;

export const DATASOURCE_OPTIONS = [
  { value: '', label: 'Select datasource' },
  { value: 'countries', label: 'Countries' },
  { value: 'regions', label: 'Regions' },
  { value: 'categories', label: 'Categories' },
  { value: 'units', label: 'Units of measure' },
  { value: 'license-types', label: 'License types' },
];
