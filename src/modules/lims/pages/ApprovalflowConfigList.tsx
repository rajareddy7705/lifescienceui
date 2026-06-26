import { useState } from 'react';
import AddWorkflowDrawer from '../workflow/components/AddWorkflowDrawer';
import LevelBuilder from '../workflow/components/LevelBuilder';
import WorkflowListTable from '../workflow/components/WorkflowListTable';
import { getMockWorkflows } from '../workflow/mock/workflowMockData';
import type { NewWorkflowForm, Workflow, WorkflowPayload } from '../workflow/types/workflowTypes';
import { createWorkflowFromForm } from '../workflow/utils/workflowHelpers';

type ViewMode = 'list' | 'builder';

export default function ApprovalflowConfigList() {
  const [workflows, setWorkflows] = useState<Workflow[]>(() => getMockWorkflows());
  const [view, setView] = useState<ViewMode>('list');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [currentWorkflow, setCurrentWorkflow] = useState<Workflow | null>(null);
  const [builderMode, setBuilderMode] = useState<'create' | 'edit'>('create');

  const handleAddWorkflow = () => {
    setDrawerOpen(true);
  };

  const handleSaveNewWorkflow = (form: NewWorkflowForm) => {
    const workflow = createWorkflowFromForm(form);
    setCurrentWorkflow(workflow);
    setBuilderMode('create');
    setView('builder');
    setDrawerOpen(false);
  };

  const handleEditWorkflow = (workflowId: string) => {
    const workflow = workflows.find((wf) => wf.id === workflowId);
    if (!workflow) return;
    setCurrentWorkflow(JSON.parse(JSON.stringify(workflow)) as Workflow);
    setBuilderMode('edit');
    setView('builder');
  };

  const handleBackToList = () => {
    setView('list');
    setCurrentWorkflow(null);
  };

  const handleSaveWorkflow = (workflow: Workflow, payload: WorkflowPayload) => {
    console.info('Workflow payload:', payload);

    setWorkflows((prev) => {
      const exists = prev.some((wf) => wf.id === workflow.id);
      if (exists) {
        return prev.map((wf) => (wf.id === workflow.id ? workflow : wf));
      }
      return [...prev, workflow];
    });

    setView('list');
    setCurrentWorkflow(null);
  };

  if (view === 'builder' && currentWorkflow) {
    return (
      <LevelBuilder
        workflow={currentWorkflow}
        mode={builderMode}
        onBack={handleBackToList}
        onSave={handleSaveWorkflow}
      />
    );
  }

  return (
    <>
      <WorkflowListTable
        workflows={workflows}
        onEdit={handleEditWorkflow}
        onAdd={handleAddWorkflow}
      />
      <AddWorkflowDrawer
        show={drawerOpen}
        onHide={() => setDrawerOpen(false)}
        onSave={handleSaveNewWorkflow}
      />
    </>
  );
}
