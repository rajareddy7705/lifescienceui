import { createModuleApi } from '@core/api/apiClient';

const limsApi = createModuleApi('lims');

export interface LimsSample {
  id: string;
  sampleId: string;
  testType: string;
  status: 'Pending' | 'In Progress' | 'Completed';
  receivedDate: string;
  analyst: string;
}

export async function fetchSamples(): Promise<LimsSample[]> {
  try {
    const { data } = await limsApi.get<LimsSample[]>('/samples');
    return data;
  } catch {
    return getMockSamples();
  }
}

function getMockSamples(): LimsSample[] {
  return [
    {
      id: '1',
      sampleId: 'SMP-2026-001',
      testType: 'HPLC Purity',
      status: 'In Progress',
      receivedDate: '2026-05-28',
      analyst: 'Maria Jones',
    },
    {
      id: '2',
      sampleId: 'SMP-2026-002',
      testType: 'Microbial Limit',
      status: 'Pending',
      receivedDate: '2026-05-29',
      analyst: 'Unassigned',
    },
    {
      id: '3',
      sampleId: 'SMP-2026-003',
      testType: 'Dissolution',
      status: 'Completed',
      receivedDate: '2026-05-27',
      analyst: 'John Smith',
    },
  ];
}

export default limsApi;
