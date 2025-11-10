import { useEffect, useState } from "react";
import { Modal } from "../ui/modal";
import Button from "../ui/button/Button";
import Input from "../form/input/InputField";
import Label from "../form/Label";
import Alert from "../ui/Alert";
import Multiselect from "multiselect-react-dropdown";
import { FilePond, registerPlugin } from "react-filepond";
import "filepond/dist/filepond.min.css";
import "filepond-plugin-image-preview/dist/filepond-plugin-image-preview.css";
import FilePondPluginImagePreview from "filepond-plugin-image-preview";
import FilePondPluginFileValidateType from "filepond-plugin-file-validate-type";
import { useGetAllCampaignsQuery } from "../../features/campaigns/campaignsSlice";

registerPlugin(FilePondPluginImagePreview, FilePondPluginFileValidateType);

interface CreateCampaignManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (formData: FormData) => void | Promise<void>;
  isLoading?: boolean;
  success?: string | null;
  error?: string | null;
  fieldErrors?: {
    first_name?: string[];
    last_name?: string[];
    username?: string[];
    email?: string[];
    phone_number?: string[];
    profile_picture?: string[];
    campaign_assignments?: string[] | { [k: string]: string[] }[];
    [key: string]: any;
  } | null;
}

export default function CreateCampaignManagerModal({
  isOpen,
  onClose,
  onSubmit,
  isLoading = false,
  success = null,
  error = null,
  fieldErrors = null,
}: CreateCampaignManagerModalProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [files, setFiles] = useState<any[]>([]);
  const [selectedCampaigns, setSelectedCampaigns] = useState<Array<{ id: number; name: string; campaign_name?: string }>>([]);
  const [campaignOptions, setCampaignOptions] = useState<Array<{ id: number; name: string; campaign_name?: string }>>([]);
  const [searchText, setSearchText] = useState<string>("");

  const { data: allCampaigns } = useGetAllCampaignsQuery();
  // Sync options from API
  useEffect(() => {
    const apiOptions =
      (Array.isArray(allCampaigns) ? allCampaigns : allCampaigns?.results || []).map((c: any) => ({
        id: c.id,
        name: c.name ? `${c.name} (#${c.id})` : `Campaign #${c.id}`,
        campaign_name: c.name ?? undefined,
      }));
    setCampaignOptions(apiOptions);
  }, [allCampaigns]);

  useEffect(() => {
    if (!isOpen) {
      setFirstName("");
      setLastName("");
      setUsername("");
      setEmail("");
      setPhoneNumber("");
      setFiles([]);
      setSelectedCampaigns([]);
    }
  }, [isOpen]);

  const handleSelect = (_selectedList: Array<{ id: number; name: string; campaign_name?: string }>) => {
    setSelectedCampaigns(_selectedList);
  };
  const handleRemove = (_selectedList: Array<{ id: number; name: string; campaign_name?: string }>) => {
    setSelectedCampaigns(_selectedList);
  };
  const handleSearch = (query: string) => {
    setSearchText(query);
  };
  const handleKeyPress = (e: any) => {
    // Add a custom campaign by name when pressing Enter in search
    if ((e?.key === "Enter" || e?.keyCode === 13) && searchText.trim()) {
      const exists = campaignOptions.some(
        (opt) => (opt.campaign_name ?? opt.name) === searchText.trim()
      );
      if (!exists) {
        const newOption = {
          id: Date.now(),
          name: searchText.trim(),
          campaign_name: searchText.trim(),
        };
        const nextOptions = [...campaignOptions, newOption];
        setCampaignOptions(nextOptions);
        const nextSelected = [...selectedCampaigns, newOption];
        setSelectedCampaigns(nextSelected);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("first_name", firstName);
    formData.append("last_name", lastName);
    formData.append("username", username);
    formData.append("email", email);
    formData.append("phone_number", phoneNumber);
    if (files.length > 0) {
      const file = files[0].file instanceof File ? files[0].file : files[0];
      if (file instanceof File) {
        formData.append("profile_picture", file);
      }
    }
    // Build assignments from selected campaigns using campaign_name
    const cleanedAssignments = selectedCampaigns.map((c) => ({
      campaign_name: c.campaign_name ?? c.name,
    }));
    formData.append("campaign_assignments", JSON.stringify(cleanedAssignments));

    await onSubmit(formData);
  };

  const assignmentErrorText =
    (Array.isArray(fieldErrors?.campaign_assignments) &&
      typeof fieldErrors?.campaign_assignments[0] === "string" &&
      (fieldErrors?.campaign_assignments as string[])[0]) ||
    (typeof fieldErrors?.campaign_assignments === "string" && (fieldErrors?.campaign_assignments as unknown as string)) ||
    null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-[800px] m-4">
      <div className="relative w-full p-4 overflow-y-auto bg-white no-scrollbar rounded-3xl dark:bg-gray-900 lg:p-11 max-h-[90vh]">
        <div className="px-2 pr-14">
          <h4 className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white/90">Create Campaign Manager</h4>
          <p className="mb-6 text-sm text-gray-500 dark:text-gray-400 lg:mb-7">
            Create a campaign manager and assign campaigns.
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
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <Label>
                    First Name <span className="text-error-500">*</span>
                  </Label>
                  <Input
                    type="text"
                    value={firstName}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFirstName(e.target.value)}
                    placeholder="John"
                  />
                  {fieldErrors?.first_name && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">{fieldErrors.first_name[0]}</p>
                  )}
                </div>
                <div>
                  <Label>
                    Last Name <span className="text-error-500">*</span>
                  </Label>
                  <Input
                    type="text"
                    value={lastName}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLastName(e.target.value)}
                    placeholder="Doe"
                  />
                  {fieldErrors?.last_name && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">{fieldErrors.last_name[0]}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <Label>
                    Username <span className="text-error-500">*</span>
                  </Label>
                  <Input
                    type="text"
                    value={username}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUsername(e.target.value)}
                    placeholder="johndoe"
                  />
                  {fieldErrors?.username && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">{fieldErrors.username[0]}</p>
                  )}
                </div>
                <div>
                  <Label>
                    Email <span className="text-error-500">*</span>
                  </Label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                    placeholder="john@example.com"
                  />
                  {fieldErrors?.email && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">{fieldErrors.email[0]}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <Label>
                    Phone Number <span className="text-error-500">*</span>
                  </Label>
                  <Input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPhoneNumber(e.target.value)}
                    placeholder="+1234567890"
                  />
                  {fieldErrors?.phone_number && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">{fieldErrors.phone_number[0]}</p>
                  )}
                </div>
              </div>

              <div>
                <Label>
                  Campaign Assignments <span className="text-error-500">*</span>
                </Label>
                <div className="flex flex-col gap-4">
                  <Multiselect
                    options={campaignOptions}
                    selectedValues={selectedCampaigns}
                    onSelect={handleSelect}
                    onRemove={handleRemove}
                    onSearch={handleSearch}
                    onKeyPressFn={handleKeyPress}
                    displayValue="name"
                    placeholder="Search and select campaigns..."
                    showCheckbox
                    showArrow
                    hidePlaceholder
                    avoidHighlightFirstOption
                    closeOnSelect={false}
                    style={{
                      multiselectContainer: { width: "100%" },
                      searchBox: {
                        border: "1px solid #e5e7eb",
                        background: "transparent",
                        borderRadius: "0.5rem",
                        padding: "8px 12px",
                      },
                      chips: { background: "#3b82f6" },
                    }}
                  />
                  {assignmentErrorText && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">{assignmentErrorText}</p>
                  )}
                </div>
              </div>

              <div>
                <Label>Profile Picture</Label>
                <FilePond
                  files={files}
                  onupdatefiles={setFiles}
                  allowMultiple={false}
                  maxFiles={1}
                  acceptedFileTypes={["image/*"]}
                  labelIdle='Drag & Drop your picture or <span class="filepond--label-action">Browse</span>'
                  credits={false}
                  instantUpload={false}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 px-2 mt-6 lg:justify-end">
            <Button size="sm" variant="outline" onClick={onClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button size="sm" disabled={isLoading}>
              {isLoading ? "Creating..." : "Create Manager"}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
}


