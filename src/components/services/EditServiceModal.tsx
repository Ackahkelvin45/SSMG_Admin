import { useState, useEffect } from "react";
import { Modal } from "../ui/modal";
import Button from "../ui/button/Button";
import Input from "../form/input/InputField";
import Label from "../form/Label";
import Alert from "../ui/Alert";

interface EditServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { id: number; name: string; location: string; total_members: number }) => void | Promise<void>;
  isLoading?: boolean;
  success?: string | null;
  error?: string | null;
  fieldErrors?: { name?: string[]; location?: string[]; total_members?: string[] } | null;
  service: { id: number; name: string; location: string; total_members: number } | null;
}

export default function EditServiceModal({ 
  isOpen, 
  onClose, 
  onSubmit, 
  isLoading = false,
  success = null,
  error = null,
  fieldErrors = null,
  service
}: EditServiceModalProps) {
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [totalMembers, setTotalMembers] = useState("");

  // Populate form when service changes
  useEffect(() => {
    if (service) {
      setName(service.name || "");
      setLocation(service.location || "");
      setTotalMembers(service.total_members?.toString() || "");
    }
  }, [service]);

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      setName("");
      setLocation("");
      setTotalMembers("");
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!service) return;
    
    await onSubmit({
      id: service.id,
      name,
      location,
      total_members: parseInt(totalMembers) || 0,
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-[600px] m-4">
      <div className="relative w-full p-4 overflow-y-auto bg-white no-scrollbar rounded-3xl dark:bg-gray-900 lg:p-11">
        <div className="px-2 pr-14">
          <h4 className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
            Edit Service
          </h4>
          <p className="mb-6 text-sm text-gray-500 dark:text-gray-400 lg:mb-7">
            Update church service information.
          </p>
        </div>

        {/* Success Alert */}
        {success && (
          <div className="px-2 mb-4">
            <Alert 
              type="success" 
              message={success} 
              autoClose={false}
            />
          </div>
        )}

        {/* General Error Alert */}
        {error && !fieldErrors && (
          <div className="px-2 mb-4">
            <Alert 
              type="error" 
              message={error}
            />
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col">
          <div className="px-2 overflow-y-auto custom-scrollbar">
            <div className="flex flex-col gap-5">
              <div>
                <Label>
                  Service Name <span className="text-error-500">*</span>
                </Label>
                <Input
                  type="text"
                  value={name}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
                  placeholder="e.g. Sunday Celebration"
                  required
                />
                {fieldErrors?.name && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {fieldErrors.name[0]}
                  </p>
                )}
              </div>

              <div>
                <Label>
                  Location <span className="text-error-500">*</span>
                </Label>
                <Input
                  type="text"
                  value={location}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLocation(e.target.value)}
                  placeholder="e.g. Main Auditorium"
                  required
                />
                {fieldErrors?.location && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {fieldErrors.location[0]}
                  </p>
                )}
              </div>

              <div>
                <Label>
                  Total Members
                </Label>
                <Input
                  type="number"
                  value={totalMembers}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTotalMembers(e.target.value)}
                  placeholder="0"
                  min="0"
                />
                {fieldErrors?.total_members && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {fieldErrors.total_members[0]}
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
              {isLoading ? "Updating..." : "Update Service"}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
}

