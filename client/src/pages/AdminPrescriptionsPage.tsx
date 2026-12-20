import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  RefreshCw,
} from "lucide-react";
import { formatDateTimeIndia } from "../lib/format";
import { extractApiErrorMessage } from "../services/api";
import {
  fetchAdminPrescriptions,
  reviewAdminPrescription,
} from "../services/prescriptions";
import type {
  Prescription,
  PrescriptionFulfillmentType,
  PrescriptionStatus,
} from "../types/prescription";

const RX_STATUS_BADGE: Record<PrescriptionStatus, string> = {
  PENDING_VERIFICATION: "bg-amber-100 text-amber-800",
  APPROVED: "bg-[#EBF7F0] text-[#237A50]",
  REJECTED: "bg-red-100 text-red-700",
  ADDITIONAL_INFO_REQUIRED: "bg-sky-100 text-sky-800",
};

export function AdminPrescriptionsPage() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [statusFilter, setStatusFilter] = useState<"" | PrescriptionStatus>("");
  const [fulfillmentFilter, setFulfillmentFilter] = useState<
    "" | PrescriptionFulfillmentType
  >("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const loadPrescriptions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminPrescriptions({
        status: statusFilter || undefined,
        fulfillmentType: fulfillmentFilter || undefined,
        search: search.trim() || undefined,
        limit: 30,
      });
      setPrescriptions(data.prescriptions);
    } catch (err) {
      setError(extractApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [fulfillmentFilter, search, statusFilter]);

  useEffect(() => {
    void loadPrescriptions();
  }, [loadPrescriptions]);

  const handleReview = async (id: string, nextStatus: PrescriptionStatus) => {
    if (savingId) return;
    setSavingId(id);
    setError(null);
    setFeedback(null);
    try {
      const updated = await reviewAdminPrescription(id, {
        status: nextStatus,
        pharmacistNotes: notesById[id]?.trim() || null,
      });
      setPrescriptions((prev) =>
        prev.map((p) => (p.id === id ? updated : p))
      );
      setFeedback(`Prescription marked as ${nextStatus}.`);
    } catch (err) {
      setError(extractApiErrorMessage(err));
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#DCE8F0] bg-white p-6 shadow-sm">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-[#173B56]">
            <FileText className="h-6 w-6 text-[#159ED1]" />
            <span>Doctor Prescriptions</span>
          </h1>
          <p className="mt-1 text-xs text-[#5E7688]">
            Review customer-uploaded doctor prescriptions, check delivery (~15 km) vs takeaway preferences, and approve/reject orders.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadPrescriptions()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE8F0] px-3.5 py-2 text-xs font-semibold text-[#173B56] hover:border-[#159ED1] hover:text-[#159ED1]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-[#DCE8F0] bg-white p-4 shadow-sm sm:grid-cols-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search patient name, phone, email..."
          className="rounded-lg border border-[#DCE8F0] px-3 py-2 text-xs text-[#173B56]"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "" | PrescriptionStatus)}
          className="rounded-lg border border-[#DCE8F0] px-3 py-2 text-xs text-[#173B56]"
        >
          <option value="">All Verification Statuses</option>
          <option value="PENDING_VERIFICATION">PENDING_VERIFICATION</option>
          <option value="APPROVED">APPROVED</option>
          <option value="ADDITIONAL_INFO_REQUIRED">ADDITIONAL_INFO_REQUIRED</option>
          <option value="REJECTED">REJECTED</option>
        </select>

        <select
          value={fulfillmentFilter}
          onChange={(e) =>
            setFulfillmentFilter(e.target.value as "" | PrescriptionFulfillmentType)
          }
          className="rounded-lg border border-[#DCE8F0] px-3 py-2 text-xs text-[#173B56]"
        >
          <option value="">All Fulfillment Types</option>
          <option value="DELIVERY">Delivery (~15 km)</option>
          <option value="STORE_PICKUP">Takeaway (Store Pickup)</option>
        </select>
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{feedback}</span>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-[#DCE8F0] bg-white p-12 text-center text-sm text-[#5E7688]">
          Loading prescriptions...
        </div>
      ) : prescriptions.length === 0 ? (
        <div className="rounded-2xl border border-[#DCE8F0] bg-white p-12 text-center text-sm text-[#5E7688]">
          No prescriptions found.
        </div>
      ) : (
        <div className="space-y-4">
          {prescriptions.map((rx) => (
            <div
              key={rx.id}
              className="rounded-2xl border border-[#DCE8F0] bg-white p-5 shadow-sm space-y-4 text-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#173B56]">
                      {rx.patientName}
                    </span>
                    <span className="font-mono text-[#5E7688]">{rx.phone}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        RX_STATUS_BADGE[rx.status]
                      }`}
                    >
                      {rx.status}
                    </span>
                    <span className="rounded-full bg-[#EDF6FB] px-2.5 py-0.5 text-[10px] font-bold text-[#173B56]">
                      {rx.fulfillmentType === "STORE_PICKUP"
                        ? "TAKEAWAY"
                        : rx.deliveryWithin15Km
                          ? "DELIVERY (≤15 km)"
                          : "DELIVERY"}
                    </span>
                  </div>
                  <p className="text-[#4F6779]">
                    Uploaded {formatDateTimeIndia(rx.createdAt)} • File:{" "}
                    <strong>{rx.originalFileName}</strong>
                  </p>
                  {rx.fulfillmentType === "DELIVERY" && rx.deliveryAddress && (
                    <p className="text-[#4F6779]">
                      Address: {rx.deliveryAddress}
                      {rx.city ? `, ${rx.city}` : ""}
                      {rx.state ? `, ${rx.state}` : ""}
                      {rx.pincode ? ` - ${rx.pincode}` : ""}
                    </p>
                  )}
                  {rx.customerNotes && (
                    <p className="text-[#5E7688]">
                      Customer Note: {rx.customerNotes}
                    </p>
                  )}
                  {rx.orderId && (
                    <p>
                      Linked Order:{" "}
                      <Link
                        to={`/admin/orders/${rx.orderId}`}
                        className="font-bold text-[#159ED1] hover:underline"
                      >
                        View Order #{rx.orderId}
                      </Link>
                    </p>
                  )}
                </div>

                <a
                  href={rx.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#173B56] px-3.5 py-2 font-semibold text-white hover:bg-[#159ED1]"
                >
                  <span>Open Full Size</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              {/* Inline Uploaded Prescription Preview */}
              <div className="overflow-hidden rounded-xl border border-[#DCE8F0] bg-[#F4F8FA] p-3">
                {rx.mimeType === "application/pdf" ? (
                  <iframe
                    src={rx.fileUrl}
                    title={`Prescription for ${rx.patientName}`}
                    className="h-96 w-full rounded-lg border border-[#E5EEF4] bg-white"
                  />
                ) : (
                  <a href={rx.fileUrl} target="_blank" rel="noreferrer" className="block">
                    <img
                      src={rx.fileUrl}
                      alt={`Prescription for ${rx.patientName}`}
                      className="mx-auto max-h-96 w-full rounded-lg object-contain bg-white"
                    />
                  </a>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-[#E5EEF4] pt-3">
                <input
                  type="text"
                  value={notesById[rx.id] ?? rx.pharmacistNotes ?? ""}
                  onChange={(e) =>
                    setNotesById((prev) => ({ ...prev, [rx.id]: e.target.value }))
                  }
                  placeholder="Pharmacist verification notes..."
                  className="min-w-[220px] flex-1 rounded-lg border border-[#DCE8F0] px-3 py-2"
                />
                <button
                  type="button"
                  disabled={savingId === rx.id}
                  onClick={() => void handleReview(rx.id, "APPROVED")}
                  className="rounded-lg bg-[#36B879] px-3 py-2 font-semibold text-white hover:bg-[#2CA36A] disabled:opacity-50"
                >
                  Approve
                </button>
                <button
                  type="button"
                  disabled={savingId === rx.id}
                  onClick={() =>
                    void handleReview(rx.id, "ADDITIONAL_INFO_REQUIRED")
                  }
                  className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 font-semibold text-sky-800 hover:bg-sky-100 disabled:opacity-50"
                >
                  Request Info
                </button>
                <button
                  type="button"
                  disabled={savingId === rx.id}
                  onClick={() => void handleReview(rx.id, "REJECTED")}
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
