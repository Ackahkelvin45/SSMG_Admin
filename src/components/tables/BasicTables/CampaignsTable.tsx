import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../ui/table";
import { useGetAllCampaignsQuery, Campaign } from "../../../features/campaigns/campaignsSlice";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

interface CampaignsTableProps {
  onViewDetail: (campaign: Campaign) => void;
  currentPage?: number;
}

const TableSkeleton = () => {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]">
      <div className="max-w-full overflow-x-auto">
        <div className="min-w-[1000px]">
          <Table>
            <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
              <TableRow>
                <TableCell isHeader className="px-5 py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                  Campaign
                </TableCell>
                <TableCell isHeader className="px-5 py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                  Campaign ID
                </TableCell>
                <TableCell isHeader className="px-5 py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                  Description
                </TableCell>
                <TableCell isHeader className="px-5 py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                  Status
                </TableCell>
                <TableCell isHeader className="px-5 py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                  Actions
                </TableCell>
              </TableRow>
            </TableHeader>

            <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
              {[1, 2, 3, 4, 5].map((i) => (
                <TableRow key={i}>
                  <TableCell className="px-5 py-4 sm:px-6 text-start">
                    <div className="flex items-center gap-3">
                      <Skeleton circle width={40} height={40} />
                      <Skeleton width={150} />
                    </div>
                  </TableCell>
                  <TableCell className="px-4 py-3 text-start">
                    <Skeleton width={100} />
                  </TableCell>
                  <TableCell className="px-4 py-3 text-start">
                    <Skeleton width={200} />
                  </TableCell>
                  <TableCell className="px-4 py-3 text-start">
                    <Skeleton width={80} />
                  </TableCell>
                  <TableCell className="px-4 py-3 text-start">
                    <div className="flex items-center gap-2">
                      <Skeleton width={32} height={32} />
                      <Skeleton width={32} height={32} />
                      <Skeleton width={80} height={32} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
};

const getStatusBadgeColor = (status: string | null) => {
  if (status === "Active") {
    return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400";
  }
  return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400";
};

export default function CampaignsTable({ 
  onViewDetail, 
  currentPage = 1 
}: CampaignsTableProps) {
  const { data, isLoading, isError, error } = useGetAllCampaignsQuery();

  if (isLoading) {
    return <TableSkeleton />;
  }

  if (isError) {
    return (
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]">
        <div className="p-8 text-center">
          <p className="text-red-600 dark:text-red-400">
            Error loading campaigns: {(error as any)?.data?.detail || "Unknown error"}
          </p>
        </div>
      </div>
    );
  }

  const campaigns = data || [];

  if (campaigns.length === 0) {
    return (
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]">
        <div className="p-8 text-center">
          <p className="text-gray-500 dark:text-gray-400">No campaigns found. Create your first campaign!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]">
      <div className="max-w-full overflow-x-auto">
        <div className="min-w-[1000px]">
          <Table>
            <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
              <TableRow>
                <TableCell isHeader className="px-5 py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                  Campaign
                </TableCell>
                <TableCell isHeader className="px-5 py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                  Campaign ID
                </TableCell>
                <TableCell isHeader className="px-5 py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                  Description
                </TableCell>
                <TableCell isHeader className="px-5 py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                  Status
                </TableCell>
                <TableCell isHeader className="px-5 py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                  Actions
                </TableCell>
              </TableRow>
            </TableHeader>

            <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
              {campaigns.map((campaign) => (
                <TableRow key={campaign.id}>
                  <TableCell className="px-5 py-4 sm:px-6 text-start">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                        {campaign.icon ? (
                          <img
                            src={campaign.icon}
                            alt={campaign.name || "Campaign"}
                            className="object-cover w-full h-full"
                          />
                        ) : (
                          <div className="flex items-center justify-center w-full h-full text-sm font-semibold text-gray-600 dark:text-gray-300">
                            {campaign.name?.charAt(0) || "C"}
                          </div>
                        )}
                      </div>
                      <div>
                        <button
                          onClick={() => onViewDetail(campaign)}
                          className="block font-medium text-gray-800 transition-colors text-theme-sm dark:text-white/90 hover:text-brand-500 dark:hover:text-brand-400"
                        >
                          {campaign.name || "-"}
                        </button>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="px-4 py-3 text-gray-500 text-start text-theme-sm dark:text-gray-400">
                    {campaign.campaign_id || "-"}
                  </TableCell>
                  <TableCell className="px-4 py-3 text-gray-500 text-start text-theme-sm dark:text-gray-400">
                    <div className="max-w-xs truncate">
                      {campaign.description || "-"}
                    </div>
                  </TableCell>
                  <TableCell className="px-4 py-3 text-start">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusBadgeColor(campaign.status)}`}>
                      {campaign.status || "Inactive"}
                    </span>
                  </TableCell>
                  <TableCell className="px-4 py-3 text-start">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => onViewDetail(campaign)}
                        className="px-3 h-8 inline-flex items-center justify-center rounded-md bg-gray-100 text-gray-700 text-xs font-medium hover:bg-gray-200 dark:bg-white/10 dark:text-white/80 dark:hover:bg-white/15"
                        title="View details"
                      >
                        View
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}

