export interface NavChildItem {
  label: string;
  path: string;
}

export interface NavItem {
  label: string;
  path?: string;
  icon: string;
  children?: NavChildItem[];
}
