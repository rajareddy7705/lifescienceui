import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Button, Card, Form } from 'react-bootstrap';
import { DataGrid, Pagination, SearchBox } from '@shared/components';
import {
  fetchBusinessUnitDropdown,
  fetchDepartmentDropdown,
  fetchDesignationDropdown,
  fetchEmployees,
  fetchRoleDropdown,
  fetchUserAccountDropdown,
  createEmployee,
  updateEmployee,
} from '../api/umsApi';
import ActiveStatusBadge from '../components/ActiveStatusBadge';
import TabbedFormDrawer from '../components/TabbedFormDrawer';
import UmsPageHeader from '../components/UmsPageHeader';
import type { DropdownOption, Employee, EmployeeFormState } from '../types/umsTypes';

const EMPTY_FORM: EmployeeFormState = {
  employeeCode: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  buPublicId: '',
  departmentPublicId: '',
  designationPublicId: '',
  userAccountPublicId: '',
  rolePublicIds: [],
  isActive: true,
};

function employeeToForm(employee: Employee): EmployeeFormState {
  return {
    employeeCode: employee.employeeCode ?? '',
    firstName: employee.firstName ?? '',
    lastName: employee.lastName ?? '',
    email: employee.email ?? '',
    phone: employee.phone ?? '',
    buPublicId: employee.buPublicId ?? '',
    departmentPublicId: employee.departmentPublicId ?? '',
    designationPublicId: employee.designationPublicId ?? '',
    userAccountPublicId: employee.userAccountPublicId ?? '',
    rolePublicIds: [],
    isActive: employee.isActive !== false,
  };
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingPublicId, setEditingPublicId] = useState<string | null>(null);
  const [form, setForm] = useState<EmployeeFormState>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [buOptions, setBuOptions] = useState<DropdownOption[]>([]);
  const [departmentOptions, setDepartmentOptions] = useState<DropdownOption[]>([]);
  const [designationOptions, setDesignationOptions] = useState<DropdownOption[]>([]);
  const [userOptions, setUserOptions] = useState<DropdownOption[]>([]);
  const [roleOptions, setRoleOptions] = useState<DropdownOption[]>([]);

  const pageSize = 10;

  const loadEmployees = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setEmployees(await fetchEmployees());
    } catch {
      setError('Unable to load employees. Ensure LifeScience.API is running.');
      setEmployees([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadDropdowns = useCallback(async () => {
    const [bus, departments, designations, users, roles] = await Promise.all([
      fetchBusinessUnitDropdown(),
      fetchDepartmentDropdown(),
      fetchDesignationDropdown(),
      fetchUserAccountDropdown(),
      fetchRoleDropdown(),
    ]);
    setBuOptions(bus);
    setDepartmentOptions(departments);
    setDesignationOptions(designations);
    setUserOptions(users);
    setRoleOptions(roles);
  }, []);

  useEffect(() => {
    void loadEmployees();
  }, [loadEmployees]);

  useEffect(() => {
    if (drawerOpen) void loadDropdowns();
  }, [drawerOpen, loadDropdowns]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return employees;
    return employees.filter(
      (e) =>
        e.firstName?.toLowerCase().includes(term) ||
        e.lastName?.toLowerCase().includes(term) ||
        e.employeeCode?.toLowerCase().includes(term) ||
        e.email?.toLowerCase().includes(term) ||
        e.departmentName?.toLowerCase().includes(term),
    );
  }, [employees, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const openCreate = () => {
    setEditingPublicId(null);
    setForm(EMPTY_FORM);
    setSaveError(null);
    setDrawerOpen(true);
  };

  const openEdit = (employee: Employee) => {
    setEditingPublicId(employee.publicId);
    setForm(employeeToForm(employee));
    setSaveError(null);
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setEditingPublicId(null);
    setForm(EMPTY_FORM);
    setSaveError(null);
  };

  const updateField = <K extends keyof EmployeeFormState>(key: K, value: EmployeeFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const toggleRole = (publicId: string) => {
    setForm((prev) => ({
      ...prev,
      rolePublicIds: prev.rolePublicIds.includes(publicId)
        ? prev.rolePublicIds.filter((id) => id !== publicId)
        : [...prev.rolePublicIds, publicId],
    }));
  };

  const handleSave = async () => {
    if (!form.employeeCode.trim() || !form.firstName.trim() || !form.lastName.trim()) {
      setSaveError('Employee code, first name, and last name are required.');
      return;
    }

    setIsSaving(true);
    setSaveError(null);

    const payload = {
      employeeCode: form.employeeCode.trim(),
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      buPublicId: form.buPublicId || undefined,
      departmentPublicId: form.departmentPublicId || undefined,
      designationPublicId: form.designationPublicId || undefined,
      userAccountPublicId: form.userAccountPublicId || undefined,
      isActive: form.isActive,
    };

    try {
      if (editingPublicId) {
        await updateEmployee(editingPublicId, payload);
      } else {
        await createEmployee(payload);
      }
      closeDrawer();
      await loadEmployees();
    } catch {
      setSaveError('Save failed. Check API connection and required fields.');
    } finally {
      setIsSaving(false);
    }
  };

  const profileTab = (
    <div className="ums-form-section">
      <p className="ums-form-section-hint">
        Basic employee identity. Link a user account in the next tabs if this employee needs system login.
      </p>
      <Form.Group className="mb-3">
        <Form.Label>
          Employee Code <span className="text-danger">*</span>
        </Form.Label>
        <Form.Control
          value={form.employeeCode}
          onChange={(e) => updateField('employeeCode', e.target.value)}
          placeholder="e.g. EMP-001"
        />
      </Form.Group>
      <div className="row g-3">
        <div className="col-md-6">
          <Form.Group>
            <Form.Label>
              First Name <span className="text-danger">*</span>
            </Form.Label>
            <Form.Control
              value={form.firstName}
              onChange={(e) => updateField('firstName', e.target.value)}
            />
          </Form.Group>
        </div>
        <div className="col-md-6">
          <Form.Group>
            <Form.Label>
              Last Name <span className="text-danger">*</span>
            </Form.Label>
            <Form.Control
              value={form.lastName}
              onChange={(e) => updateField('lastName', e.target.value)}
            />
          </Form.Group>
        </div>
      </div>
      <Form.Group className="mb-3 mt-3">
        <Form.Label>Email</Form.Label>
        <Form.Control
          type="email"
          value={form.email}
          onChange={(e) => updateField('email', e.target.value)}
        />
      </Form.Group>
      <Form.Group className="mb-3">
        <Form.Label>Phone</Form.Label>
        <Form.Control value={form.phone} onChange={(e) => updateField('phone', e.target.value)} />
      </Form.Group>
      <Form.Group>
        <Form.Label>Linked User Account</Form.Label>
        <Form.Select
          value={form.userAccountPublicId}
          onChange={(e) => updateField('userAccountPublicId', e.target.value)}
        >
          <option value="">No linked account</option>
          {userOptions.map((opt) => (
            <option key={opt.publicId} value={opt.publicId}>
              {opt.label}
            </option>
          ))}
        </Form.Select>
      </Form.Group>
    </div>
  );

  const organizationTab = (
    <div className="ums-form-section">
      <p className="ums-form-section-hint">
        Assign the employee to a business unit, department, and designation. All references use publicId.
      </p>
      <Form.Group className="mb-3">
        <Form.Label>Business Unit</Form.Label>
        <Form.Select value={form.buPublicId} onChange={(e) => updateField('buPublicId', e.target.value)}>
          <option value="">Select business unit</option>
          {buOptions.map((opt) => (
            <option key={opt.publicId} value={opt.publicId}>
              {opt.label}
            </option>
          ))}
        </Form.Select>
      </Form.Group>
      <Form.Group className="mb-3">
        <Form.Label>Department</Form.Label>
        <Form.Select
          value={form.departmentPublicId}
          onChange={(e) => updateField('departmentPublicId', e.target.value)}
        >
          <option value="">Select department</option>
          {departmentOptions.map((opt) => (
            <option key={opt.publicId} value={opt.publicId}>
              {opt.label}
            </option>
          ))}
        </Form.Select>
      </Form.Group>
      <Form.Group className="mb-3">
        <Form.Label>Designation</Form.Label>
        <Form.Select
          value={form.designationPublicId}
          onChange={(e) => updateField('designationPublicId', e.target.value)}
        >
          <option value="">Select designation</option>
          {designationOptions.map((opt) => (
            <option key={opt.publicId} value={opt.publicId}>
              {opt.label}
            </option>
          ))}
        </Form.Select>
      </Form.Group>
      <Form.Check
        type="switch"
        id="employee-active"
        label="Active employee"
        checked={form.isActive}
        onChange={(e) => updateField('isActive', e.target.checked)}
      />
    </div>
  );

  const rolesTab = (
    <div className="ums-form-section">
      <p className="ums-form-section-hint">
        Select roles for this employee. Role assignments are saved separately via Employee Role Assignment when the API supports bulk save.
      </p>
      {roleOptions.length === 0 ? (
        <p className="text-muted mb-0">No roles available. Create roles under Security Management first.</p>
      ) : (
        <div className="ums-role-checklist">
          {roleOptions.map((role) => (
            <Form.Check
              key={role.publicId}
              type="checkbox"
              id={`role-${role.publicId}`}
              label={role.label}
              checked={form.rolePublicIds.includes(role.publicId)}
              onChange={() => toggleRole(role.publicId)}
              className="ums-role-check-item"
            />
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div>
      <UmsPageHeader
        title="Employee"
        description="Manage employees with profile, organization, and role assignment in separate tabs."
        icon="bi-person-vcard"
        actions={
          <Button variant="primary" onClick={openCreate}>
            <i className="bi bi-plus-lg me-1" />
            Add Employee
          </Button>
        }
      />

      {error && (
        <Alert variant="warning" className="py-2 mb-3">
          {error}
        </Alert>
      )}

      <Card className="border-0 shadow-sm">
        <Card.Body>
          <div className="ums-toolbar mb-3">
            <SearchBox
              value={search}
              onChange={(v) => {
                setSearch(v);
                setPage(1);
              }}
              placeholder="Search employees..."
            />
            <Button variant="outline-secondary" size="sm" onClick={() => void loadEmployees()}>
              <i className="bi bi-arrow-clockwise me-1" />
              Refresh
            </Button>
          </div>

          <DataGrid<Employee>
            data={paged}
            keyField="publicId"
            isLoading={isLoading}
            emptyMessage="No employees found. Click Add Employee to create one."
            columns={[
              { key: 'employeeCode', header: 'Code' },
              {
                key: 'name',
                header: 'Name',
                render: (row) => `${row.firstName} ${row.lastName}`.trim(),
              },
              { key: 'email', header: 'Email' },
              { key: 'departmentName', header: 'Department' },
              { key: 'designationName', header: 'Designation' },
              {
                key: 'isActive',
                header: 'Status',
                render: (row) => <ActiveStatusBadge isActive={row.isActive} />,
              },
              {
                key: 'actions',
                header: '',
                width: '80px',
                render: (row) => (
                  <Button variant="link" size="sm" className="p-0" onClick={() => openEdit(row)}>
                    <i className="bi bi-pencil" />
                  </Button>
                ),
              },
            ]}
          />

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </Card.Body>
      </Card>

      <TabbedFormDrawer
        show={drawerOpen}
        title={editingPublicId ? 'Edit Employee' : 'New Employee'}
        subtitle="Complete each tab — profile, organization, then roles."
        onHide={closeDrawer}
        onSave={() => void handleSave()}
        isSaving={isSaving}
        saveDisabled={!form.employeeCode.trim() || !form.firstName.trim()}
        tabs={[
          { key: 'profile', label: 'Profile', icon: 'bi-person', content: profileTab },
          { key: 'organization', label: 'Organization', icon: 'bi-building', content: organizationTab },
          { key: 'roles', label: 'Roles', icon: 'bi-shield', content: rolesTab },
        ]}
      />

      {saveError && drawerOpen && (
        <Alert variant="danger" className="position-fixed bottom-0 end-0 m-3 ums-toast-alert">
          {saveError}
        </Alert>
      )}
    </div>
  );
}
