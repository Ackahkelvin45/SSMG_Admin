import PageBreadCrumb from "../components/common/PageBreadCrumb";
import ComponentCard from "../components/common/ComponentCard";
import CampaignsTable from "../components/tables/BasicTables/CampaignsTable";
import CampaignDetailModal from "../components/campaigns/CampaignDetailModal";
import Pagination from "../components/ui/Pagination";
import { useModal } from "../hooks/useModal";
import { 
  useGetAllCampaignsQuery,
  Campaign
} from "../features/campaigns/campaignsSlice";
import { useState, useMemo } from "react";

const CampaignsPage: React.FC = () => {
  const { isOpen: isDetailOpen, openModal: openDetailModal, closeModal: closeDetailModal } = useModal();
  
  const [currentPage, setCurrentPage] = useState(1);
  const { data: campaignsData } = useGetAllCampaignsQuery();
  const [campaignToView, setCampaignToView] = useState<Campaign | null>(null);

  const handleViewDetail = (campaign: Campaign) => {
    setCampaignToView(campaign);
    openDetailModal();
  };


  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const campaigns = campaignsData || [];
  const pageSize = 10;
  const totalPages = useMemo(() => Math.max(1, Math.ceil(campaigns.length / pageSize)), [campaigns.length]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PageBreadCrumb pageTitle="Campaigns" />
        {/* No create button; campaigns are pre-created */}
      </div>
      
      <ComponentCard title="Campaigns">
        <CampaignsTable 
          onViewDetail={handleViewDetail}
          currentPage={currentPage}
        />
        {totalPages > 1 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            hasNext={currentPage < totalPages}
            hasPrevious={currentPage > 1}
          />
        )}
      </ComponentCard>

      {/* Campaign Detail Modal */}
      <CampaignDetailModal 
        isOpen={isDetailOpen}
        onClose={closeDetailModal}
        campaign={campaignToView}
      />
    </div>
  );
};

export default CampaignsPage;
