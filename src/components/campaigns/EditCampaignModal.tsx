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

registerPlugin(FilePondPluginImagePreview, FilePondPluginFileValidateType);

interface EditCampaignModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (id: number, formData: FormData) => void | Promise<void>;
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
  campaign: Campaign | null;
}

export default function EditCampaignModal({ 
  isOpen, 
  onClose, 
  onSubmit, 
  isLoading = false,
  success = null,
  error = null,
  fieldErrors = null,
  campaign
}: EditCampaignModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [campaignId, setCampaignId] = useState("");
  const [status, setStatus] = useState<CampaignStatus>("Active");
  const [files, setFiles] = useState<any[]>([]);

  // Populate form when campaign changes
  useEffect(() => {
    if (campaign) {
      setName(campaign.name || "");
      setDescription(campaign.description || "");
      setCampaignId(campaign.campaign_id || "");
      setStatus(campaign.status || "Active");
      setFiles([]);
    }
  }, [campaign]);

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      setName("");
      setDescription("");
      setCampaignId("");
      setStatus("Active");
      setFiles([]);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!campaign) return;
    
    const formData = new FormData();
    formData.append("name", name);
    if (description) formData.append("description", description);
    if (campaignId) formData.append("campaign_id", campaignId);
    formData.append("status", status);
    
    if (files.length > 0) {
      const filePondItem = files[0];
      let actualFile: File | null = null;

      if (filePondItem.file instanceof File) {
        actualFile = filePondItem.file;
      } else if (filePondItem instanceof File) {
        actualFile = filePondItem;
      } else if (filePondItem.source instanceof File) {
        actualFile = filePondItem.source;
      }
      
      if (actualFile instanceof File) {
        formData.append("icon", actualFile);
      }
    }

    await onSubmit(campaign.id, formData);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-[600px] m-4">
      <div className="relative w-full p-4 overflow-y-auto bg-white no-scrollbar rounded-3xl dark:bg-gray-900 lg:p-11 max-h-[90vh]">
        <div className="px-2 pr-14">
          <h4 className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
            Edit Campaign
          </h4>
          <p className="mb-6 text-sm text-gray-500 dark:text-gray-400 lg:mb-7">
            Update campaign information.
          </p>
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
                  placeholder="Auto-generated if empty"
                  disabled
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
                {campaign?.icon && (
                  <div className="mb-3">
                    <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">Current icon:</p>
                    <img 
                      src={campaign.icon} 
                      alt="Current icon" 
                      className="object-cover w-20 h-20 rounded-lg"
                    />
                  </div>
                )}
                <FilePond
                  files={files}
                  onupdatefiles={setFiles}
                  allowMultiple={false}
                  maxFiles={1}
                  acceptedFileTypes={['image/*']}
                  labelIdle='Drag & Drop new icon or <span class="filepond--label-action">Browse</span>'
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
              {isLoading ? "Updating..." : "Update Campaign"}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
}

