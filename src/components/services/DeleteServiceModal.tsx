import { Modal } from "../ui/modal";
import Button from "../ui/button/Button";
import Alert from "../ui/Alert";

interface DeleteServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  serviceName: string;
  isLoading?: boolean;
  success?: string | null;
  error?: string | null;
}

export default function DeleteServiceModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  serviceName,
  isLoading = false,
  success = null,
  error = null
}: DeleteServiceModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-[500px] m-4">
      <div className="relative w-full p-4 overflow-y-auto bg-white no-scrollbar rounded-3xl dark:bg-gray-900 lg:p-11">
        <div className="px-2 pr-14">
          <h4 className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
            Delete Service
          </h4>
          {!success && (
            <>
              <p className="mb-6 text-sm text-gray-500 dark:text-gray-400 lg:mb-7">
                Are you sure you want to delete the service <span className="font-semibold text-gray-800 dark:text-white">"{serviceName}"</span>?
              </p>
              <p className="mb-6 text-sm text-red-600 dark:text-red-400">
                This action cannot be undone.
              </p>
            </>
          )}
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

        {/* Error Alert */}
        {error && (
          <div className="px-2 mb-4">
            <Alert 
              type="error" 
              message={error}
            />
          </div>
        )}
        
        {!success && (
          <div className="flex items-center gap-3 px-2 lg:justify-end">
            <Button size="sm" variant="outline" onClick={onClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button 
              size="sm" 
              onClick={onConfirm} 
              disabled={isLoading}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {isLoading ? "Deleting..." : "Delete Service"}
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
}

