import { Modal } from "../ui/modal";
import { User } from "../../features/auth/authSAPISlice";

interface UserDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
}

export default function UserDetailModal({ isOpen, onClose, user }: UserDetailModalProps) {
  if (!user) return null;

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "ADMIN":
        return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400";
      case "PASTOR":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400";
      case "HELPER":
        return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400";
      case "CAMPAIGN_MANAGER":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400";
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-[600px] m-4">
      <div className="relative w-full p-4 overflow-y-auto bg-white no-scrollbar rounded-3xl dark:bg-gray-900 lg:p-11">
        <div className="px-2 pr-14">
          <h4 className="mb-6 text-2xl font-semibold text-gray-800 dark:text-white/90">
            User Details
          </h4>
        </div>

        <div className="px-2">
          {/* Profile Picture */}
          <div className="flex items-center justify-center mb-6">
            <div className="w-24 h-24 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
              {user.profile_picture ? (
                <img
                  src={user.profile_picture}
                  alt={user.username}
                  className="object-cover w-full h-full"
                />
              ) : (
                <div className="flex items-center justify-center w-full h-full text-3xl font-semibold text-gray-600 dark:text-gray-300">
                  {user.first_name?.charAt(0) || user.username.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
          </div>

          {/* User Information */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Username</p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  @{user.username}
                </p>
              </div>

              <div>
                <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Role</p>
                <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getRoleBadgeColor(user.role)}`}>
                  {user.role}
                </span>
              </div>

              {user.first_name && (
                <div>
                  <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">First Name</p>
                  <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                    {user.first_name}
                  </p>
                </div>
              )}

              {user.last_name && (
                <div>
                  <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Last Name</p>
                  <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                    {user.last_name}
                  </p>
                </div>
              )}

              <div>
                <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Email</p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {user.email}
                </p>
              </div>

              {user.phone_number && (
                <div>
                  <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Phone Number</p>
                  <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                    {user.phone_number}
                  </p>
                </div>
              )}

              {user.service && (
                <div className="col-span-full">
                  <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">Service Assignment</p>
                  <div className="p-4 border border-gray-200 rounded-lg dark:border-gray-700">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                      <div>
                        <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Name</p>
                        <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                          {user.service.name}
                        </p>
                      </div>
                      <div>
                        <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Location</p>
                        <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                          {user.service.location}
                        </p>
                      </div>
                      <div>
                        <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Members</p>
                        <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                          {user.service.total_members}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Created At</p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {new Date(user.created_at).toLocaleString()}
                </p>
              </div>

              <div>
                <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Password Changed</p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {user.password_changed ? "Yes" : "No"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}

