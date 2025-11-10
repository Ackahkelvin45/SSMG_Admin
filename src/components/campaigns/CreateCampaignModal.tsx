import { useState, useEffect } from "react";
import { Modal } from "../ui/modal";
import Button from "../ui/button/Button";
import Input from "../form/input/InputField";
import Label from "../form/Label";
import Alert from "../ui/Alert";
import { FilePond, registerPlugin } from "react-filepond";
import "filepond/dist/filepond.min.css";
import "filepond-plugin-image-preview/dist/filepond-plugin-image-preview.css";
import FilePondPluginImagePreview from "filepond-plugin-image-preview";
import FilePondPluginFileValidateType from "filepond-plugin-file-validate-type";
import { Campaign, CampaignStatus } from "../../features/campaigns/campaignsSlice";
import CampaignFieldsManager from "./CampaignFieldsManager";

registerPlugin(FilePondPluginImagePreview, FilePondPluginFileValidateType);

interface CreateCampaignModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (formData: FormData) => Promise<Campaign>;
  isLoading?: boolean;
  success?: string | null;
  error?: string | null;
  fieldErrors?: { 
    name?: string[];
    description?: string[];
    campaign_id?: string[];
    status?: string[];
    icon?: string[];
    [key: string]: string[] | undefined;
  } | null;
}

export default function CreateCampaignModal({ 
  isOpen, 
  onClose, 
  onSubmit, 
  isLoading = false,
  success = null,
  error = null,
  fieldErrors = null
}: CreateCampaignModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [campaignId, setCampaignId] = useState("");
  const [status, setStatus] = useState<CampaignStatus>("Active");
  const [files, setFiles] = useState<any[]>([]);
  const [currentStep, setCurrentStep] = useState<1 | 2>(1);
  const [createdCampaignId, setCreatedCampaignId] = useState<number | null>(null);

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      setName("");
      setDescription("");
      setCampaignId("");
      setStatus("Active");
      setFiles([]);
      setCurrentStep(1);
      setCreatedCampaignId(null);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const formData = new FormData();
    formData.append("name", name);
    if (description) formData.append("description", description);
    if (campaignId) formData.append("campaign_id", campaignId);
    formData.append("status", status);
    
    if (files.length > 0) {
      const file = files[0].file instanceof File ? files[0].file : files[0];
      if (file instanceof File) {
        formData.append("icon", file);
      }
    }

    const created = await onSubmit(formData);
    if (created && created.id) {
      setCreatedCampaignId(created.id);
      setCurrentStep(2);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-[1000px] m-4">
      <div className="relative w-full p-4 overflow-y-auto bg-white no-scrollbar rounded-3xl dark:bg-gray-900 lg:p-11 max-h-[90vh]">
        <div className="px-2 pr-14">
          <h4 className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
            {currentStep === 1 ? "Create New Campaign" : "Configure Form Fields"}
          </h4>
          <p className="mb-6 text-sm text-gray-500 dark:text-gray-400 lg:mb-7">
            {currentStep === 1
              ? "Add a new campaign to your church."
              : "Add, edit, or delete the fields pastors will fill when submitting."}
          </p>

          {/* Stepper */}
          <div className="mb-6">
            <div className="flex items-center gap-0.5 rounded-lg bg-gray-100 p-0.5 dark:bg-gray-900">
              <button
                type="button"
                className={`px-3 py-2 font-medium w-full rounded-md text-theme-sm ${
                  currentStep === 1
                    ? "shadow-theme-xs text-gray-900 dark:text-white bg-white dark:bg-gray-800"
                    : "text-gray-500 dark:text-gray-400"
                }`}
                onClick={() => setCurrentStep(1)}
              >
                1. Details
              </button>
              <button
                type="button"
                className={`px-3 py-2 font-medium w-full rounded-md text-theme-sm ${
                  currentStep === 2
                    ? "shadow-theme-xs text-gray-900 dark:text-white bg-white dark:bg-gray-800"
                    : "text-gray-500 dark:text-gray-400"
                }`}
                onClick={() => currentStep === 2 && setCurrentStep(2)}
                disabled={!createdCampaignId}
              >
                2. Fields
              </button>
            </div>
          </div>
        </div>

        {success && (
          <div className="px-2 mb-4">
            <Alert type="success" message={success} autoClose={false} />
          </div>
        )}

        {error && !fieldErrors && (
          <div className="px-2 mb-4">
            <Alert type="error" message={error} />
          </div>
        )}

        {currentStep === 1 ? (
          <form onSubmit={handleSubmit} className="flex flex-col">
            <div className="px-2 overflow-y-auto custom-scrollbar">
              <div className="flex flex-col gap-5">
              {/* Campaign Name */}
              <div>
                <Label>
                  Campaign Name <span className="text-error-500">*</span>
                </Label>
                <Input
                  type="text"
                  value={name}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
                  placeholder="Enter campaign name"
                />
                {fieldErrors?.name && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {fieldErrors.name[0]}
                  </p>
                )}
              </div>

              {/* Campaign ID */}
              <div>
                <Label>Campaign ID</Label>
                <Input
                  type="text"
                  value={campaignId}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCampaignId(e.target.value)}
                  placeholder="Leave empty for auto-generation"
                />
                {fieldErrors?.campaign_id && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {fieldErrors.campaign_id[0]}
                  </p>
                )}
              </div>

              {/* Description */}
              <div>
                <Label>Description</Label>
                <textarea
                  value={description}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setDescription(e.target.value)}
                  placeholder="Enter campaign description..."
                  rows={4}
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm shadow-theme-xs placeholder:text-gray-400 focus:outline-none focus:ring focus:border-brand-300 focus:ring-brand-500/20 dark:bg-gray-900 dark:text-white/90 dark:border-gray-700 dark:placeholder:text-white/30"
                />
                {fieldErrors?.description && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {fieldErrors.description[0]}
                  </p>
                )}
              </div>

              {/* Status Toggle */}
              <div>
                <Label>
                  Status <span className="text-error-500">*</span>
                </Label>
                <div className="mt-3">
                  <label
                    className="flex cursor-pointer select-none items-center gap-3 text-sm font-medium text-gray-700 dark:text-gray-400"
                    onClick={() => setStatus(status === "Active" ? "Inactive" : "Active")}
                  >
                    <div className="relative">
                      <div
                        className={`block transition duration-150 ease-linear h-6 w-11 rounded-full ${
                          status === "Active"
                            ? "bg-brand-500"
                            : "bg-gray-200 dark:bg-white/10"
                        }`}
                      ></div>
                      <div
                        className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full shadow-theme-sm duration-150 ease-linear transform ${
                          status === "Active"
                            ? "translate-x-full bg-white"
                            : "translate-x-0 bg-white"
                        }`}
                      ></div>
                    </div>
                    {status === "Active" ? "Active" : "Inactive"}
                  </label>
                </div>
                {fieldErrors?.status && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {fieldErrors.status[0]}
                  </p>
                )}
              </div>

              {/* Icon Upload */}
              <div>
                <Label>Campaign Icon</Label>
                <FilePond
                  files={files}
                  onupdatefiles={setFiles}
                  allowMultiple={false}
                  maxFiles={1}
                  acceptedFileTypes={['image/*']}
                  labelIdle='Drag & Drop icon or <span class="filepond--label-action">Browse</span>'
                  credits={false}
                  instantUpload={false}
                />
                {fieldErrors?.icon && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {fieldErrors.icon[0]}
                  </p>
                )}
              </div>
              </div>
            </div>
            <div className="flex items-center gap-3 px-2 mt-6 lg:justify-end">
              <Button size="sm" variant="outline" onClick={onClose} disabled={isLoading}>
                Cancel
              </Button>
              <Button size="sm" disabled={isLoading}>
                {isLoading ? "Creating..." : "Create & Continue"}
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col">
            <div className="px-2 overflow-y-auto custom-scrollbar">
              {createdCampaignId && (
                <CampaignFieldsManager campaignId={createdCampaignId} />
              )}
            </div>
            <div className="flex items-center gap-3 px-2 mt-6 lg:justify-end">
              <Button size="sm" variant="outline" onClick={onClose}>
                Done
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

