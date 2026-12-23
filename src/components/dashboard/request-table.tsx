import { RequestActions } from "@/components/dashboard/request-actions";
import { formatDate, type DonationRequest } from "@/lib/requests";

interface Props {
  requests: DonationRequest[];
  onChanged: () => void;
}

export function RequestTable({ requests, onChanged }: Props) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[56rem] text-left text-sm">
        <thead className="bg-muted">
          <tr>
            {["Recipient", "Requester", "Location", "Date and time", "Blood", "Status", "Donor", "Actions"].map((heading) => (
              <th key={heading} className="p-3 font-semibold">{heading}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {requests.map((request) => (
            <tr key={request.id} className="border-t align-top">
              <td className="p-3">{request.recipientName}</td>
              <td className="p-3">
                {request.requesterName}
                <br />
                <span className="break-all text-muted-foreground">{request.requesterEmail}</span>
              </td>
              <td className="p-3">{request.recipientUpazila}, {request.recipientDistrict}</td>
              <td className="p-3">{formatDate(request.donationDate)}, {request.donationTime}</td>
              <td className="p-3">{request.bloodGroup}</td>
              <td className="p-3">{request.donationStatus}</td>
              <td className="p-3">
                {request.donationStatus === "inprogress" ? (
                  <>
                    {request.donorName}
                    <br />
                    {request.donorEmail}
                  </>
                ) : (
                  "-"
                )}
              </td>
              <td className="p-3">
                <RequestActions request={request} onChanged={onChanged} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
