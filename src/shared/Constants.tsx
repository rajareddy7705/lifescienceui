export const APP_NAME = 'LifeScience UI';

export const AUTH_STORAGE_KEY = 'lifescienceui.auth';

import { API_DEFAULTS, getApiBaseUrl } from '@core/api/apiConfig';

export const API = {
  get BASE_URL() {
    return getApiBaseUrl();
  },
  TIMEOUT_MS: API_DEFAULTS.TIMEOUT_MS,
  CONTENT_TYPE: API_DEFAULTS.CONTENT_TYPE,
} as const;

export const ROUTES = {
  LOGIN: '/login',
  HOME: '/home',
  UMS: '/ums',
  LIMS: '/lims',
} as const;

export const LIMS_ROUTES = {
  DASHBOARD: '/lims',
  MASTERS: {
    PRODUCT: '/lims/masters/product',
    TEST_PLAN: '/lims/masters/test-plan',
    SAMPLE_TYPE: '/lims/masters/sample-type',
  },
  CONFIGURATION: {
    APPROVAL_FLOW: '/lims/configuration/approval-flow',
    REPORT_BUILDER: '/lims/configuration/report-builder',
    MAP_FIELDS: '/lims/configuration/map-fields',
  },
  ORGANIZATIONAL: {
    VENDOR: '/lims/organizational/vendor',
    CUSTOMER: '/lims/organizational/customer',
    MANUFACTURER: '/lims/organizational/manufacturer',
  },
  REPORTS: '/lims/reports',
} as const;

export const DEFAULT_PAGE_SIZE = 10;

export const DEFAULT_ACCEPTED_FILE_TYPES =
  '.pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg';

export const DEFAULT_MAX_ATTACHMENTS = 5;
