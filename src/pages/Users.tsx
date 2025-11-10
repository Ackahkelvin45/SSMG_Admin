import PageBreadCrumb from "../components/common/PageBreadCrumb";
import ComponentCard from "../components/common/ComponentCard";
import UsersTable from "../components/tables/BasicTables/UsersTable";
import CreateUserModal from "../components/users/CreateUserModal";
import CreateCampaignManagerModal from "../components/users/CreateCampaignManagerModal";
import EditUserModal from "../components/users/EditUserModal";
import DeleteUserModal from "../components/users/DeleteUserModal";
import UserDetailModal from "../components/users/UserDetailModal";
import Pagination from "../components/ui/Pagination";
import Button from "../components/ui/button/Button";
import { PlusIcon } from "../icons";
import { useModal } from "../hooks/useModal";
import { 
  useCreateUserMutation, 
  useCreateCampaignManagerMutation,
  useEditUserMutation, 
  useDeleteUserMutation,
  useGetUsersQuery,
  User
} from "../features/auth/authSAPISlice";
import { useState, useEffect } from "react";

const UsersPage: React.FC = () => {
  const { isOpen: isCreateOpen, openModal: openCreateModal, closeModal: closeCreateModal } = useModal();
  const { isOpen: isCreateManagerOpen, openModal: openCreateManagerModal, closeModal: closeCreateManagerModal } = useModal();
  const { isOpen: isEditOpen, openModal: openEditModal, closeModal: closeEditModal } = useModal();
  const { isOpen: isDeleteOpen, openModal: openDeleteModal, closeModal: closeDeleteModal } = useModal();
  const { isOpen: isDetailOpen, openModal: openDetailModal, closeModal: closeDetailModal } = useModal();
  
  const [currentPage, setCurrentPage] = useState(1);
  const { data: usersData } = useGetUsersQuery({ page: currentPage, page_size: 10 });
  
  const [createUser, { isLoading: isCreating }] = useCreateUserMutation();
  const [createCampaignManager, { isLoading: isCreatingManager }] = useCreateCampaignManagerMutation();
  const [editUser, { isLoading: isEditing }] = useEditUserMutation();
  const [deleteUser, { isLoading: isDeleting }] = useDeleteUserMutation();
  
  const [createError, setCreateError] = useState<string | null>(null);
  const [createSuccess, setCreateSuccess] = useState<string | null>(null);
  const [createFieldErrors, setCreateFieldErrors] = useState<any>(null);

  const [managerCreateError, setManagerCreateError] = useState<string | null>(null);
  const [managerCreateSuccess, setManagerCreateSuccess] = useState<string | null>(null);
  const [managerCreateFieldErrors, setManagerCreateFieldErrors] = useState<any>(null);

  const [editError, setEditError] = useState<string | null>(null);
  const [editSuccess, setEditSuccess] = useState<string | null>(null);
  const [editFieldErrors, setEditFieldErrors] = useState<any>(null);

  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteSuccess, setDeleteSuccess] = useState<string | null>(null);

  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userToDelete, setUserToDelete] = useState<{ id: number; username: string } | null>(null);
  const [userToView, setUserToView] = useState<User | null>(null);

  // Clear create messages when modal closes
  useEffect(() => {
    if (!isCreateOpen) {
      setCreateError(null);
      setCreateSuccess(null);
      setCreateFieldErrors(null);
    }
  }, [isCreateOpen]);

  // Clear campaign manager create messages when modal closes
  useEffect(() => {
    if (!isCreateManagerOpen) {
      setManagerCreateError(null);
      setManagerCreateSuccess(null);
      setManagerCreateFieldErrors(null);
    }
  }, [isCreateManagerOpen]);

  // Clear edit messages when modal closes
  useEffect(() => {
    if (!isEditOpen) {
      setEditError(null);
      setEditSuccess(null);
      setEditFieldErrors(null);
      setSelectedUser(null);
    }
  }, [isEditOpen]);

  // Clear delete messages when modal closes
  useEffect(() => {
    if (!isDeleteOpen) {
      setDeleteError(null);
      setDeleteSuccess(null);
      setUserToDelete(null);
    }
  }, [isDeleteOpen]);

  const handleCreateUser = async (formData: FormData) => {
    try {
      setCreateError(null);
      setCreateSuccess(null);
      setCreateFieldErrors(null);
      
      await createUser(formData).unwrap();
      
      setCreateSuccess("User created successfully!");
      
      setTimeout(() => {
        closeCreateModal();
      }, 4000);
    } catch (err: any) {
      console.error("Error creating user:", err);
      handleError(err, setCreateError, setCreateFieldErrors);
    }
  };

  const handleCreateCampaignManager = async (formData: FormData) => {
    try {
      setManagerCreateError(null);
      setManagerCreateSuccess(null);
      setManagerCreateFieldErrors(null);
      
      await createCampaignManager(formData).unwrap();
      
      setManagerCreateSuccess("Campaign Manager created successfully!");
      
      setTimeout(() => {
        closeCreateManagerModal();
      }, 4000);
    } catch (err: any) {
      console.error("Error creating campaign manager:", err);
      handleError(err, setManagerCreateError, setManagerCreateFieldErrors);
    }
  };

  const handleEditUser = async (id: number, formData: FormData) => {
    try {
      setEditError(null);
      setEditSuccess(null);
      setEditFieldErrors(null);
      
      await editUser({ id, formData }).unwrap();
      
      setEditSuccess("User updated successfully!");
      
      setTimeout(() => {
        closeEditModal();
      }, 4000);
    } catch (err: any) {
      console.error("Error editing user:", err);
      handleError(err, setEditError, setEditFieldErrors);
    }
  };

  const handleDeleteClick = (user: { id: number; username: string }) => {
    setUserToDelete(user);
    openDeleteModal();
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;

    try {
      setDeleteError(null);
      setDeleteSuccess(null);
      
      await deleteUser(userToDelete.id).unwrap();
      
      setDeleteSuccess("User deleted successfully!");
      
      setTimeout(() => {
        closeDeleteModal();
      }, 3000);
    } catch (err: any) {
      console.error("Error deleting user:", err);
      const errorMessage = err?.data?.detail || err?.error || "Failed to delete user";
      setDeleteError(typeof errorMessage === "string" ? errorMessage : "Failed to delete user");
    }
  };

  const handleEditClick = (user: User) => {
    setSelectedUser(user);
    openEditModal();
  };

  const handleViewDetail = (user: User) => {
    setUserToView(user);
    openDetailModal();
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const totalPages = usersData ? Math.ceil(usersData.count / 10) : 1;

  const handleError = (
    err: any, 
    setError: (error: string | null) => void, 
    setFieldErrors: (errors: any) => void
  ) => {
    if (err?.data && typeof err.data === "object") {
      // Check for field-specific errors
      const fieldErrorKeys = Object.keys(err.data).filter(
        key => Array.isArray(err.data[key]) && key !== 'detail' && key !== 'error'
      );
      
      if (fieldErrorKeys.length > 0) {
        setFieldErrors(err.data);
        setError(null);
      } else {
        const errorMessage = err.data.detail || err.data.error || "Operation failed";
        setError(typeof errorMessage === "string" ? errorMessage : "Operation failed");
        setFieldErrors(null);
      }
    } else {
      setError(err?.error || "Operation failed");
      setFieldErrors(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PageBreadCrumb pageTitle="Users" />
        <div className="flex items-center gap-2">
          <Button size="sm" onClick={openCreateManagerModal} startIcon={<PlusIcon />}>
            Add Campaign Manager
          </Button>
          <Button size="sm" onClick={openCreateModal} startIcon={<PlusIcon />}>
            Create User
          </Button>
        </div>
      </div>
      
      <ComponentCard title="Users">
        <UsersTable 
          onEdit={handleEditClick}
          onDelete={handleDeleteClick}
          onViewDetail={handleViewDetail}
          currentPage={currentPage}
        />
        {totalPages > 1 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            hasNext={!!usersData?.next}
            hasPrevious={!!usersData?.previous}
          />
        )}
      </ComponentCard>

      {/* Create Modal */}
      <CreateUserModal 
        isOpen={isCreateOpen} 
        onClose={closeCreateModal} 
        onSubmit={handleCreateUser}
        isLoading={isCreating}
        success={createSuccess}
        error={createError}
        fieldErrors={createFieldErrors}
      />

      {/* Create Campaign Manager Modal */}
      <CreateCampaignManagerModal
        isOpen={isCreateManagerOpen}
        onClose={closeCreateManagerModal}
        onSubmit={handleCreateCampaignManager}
        isLoading={isCreatingManager}
        success={managerCreateSuccess}
        error={managerCreateError}
        fieldErrors={managerCreateFieldErrors}
      />

      {/* Edit Modal */}
      <EditUserModal 
        isOpen={isEditOpen} 
        onClose={closeEditModal} 
        onSubmit={handleEditUser}
        isLoading={isEditing}
        success={editSuccess}
        error={editError}
        fieldErrors={editFieldErrors}
        user={selectedUser}
      />

      {/* Delete Confirmation Modal */}
      <DeleteUserModal 
        isOpen={isDeleteOpen}
        onClose={closeDeleteModal}
        onConfirm={handleConfirmDelete}
        username={userToDelete?.username || ""}
        isLoading={isDeleting}
        success={deleteSuccess}
        error={deleteError}
      />

      {/* User Detail Modal */}
      <UserDetailModal 
        isOpen={isDetailOpen}
        onClose={closeDetailModal}
        user={userToView}
      />
    </div>
  );
};

export default UsersPage;
