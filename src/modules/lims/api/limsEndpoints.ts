/**
 * LIMS module API endpoints (paths only — base URL comes from apiConfig).
 * Group by feature; path builders accept runtime params.
 */
export const LIMS_ENDPOINTS = {
  formBuilder: {
    formsDropdown: (buid: number) => `/form-builder/forms/dropdown?buid=${buid}`,
    formDetails: (publicId: string) => `/form-builder/forms/${publicId}/details`,
    formSave: (publicId: string) => `/form-builder/forms/${publicId}/save`,
  },
  configuration: {
    approvalFlows: '/configuration/approval-flows',
  },
  samples: {
    list: '/samples',
  },
} as const;
