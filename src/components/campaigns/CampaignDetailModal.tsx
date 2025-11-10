import { Modal } from "../ui/modal";
import { Campaign } from "../../features/campaigns/campaignsSlice";
import { useState } from "react";

interface CampaignDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  campaign: Campaign | null;
}

export default function CampaignDetailModal({ isOpen, onClose, campaign }: CampaignDetailModalProps) {
  if (!campaign) return null;
  const [activeTab, setActiveTab] = useState<'overview'>('overview');

  const getStatusBadgeColor = (status: string | null) => {
    if (status === "Active") {
      return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400";
    }
    return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400";
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-[1000px] m-4">
      <div className="relative w-full p-4 overflow-y-auto bg-white no-scrollbar rounded-3xl dark:bg-gray-900 lg:p-11 max-h-[90vh]">
        <div className="px-2 pr-14">
          <h4 className="mb-6 text-2xl font-semibold text-gray-800 dark:text-white/90">
            Campaign Details
          </h4>
          {/* Tabs removed; only Overview remains */}
        </div>

        <div className="px-2">
          {activeTab === 'overview' && (
            <div>
              {/* Campaign Icon */}
              {campaign.icon && (
                <div className="flex items-center justify-center mb-6">
                  <div className="w-24 h-24 overflow-hidden rounded-lg bg-gray-200 dark:bg-gray-700">
                    <img
                      src={campaign.icon}
                      alt={campaign.name || "Campaign"}
                      className="object-cover w-full h-full"
                    />
                  </div>
                </div>
              )}

              {/* Campaign Information */}
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Campaign Name</p>
                    <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                      {campaign.name || "-"}
                    </p>
                  </div>

                  <div>
                    <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Campaign ID</p>
                    <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                      {campaign.campaign_id || "-"}
                    </p>
                  </div>

                  <div>
                    <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Status</p>
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusBadgeColor(campaign.status)}`}>
                      {campaign.status || "Inactive"}
                    </span>
                  </div>

                  <div>
                    <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Created At</p>
                    <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                      {new Date(campaign.created_at).toLocaleString()}
                    </p>
                  </div>

                  <div>
                    <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Updated At</p>
                    <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                      {new Date(campaign.updated_at).toLocaleString()}
                    </p>
                  </div>
                </div>

                {campaign.description && (
                  <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                    <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">Description</p>
                    <p className="text-sm text-gray-800 dark:text-white/90 whitespace-pre-wrap">
                      {campaign.description}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          
        </div>
      </div>
    </Modal>
  );
}

