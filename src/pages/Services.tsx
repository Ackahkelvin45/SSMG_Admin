import PageBreadCrumb from "../components/common/PageBreadCrumb";
import ComponentCard from "../components/common/ComponentCard";
import ServicesTable from "../components/tables/BasicTables/ServicesTable";
import CreateServiceModal from "../components/services/CreateServiceModal";
import EditServiceModal from "../components/services/EditServiceModal";
import DeleteServiceModal from "../components/services/DeleteServiceModal";
import Button from "../components/ui/button/Button";
import { PlusIcon } from "../icons";
import { useModal } from "../hooks/useModal";
import { 
  useCreateServiceMutation, 
  useEditServiceMutation, 
  useDeleteServiceMutation 
} from "../features/services/servicesSlices";
import { useState, useEffect } from "react";

const ServicesPage: React.FC = () => {
  const { isOpen: isCreateOpen, openModal: openCreateModal, closeModal: closeCreateModal } = useModal();
  const { isOpen: isEditOpen, openModal: openEditModal, closeModal: closeEditModal } = useModal();
  const { isOpen: isDeleteOpen, openModal: openDeleteModal, closeModal: closeDeleteModal } = useModal();
  
  const [createService, { isLoading: isCreating }] = useCreateServiceMutation();
  const [editService, { isLoading: isEditing }] = useEditServiceMutation();
  const [deleteService, { isLoading: isDeleting }] = useDeleteServiceMutation();
  
  const [createError, setCreateError] = useState<string | null>(null);
  const [createSuccess, setCreateSuccess] = useState<string | null>(null);
  const [createFieldErrors, setCreateFieldErrors] = useState<{ 
    name?: string[]; 
    location?: string[]; 
    total_members?: string[] 
  } | null>(null);

  const [editError, setEditError] = useState<string | null>(null);
  const [editSuccess, setEditSuccess] = useState<string | null>(null);
  const [editFieldErrors, setEditFieldErrors] = useState<{ 
    name?: string[]; 
    location?: string[]; 
    total_members?: string[] 
  } | null>(null);

  const [selectedService, setSelectedService] = useState<{
    id: number;
    name: string;
    location: string;
    total_members: number;
  } | null>(null);

  const [serviceToDelete, setServiceToDelete] = useState<{
    id: number;
    name: string;
  } | null>(null);

  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteSuccess, setDeleteSuccess] = useState<string | null>(null);

  // Clear create messages when modal closes
  useEffect(() => {
    if (!isCreateOpen) {
      setCreateError(null);
      setCreateSuccess(null);
      setCreateFieldErrors(null);
    }
  }, [isCreateOpen]);

  // Clear edit messages when modal closes
  useEffect(() => {
    if (!isEditOpen) {
      setEditError(null);
      setEditSuccess(null);
      setEditFieldErrors(null);
      setSelectedService(null);
    }
  }, [isEditOpen]);

  // Clear delete messages when modal closes
  useEffect(() => {
    if (!isDeleteOpen) {
      setDeleteError(null);
      setDeleteSuccess(null);
      setServiceToDelete(null);
    }
  }, [isDeleteOpen]);

  const handleCreateService = async (data: { name: string; location: string; total_members: number }) => {
    try {
      setCreateError(null);
      setCreateSuccess(null);
      setCreateFieldErrors(null);
      
      await createService(data).unwrap();
      
      setCreateSuccess("Service created successfully!");
      
      setTimeout(() => {
        closeCreateModal();
      }, 4000);
    } catch (err: any) {
      console.error("Error creating service:", err);
      handleError(err, setCreateError, setCreateFieldErrors);
    }
  };

  const handleEditService = async (data: { id: number; name: string; location: string; total_members: number }) => {
    try {
      setEditError(null);
      setEditSuccess(null);
      setEditFieldErrors(null);
      
      await editService({
        id: data.id,
        body: {
          name: data.name,
          location: data.location,
          total_members: data.total_members,
        }
      }).unwrap();
      
      setEditSuccess("Service updated successfully!");
      
      setTimeout(() => {
        closeEditModal();
      }, 4000);
    } catch (err: any) {
      console.error("Error editing service:", err);
      handleError(err, setEditError, setEditFieldErrors);
    }
  };

  const handleDeleteClick = (service: { id: number; name: string }) => {
    setServiceToDelete(service);
    openDeleteModal();
  };

  const handleConfirmDelete = async () => {
    if (!serviceToDelete) return;

    try {
      setDeleteError(null);
      setDeleteSuccess(null);
      
      await deleteService(serviceToDelete.id).unwrap();
      
      // Show success message
      setDeleteSuccess("Service deleted successfully!");
      
      // Close modal after 3 seconds
      setTimeout(() => {
        closeDeleteModal();
      }, 3000);
    } catch (err: any) {
      console.error("Error deleting service:", err);
      const errorMessage = err?.data?.detail || err?.error || "Failed to delete service";
      setDeleteError(typeof errorMessage === "string" ? errorMessage : "Failed to delete service");
    }
  };

  const handleEditClick = (service: { id: number; name: string; location: string; total_members: number }) => {
    setSelectedService(service);
    openEditModal();
  };

  const handleError = (
    err: any, 
    setError: (error: string | null) => void, 
    setFieldErrors: (errors: any) => void
  ) => {
    if (err?.data && typeof err.data === "object") {
      const hasFieldErrors = err.data.name || err.data.location || err.data.total_members;
      
      if (hasFieldErrors) {
        setFieldErrors({
          name: err.data.name,
          location: err.data.location,
          total_members: err.data.total_members,
        });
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
        <PageBreadCrumb pageTitle="Services" />
        <Button size="sm" onClick={openCreateModal} startIcon={<PlusIcon />}>
          Create Service
        </Button>
      </div>
      
      <ComponentCard title="Services">
        <ServicesTable 
          onEdit={handleEditClick}
          onDelete={handleDeleteClick}
        />
      </ComponentCard>

      {/* Create Modal */}
      <CreateServiceModal 
        isOpen={isCreateOpen} 
        onClose={closeCreateModal} 
        onSubmit={handleCreateService}
        isLoading={isCreating}
        success={createSuccess}
        error={createError}
        fieldErrors={createFieldErrors}
      />

      {/* Edit Modal */}
      <EditServiceModal 
        isOpen={isEditOpen} 
        onClose={closeEditModal} 
        onSubmit={handleEditService}
        isLoading={isEditing}
        success={editSuccess}
        error={editError}
        fieldErrors={editFieldErrors}
        service={selectedService}
      />

      {/* Delete Confirmation Modal */}
      <DeleteServiceModal 
        isOpen={isDeleteOpen}
        onClose={closeDeleteModal}
        onConfirm={handleConfirmDelete}
        serviceName={serviceToDelete?.name || ""}
        isLoading={isDeleting}
        success={deleteSuccess}
        error={deleteError}
      />
    </div>
  );
};

export default ServicesPage;
