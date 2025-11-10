import { useState, useEffect } from "react";
import { Modal } from "../ui/modal";
import Button from "../ui/button/Button";
import Input from "../form/input/InputField";
import Label from "../form/Label";
import Alert from "../ui/Alert";
import Select from "react-select";
import { FilePond, registerPlugin } from "react-filepond";
import "filepond/dist/filepond.min.css";
import "filepond-plugin-image-preview/dist/filepond-plugin-image-preview.css";
import FilePondPluginImagePreview from "filepond-plugin-image-preview";
import FilePondPluginFileValidateType from "filepond-plugin-file-validate-type";
import { useGetAllServicesQuery } from "../../features/services/servicesSlices";
import { User, UserRole } from "../../features/auth/authSAPISlice";

registerPlugin(FilePondPluginImagePreview, FilePondPluginFileValidateType);

interface EditUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (id: number, formData: FormData) => void | Promise<void>;
  isLoading?: boolean;
  success?: string | null;
  error?: string | null;
  fieldErrors?: { 
    username?: string[];
    email?: string[];
    phone_number?: string[];
    service?: string[];
    role?: string[];
    [key: string]: string[] | undefined;
  } | null;
  user: User | null;
}

const roleOptions: { value: UserRole; label: string }[] = [
  { value: "ADMIN", label: "Admin" },
  { value: "PASTOR", label: "Pastor" },
  { value: "HELPER", label: "Helper" },
];

export default function EditUserModal({ 
  isOpen, 
  onClose, 
  onSubmit, 
  isLoading = false,
  success = null,
  error = null,
  fieldErrors = null,
  user
}: EditUserModalProps) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [role, setRole] = useState<{ value: UserRole; label: string } | null>(null);
  const [service, setService] = useState<{ value: number; label: string } | null>(null);
  const [files, setFiles] = useState<any[]>([]);

  const { data: servicesData } = useGetAllServicesQuery();

  const serviceOptions = servicesData?.results?.map((s) => ({
    value: s.id,
    label: s.name,
  })) || [];

  // Populate form when user changes
  useEffect(() => {
    if (user) {
      setUsername(user.username || "");
      setEmail(user.email || "");
      setFirstName(user.first_name || "");
      setLastName(user.last_name || "");
      setPhoneNumber(user.phone_number || "");
      
      const userRole = roleOptions.find((r) => r.value === user.role);
      setRole(userRole || null);
      
      if (user.service && typeof user.service === 'object') {
        setService({ value: user.service.id, label: user.service.name });
      } else if (user.service && typeof user.service === 'number') {
        const userService = servicesData?.results?.find((s) => s.id === user.service);
        if (userService) {
          setService({ value: userService.id, label: userService.name });
        } else {
          setService(null);
        }
      } else {
        setService(null);
      }
      
      setFiles([]);
    }
  }, [user, servicesData]);

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      setUsername("");
      setEmail("");
      setFirstName("");
      setLastName("");
      setPhoneNumber("");
      setRole(null);
      setService(null);
      setFiles([]);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    const formData = new FormData();
    formData.append("username", username);
    formData.append("email", email);
    if (firstName) formData.append("first_name", firstName);
    if (lastName) formData.append("last_name", lastName);
    if (phoneNumber) formData.append("phone_number", phoneNumber);
    if (role) formData.append("role", role.value);
    if (service) {
      formData.append("service", service.value.toString());
    } else {
      formData.append("service", "");
    }
    
    // Handle FilePond file upload
    if (files.length > 0) {
      console.log("Files state:", files);
      const filePondItem = files[0];
      let actualFile: File | null = null;

      // Try different ways to get the file
      if (filePondItem.file instanceof File) {
        actualFile = filePondItem.file;
      } else if (filePondItem instanceof File) {
        actualFile = filePondItem;
      } else if (filePondItem.source instanceof File) {
        actualFile = filePondItem.source;
      }

      console.log("Actual file:", actualFile);
      
      if (actualFile instanceof File) {
        formData.append("profile_picture", actualFile);
        console.log("Profile picture added to FormData");
      }
    }

    await onSubmit(user.id, formData);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-[700px] m-4">
      <div className="relative w-full p-4 overflow-y-auto bg-white no-scrollbar rounded-3xl dark:bg-gray-900 lg:p-11 max-h-[90vh]">
        <div className="px-2 pr-14">
          <h4 className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
            Edit User
          </h4>
          <p className="mb-6 text-sm text-gray-500 dark:text-gray-400 lg:mb-7">
            Update user information.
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
              {/* Username */}
              <div>
                <Label>
                  Username <span className="text-error-500">*</span>
                </Label>
                <Input
                  type="text"
                  value={username}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  required
                />
                {fieldErrors?.username && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {fieldErrors.username[0]}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <Label>
                  Email <span className="text-error-500">*</span>
                </Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                  placeholder="user@example.com"
                  required
                />
                {fieldErrors?.email && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {fieldErrors.email[0]}
                  </p>
                )}
              </div>

              {/* First Name & Last Name */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>First Name</Label>
                  <Input
                    type="text"
                    value={firstName}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFirstName(e.target.value)}
                    placeholder="John"
                  />
                </div>
                <div>
                  <Label>Last Name</Label>
                  <Input
                    type="text"
                    value={lastName}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLastName(e.target.value)}
                    placeholder="Doe"
                  />
                </div>
              </div>

              {/* Phone Number */}
              <div>
                <Label>Phone Number</Label>
                <Input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPhoneNumber(e.target.value)}
                  placeholder="+1 234 567 8900"
                />
                {fieldErrors?.phone_number && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {fieldErrors.phone_number[0]}
                  </p>
                )}
              </div>

              {/* Role */}
              <div>
                <Label>
                  Role <span className="text-error-500">*</span>
                </Label>
                <Select
                  value={role}
                  onChange={(newValue) => setRole(newValue)}
                  options={roleOptions}
                  className="react-select-container"
                  classNamePrefix="react-select"
                  placeholder="Select role..."
                  styles={{
                    control: (base, state) => ({
                      ...base,
                      backgroundColor: 'transparent',
                      borderColor: state.isFocused ? '#3b82f6' : '#e5e7eb',
                      '&:hover': {
                        borderColor: '#3b82f6',
                      },
                    }),
                    menu: (base) => ({
                      ...base,
                      zIndex: 9999,
                    }),
                  }}
                />
                {fieldErrors?.role && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {fieldErrors.role[0]}
                  </p>
                )}
              </div>

              {/* Service Dropdown */}
              <div>
                <Label>Service</Label>
                <Select
                  value={service}
                  onChange={(newValue) => setService(newValue)}
                  options={serviceOptions}
                  isClearable
                  className="react-select-container"
                  classNamePrefix="react-select"
                  placeholder="Search and select service..."
                  styles={{
                    control: (base, state) => ({
                      ...base,
                      backgroundColor: 'transparent',
                      borderColor: state.isFocused ? '#3b82f6' : '#e5e7eb',
                      '&:hover': {
                        borderColor: '#3b82f6',
                      },
                    }),
                    menu: (base) => ({
                      ...base,
                      zIndex: 9999,
                    }),
                  }}
                />
                {fieldErrors?.service && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {fieldErrors.service[0]}
                  </p>
                )}
              </div>

              {/* Profile Picture */}
              <div>
                <Label>Profile Picture</Label>
                {user?.profile_picture && (
                  <div className="mb-3">
                    <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">Current:</p>
                    <img 
                      src={user.profile_picture} 
                      alt="Current profile" 
                      className="object-cover w-20 h-20 rounded-full"
                    />
                  </div>
                )}
                <FilePond
                  files={files}
                  onupdatefiles={setFiles}
                  allowMultiple={false}
                  maxFiles={1}
                  acceptedFileTypes={['image/*']}
                  labelIdle='Drag & Drop new picture or <span class="filepond--label-action">Browse</span>'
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
              {isLoading ? "Updating..." : "Update User"}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
}

