import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  Store,
  Truck,
  Upload,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { formatDateTimeIndia } from "../lib/format";
import { extractApiErrorMessage } from "../services/api";
import {
  fetchMyPrescriptions,
  uploadPrescription,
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

export function UploadPrescriptionPage() {
  const { user } = useAuth();

  const [patientName, setPatientName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [fulfillmentType, setFulfillmentType] =
    useState<PrescriptionFulfillmentType>("DELIVERY");
  const [deliveryAddress, setDeliveryAddress] = useState(user?.address ?? "");
  const [city, setCity] = useState(user?.city ?? "");
  const [stateName, setStateName] = useState(user?.state ?? "");
  const [pincode, setPincode] = useState(user?.pincode ?? "");
  const [deliveryWithin15Km, setDeliveryWithin15Km] = useState(true);
  const [customerNotes, setCustomerNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loadingList, setLoadingList] = useState(true);

  const loadPrescriptions = useCallback(async () => {
    setLoadingList(true);
    try {
      const data = await fetchMyPrescriptions({ limit: 20 });
      setPrescriptions(data.prescriptions);
    } catch {
      // ignore list error
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    void loadPrescriptions();
  }, [loadPrescriptions]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setFeedback(null);

    if (!file) {
      setError("Please attach a photo (JPG/PNG/WEBP) or PDF of your prescription.");
      return;
    }

    if (fulfillmentType === "DELIVERY" && deliveryAddress.trim().length < 5) {
      setError("Please enter a valid delivery address (within ~15 km radius).");
      return;
    }

    setSubmitting(true);
    try {
      await uploadPrescription({
        file,
        patientName: patientName.trim(),
        phone: phone.trim(),
        email: email.trim() || null,
        fulfillmentType,
        deliveryAddress:
          fulfillmentType === "DELIVERY" ? deliveryAddress.trim() : null,
        city: fulfillmentType === "DELIVERY" ? city.trim() || null : null,
        state: fulfillmentType === "DELIVERY" ? stateName.trim() || null : null,
        pincode: fulfillmentType === "DELIVERY" ? pincode.trim() || null : null,
        deliveryWithin15Km:
          fulfillmentType === "DELIVERY" ? deliveryWithin15Km : false,
        customerNotes: customerNotes.trim() || null,
      });
      setFile(null);
      setCustomerNotes("");
      setFeedback(
        "Doctor prescription uploaded! Our pharmacist will review it shortly."
      );
      await loadPrescriptions();
    } catch (err) {
      setError(extractApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-[#DCE8F0] bg-white p-6 shadow-sm">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-[#173B56]">
          <FileText className="h-6 w-6 text-[#159ED1]" />
          <span>Upload Doctor Prescription</span>
        </h1>
        <p className="mt-1 text-xs text-[#5E7688]">
          Upload your valid prescription (JPG, PNG, WEBP, or PDF up to 8 MB). The medical owner will review it directly in the admin panel.
        </p>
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#DCE8F0] bg-white p-6 shadow-sm space-y-4 text-xs"
        >
          <h2 className="text-base font-bold text-[#173B56]">
            New Prescription Order Request
          </h2>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold text-[#173B56]">
                Patient Name *
              </label>
              <input
                required
                minLength={2}
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                className="w-full rounded-lg border border-[#DCE8F0] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-[#173B56]">
                Phone Number *
              </label>
              <input
                required
                minLength={8}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border border-[#DCE8F0] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-semibold text-[#173B56]">
              Email (Optional)
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-[#DCE8F0] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block font-semibold text-[#173B56]">
              Order Fulfillment Option *
            </label>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setFulfillmentType("DELIVERY")}
                className={`flex items-start gap-2.5 rounded-xl border p-3 text-left ${
                  fulfillmentType === "DELIVERY"
                    ? "border-[#159ED1] bg-[#EDF6FB]"
                    : "border-[#DCE8F0]"
                }`}
              >
                <Truck className="mt-0.5 h-4 w-4 text-[#159ED1]" />
                <div>
                  <p className="font-bold text-[#173B56]">
                    Delivery (Within ~15 km)
                  </p>
                  <p className="text-[11px] text-[#5E7688]">
                    Home delivery around 15 km of Kamal Medical
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setFulfillmentType("STORE_PICKUP")}
                className={`flex items-start gap-2.5 rounded-xl border p-3 text-left ${
                  fulfillmentType === "STORE_PICKUP"
                    ? "border-[#159ED1] bg-[#EDF6FB]"
                    : "border-[#DCE8F0]"
                }`}
              >
                <Store className="mt-0.5 h-4 w-4 text-[#36B879]" />
                <div>
                  <p className="font-bold text-[#173B56]">
                    Takeaway (Store Pickup)
                  </p>
                  <p className="text-[11px] text-[#5E7688]">
                    Pick up directly at our medical counter
                  </p>
                </div>
              </button>
            </div>
          </div>

          {fulfillmentType === "DELIVERY" && (
            <div className="space-y-3 rounded-xl border border-[#E5EEF4] bg-[#F4F8FA] p-3.5">
              <div>
                <label className="mb-1 block font-semibold text-[#173B56]">
                  Delivery Address *
                </label>
                <input
                  required
                  minLength={5}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="House/Flat no, Street, Landmark"
                  className="w-full rounded-lg border border-[#DCE8F0] bg-white px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City"
                  className="rounded-lg border border-[#DCE8F0] bg-white px-3 py-2"
                />
                <input
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="State"
                  className="rounded-lg border border-[#DCE8F0] bg-white px-3 py-2"
                />
                <input
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="Pincode"
                  className="rounded-lg border border-[#DCE8F0] bg-white px-3 py-2"
                />
              </div>
              <label className="flex items-center gap-2 text-[11px] text-[#173B56]">
                <input
                  type="checkbox"
                  checked={deliveryWithin15Km}
                  onChange={(e) => setDeliveryWithin15Km(e.target.checked)}
                />
                <span>Confirm delivery address is within ~15 km of Kamal Medical Store</span>
              </label>
            </div>
          )}

          <div>
            <label className="mb-1 block font-semibold text-[#173B56]">
              Prescription File (JPG, PNG, WEBP, or PDF, max 8 MB) *
            </label>
            <input
              required
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.pdf"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="w-full rounded-lg border border-[#DCE8F0] px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block font-semibold text-[#173B56]">
              Notes for Pharmacist (Optional)
            </label>
            <textarea
              rows={2}
              maxLength={500}
              value={customerNotes}
              onChange={(e) => setCustomerNotes(e.target.value)}
              placeholder="E.g., Need 1 strip of each prescribed medicine..."
              className="w-full rounded-lg border border-[#DCE8F0] px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#159ED1] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1189B6] disabled:opacity-50"
          >
            <Upload className="h-4 w-4" />
            <span>{submitting ? "Uploading..." : "Submit Prescription"}</span>
          </button>
        </form>

        {/* My Uploaded Prescriptions */}
        <div className="rounded-2xl border border-[#DCE8F0] bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-[#173B56]">
            My Uploaded Prescriptions
          </h2>

          {loadingList ? (
            <p className="text-xs text-[#5E7688]">Loading prescriptions...</p>
          ) : prescriptions.length === 0 ? (
            <p className="rounded-xl bg-[#F4F8FA] p-6 text-center text-xs text-[#5E7688]">
              You haven&apos;t uploaded any prescriptions yet.
            </p>
          ) : (
            <div className="space-y-3">
              {prescriptions.map((rx) => (
                <div
                  key={rx.id}
                  className="rounded-xl border border-[#E5EEF4] bg-[#F4F8FA] p-4 space-y-2 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-[#173B56]">
                      {rx.patientName} ({rx.phone})
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        RX_STATUS_BADGE[rx.status]
                      }`}
                    >
                      {rx.status}
                    </span>
                  </div>
                  <p className="text-[#4F6779]">
                    {rx.fulfillmentType === "STORE_PICKUP"
                      ? "Takeaway (Store Pickup)"
                      : `Delivery (~15 km): ${rx.deliveryAddress ?? "Address on file"}`}
                  </p>
                  <p className="text-[11px] text-[#5E7688]">
                    Uploaded {formatDateTimeIndia(rx.createdAt)} • {rx.originalFileName}
                  </p>
                  {rx.pharmacistNotes && (
                    <p className="rounded bg-white px-2.5 py-1.5 text-[11px] text-[#173B56]">
                      <strong>Pharmacist Note:</strong> {rx.pharmacistNotes}
                    </p>
                  )}
                  <a
                    href={rx.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#159ED1] hover:underline"
                  >
                    <span>View Uploaded File</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
