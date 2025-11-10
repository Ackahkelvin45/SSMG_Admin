import { useEffect, useMemo, useState } from "react";
import Label from "../form/Label";
import Input from "../form/input/InputField";
import Select from "../form/Select";
import Button from "../ui/button/Button";
import { PencilIcon, TrashBinIcon } from "../../icons";
import { Modal } from "../ui/modal";
import Alert from "../ui/Alert";
import {
  CampaignField,
  CampaignFieldType,
  useCreateCampaignFieldMutation,
  useDeleteCampaignFieldMutation,
  useGetCampaignFieldsQuery,
  useUpdateCampaignFieldMutation,
} from "../../features/campaigns/campaignsSlice";

interface CampaignFieldsManagerProps {
  campaignId: number;
}

const FIELD_TYPE_OPTIONS: { value: CampaignFieldType; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "textarea", label: "Text Area" },
  { value: "number", label: "Number" },
  { value: "select", label: "Select" },
  { value: "image", label: "Image" },
  { value: "file", label: "File" },
  { value: "date", label: "Date" },
  { value: "time", label: "Time" },
  { value: "datetime", label: "Date & Time" },
  { value: "checkbox", label: "Checkbox" },
  { value: "radio", label: "Radio" },
  { value: "email", label: "Email" },
];

function OptionsHint({ fieldType }: { fieldType: CampaignFieldType }) {
  if (fieldType !== "select" && fieldType !== "radio" && fieldType !== "checkbox") return null;
  return (
    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Comma-separated options, e.g. Yes,No,Maybe</p>
  );
}

export default function CampaignFieldsManager({ campaignId }: CampaignFieldsManagerProps) {
  const { data: fields, isFetching, refetch } = useGetCampaignFieldsQuery(campaignId);
  const [createField, { isLoading: isCreating, error: createError, isSuccess: isCreateSuccess }] = useCreateCampaignFieldMutation();
  const [updateField, { isLoading: isUpdating, error: updateError, isSuccess: isUpdateSuccess }] = useUpdateCampaignFieldMutation();
  const [deleteField, { isLoading: isDeleting, error: deleteError, isSuccess: isDeleteSuccess }] = useDeleteCampaignFieldMutation();

  // Add form state
  const [name, setName] = useState("");
  const [labelText, setLabelText] = useState("");
  const [fieldType, setFieldType] = useState<CampaignFieldType>("text");
  const [required, setRequired] = useState<boolean>(true);
  const [optionsText, setOptionsText] = useState<string>("");
  const [createFieldErrors, setCreateFieldErrors] = useState<Record<string, string[]> | null>(null);

  // Edit state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<Partial<CampaignField>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  useEffect(() => {
    if (isCreateSuccess || isUpdateSuccess || isDeleteSuccess) {
      refetch();
    }
  }, [isCreateSuccess, isUpdateSuccess, isDeleteSuccess, refetch]);

  const createErrorMessage = useMemo(() => (createError as any)?.data?.detail || (createError as any)?.error, [createError]);
  const updateErrorMessage = useMemo(() => (updateError as any)?.data?.detail || (updateError as any)?.error, [updateError]);
  const deleteErrorMessage = useMemo(() => (deleteError as any)?.data?.detail || (deleteError as any)?.error, [deleteError]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("name", name.trim());
    fd.append("label", labelText.trim());
    fd.append("field_type", fieldType);
    fd.append("required", String(required));
    if (optionsText.trim()) {
      const arr = optionsText.split(",").map((o) => o.trim()).filter(Boolean);
      fd.append("options", JSON.stringify(arr));
    }
    try {
      setCreateFieldErrors(null);
      await createField({ campaignId, formData: fd }).unwrap();
      setName("");
      setLabelText("");
      setFieldType("text");
      setRequired(true);
      setOptionsText("");
    } catch (err: any) {
      const data = err?.data;
      if (data && typeof data === "object") {
        setCreateFieldErrors(data as Record<string, string[]>);
      }
    }
  };

  const startEdit = (field: CampaignField) => {
    setEditingId(field.id);
    setEditDraft({ ...field });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditDraft({});
  };

  const [updateFieldErrors, setUpdateFieldErrors] = useState<Record<string, string[]> | null>(null);

  const saveEdit = async () => {
    if (!editingId) return;
    const { name, label, field_type, required, options } = editDraft;
    const fd = new FormData();
    if (name !== undefined) fd.append("name", String(name));
    if (label !== undefined) fd.append("label", String(label));
    if (field_type !== undefined) fd.append("field_type", String(field_type));
    if (required !== undefined) fd.append("required", String(required));
    if (options !== undefined) fd.append("options", JSON.stringify(options));
    try {
      setUpdateFieldErrors(null);
      await updateField({ id: editingId, campaignId, formData: fd }).unwrap();
      cancelEdit();
    } catch (err: any) {
      const data = err?.data;
      if (data && typeof data === "object") {
        setUpdateFieldErrors(data as Record<string, string[]>);
      }
    }
  };

  const handleDelete = async (id: number) => {
    setConfirmDeleteId(id);
  };

  const confirmDelete = async () => {
    if (confirmDeleteId == null) return;
    await deleteField({ id: confirmDeleteId, campaignId }).unwrap();
    setConfirmDeleteId(null);
  };

  const closeDeleteModal = () => setConfirmDeleteId(null);

  const renderFieldRow = (field: CampaignField) => {
    const isEditing = editingId === field.id;
    if (!isEditing) {
      return (
        <div key={field.id} className="grid items-center grid-cols-12 gap-3 p-3 border rounded-lg dark:border-gray-800">
          <div className="col-span-2 text-sm text-gray-700 dark:text-white/80">{field.name}</div>
          <div className="col-span-3 text-sm text-gray-700 dark:text-white/80">{field.label}</div>
          <div className="col-span-2 text-xs px-2 py-1 rounded-full inline-flex w-fit shadow-theme-xs dark:bg-gray-800 bg-gray-100 text-gray-700 dark:text-white/80">{field.field_type}</div>
          <div className="col-span-2 text-sm">{field.required ? <span className="text-green-600">Required</span> : <span className="text-gray-500">Optional</span>}</div>
          <div className="col-span-3 flex items-center justify-end gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => startEdit(field)}
              startIcon={<PencilIcon className="w-4 h-4" />}
              className="ring-blue-300 text-blue-600 hover:bg-blue-50 dark:ring-blue-800 dark:text-blue-400 dark:hover:bg-blue-900/20"
            >
              Edit
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleDelete(field.id)}
              disabled={isDeleting}
              startIcon={<TrashBinIcon className="w-4 h-4" />}
              className="ring-red-300 text-red-600 hover:bg-red-50 dark:ring-red-800 dark:text-red-400 dark:hover:bg-red-900/20"
            >
              Delete
            </Button>
          </div>
        </div>
      );
    }

    return (
      <div key={field.id} className="grid grid-cols-12 gap-3 p-3 border rounded-lg dark:border-gray-800">
        <div className="col-span-3">
          <Label>Name</Label>
          <Input value={editDraft.name as string} onChange={(e) => setEditDraft((d) => ({ ...d, name: e.target.value }))} />
        </div>
        <div className="col-span-3">
          <Label>Label</Label>
          <Input value={editDraft.label as string} onChange={(e) => setEditDraft((d) => ({ ...d, label: e.target.value }))} />
        </div>
        <div className="col-span-3">
          <Label>Type</Label>
          <Select
            options={FIELD_TYPE_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
            defaultValue={editDraft.field_type as CampaignFieldType}
            onChange={(value) => setEditDraft((d) => ({ ...d, field_type: value as CampaignFieldType }))}
          />
        </div>
        <div className="col-span-3">
          <Label>Required</Label>
          <div className="mt-3">
            <label
              className="flex cursor-pointer select-none items-center gap-3 text-sm font-medium text-gray-700 dark:text-gray-400"
              onClick={() => setEditDraft((d) => ({ ...d, required: !d.required }))}
            >
              <div className="relative">
                <div className={`block transition duration-150 ease-linear h-6 w-11 rounded-full ${editDraft.required ? "bg-brand-500" : "bg-gray-200 dark:bg-white/10"}`}></div>
                <div className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full shadow-theme-sm duration-150 ease-linear transform ${editDraft.required ? "translate-x-full bg-white" : "translate-x-0 bg-white"}`}></div>
              </div>
              {editDraft.required ? "Required" : "Optional"}
            </label>
          </div>
        </div>
        {(editDraft.field_type === "select" || editDraft.field_type === "radio" || editDraft.field_type === "checkbox") && (
          <div className="col-span-12">
            <Label>Options</Label>
            <Input
              value={(Array.isArray(editDraft.options) ? (editDraft.options as string[]).join(", ") : "")}
              onChange={(e) => setEditDraft((d) => ({ ...d, options: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) }))}
              placeholder="Option1, Option2"
            />
            <OptionsHint fieldType={editDraft.field_type as CampaignFieldType} />
          </div>
        )}
        <div className="col-span-12 flex items-center justify-end gap-2">
          {updateErrorMessage && <span className="text-sm text-red-600 dark:text-red-400 mr-auto">{String(updateErrorMessage)}</span>}
          <Button size="sm" variant="outline" onClick={cancelEdit} disabled={isUpdating}>Cancel</Button>
          <Button size="sm" onClick={saveEdit} disabled={isUpdating}>{isUpdating ? "Saving..." : "Save"}</Button>
        </div>
        {updateFieldErrors && (
          <div className="col-span-12">
            {updateFieldErrors.name && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{updateFieldErrors.name[0]}</p>
            )}
            {updateFieldErrors.label && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{updateFieldErrors.label[0]}</p>
            )}
            {updateFieldErrors.field_type && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{updateFieldErrors.field_type[0]}</p>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Add New Field */}
      <div className="p-5 border rounded-2xl dark:border-gray-800">
        <h5 className="mb-4 text-base font-semibold text-gray-800 dark:text-white/90">Add Field</h5>
        {createErrorMessage && (
          <div className="mb-3">
            <Alert type="error" message={String(createErrorMessage)} />
          </div>
        )}
        <form onSubmit={handleAdd} className="grid grid-cols-12 gap-5">
          <div className="col-span-12 md:col-span-4">
            <Label>Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="unique_key" />
          {createFieldErrors?.name && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{createFieldErrors.name[0]}</p>
          )}
          </div>
          <div className="col-span-12 md:col-span-4">
            <Label>Label</Label>
            <Input value={labelText} onChange={(e) => setLabelText(e.target.value)} placeholder="Field label" />
          {createFieldErrors?.label && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{createFieldErrors.label[0]}</p>
          )}
          </div>
          <div className="col-span-12 md:col-span-4">
            <Label>Type</Label>
            <Select
              options={FIELD_TYPE_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
              defaultValue={fieldType}
              onChange={(value) => setFieldType(value as CampaignFieldType)}
            />
          {createFieldErrors?.field_type && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{createFieldErrors.field_type[0]}</p>
          )}
          </div>
          <div className="col-span-12 md:col-span-4">
            <Label>Required</Label>
            <div className="mt-3">
              <label
                className="flex cursor-pointer select-none items-center gap-3 text-sm font-medium text-gray-700 dark:text-gray-400"
                onClick={() => setRequired((v) => !v)}
              >
                <div className="relative">
                  <div className={`block transition duration-150 ease-linear h-6 w-11 rounded-full ${required ? "bg-brand-500" : "bg-gray-200 dark:bg-white/10"}`}></div>
                  <div className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full shadow-theme-sm duration-150 ease-linear transform ${required ? "translate-x-full bg-white" : "translate-x-0 bg-white"}`}></div>
                </div>
                {required ? "Required" : "Optional"}
              </label>
            </div>
          </div>
          {(fieldType === "select" || fieldType === "radio" || fieldType === "checkbox") && (
            <div className="col-span-12 md:col-span-8">
              <Label>Options</Label>
              <Input value={optionsText} onChange={(e) => setOptionsText(e.target.value)} placeholder="Option1, Option2" />
              <OptionsHint fieldType={fieldType} />
            </div>
          )}
          <div className="col-span-12 md:col-span-4 flex items-end justify-end">
            <Button size="sm" disabled={isCreating}>{isCreating ? "Adding..." : "Add Field"}</Button>
          </div>
        </form>
      </div>

      {/* Fields List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h5 className="text-base font-semibold text-gray-800 dark:text-white/90">Fields</h5>
          {isFetching && <span className="text-sm text-gray-500">Loading...</span>}
        </div>
        {deleteErrorMessage && (
          <Alert type="error" message={String(deleteErrorMessage)} />
        )}
        <div className="space-y-2">
          {fields && fields.length > 0 ? (
            fields.map((f) => renderFieldRow(f))
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400">No fields yet.</p>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={confirmDeleteId !== null} onClose={closeDeleteModal} className="max-w-[500px] m-4">
        <div className="relative w-full p-4 overflow-y-auto bg-white no-scrollbar rounded-3xl dark:bg-gray-900 lg:p-11">
          <div className="px-2 pr-14">
            <h4 className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white/90">Delete Field</h4>
            <p className="mb-6 text-sm text-gray-500 dark:text-gray-400 lg:mb-7">Are you sure you want to delete this field?</p>
            <p className="mb-6 text-sm text-red-600 dark:text-red-400">This action cannot be undone.</p>
          </div>
          <div className="flex items-center gap-3 px-2 lg:justify-end">
            <Button size="sm" variant="outline" onClick={closeDeleteModal} disabled={isDeleting}>Cancel</Button>
            <Button size="sm" onClick={confirmDelete} disabled={isDeleting} className="bg-red-600 hover:bg-red-700 text-white">{isDeleting ? "Deleting..." : "Delete Field"}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}


