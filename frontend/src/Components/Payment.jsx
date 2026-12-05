import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Cpu,
  Dumbbell,
  Ellipsis,
  FolderOpen,
  Globe,
  GraduationCap,
  HeartPulse,
  House,
  LoaderCircle,
  Plane,
  Shirt,
  User,
  Utensils,
} from "lucide-react";

import {
  Button,
  Checkbox,
  Input,
  Modal,
  Select,
  Tooltip,
  useToast,
} from "../Ui";
import {
  createPayment,
  getInstagramUserData,
  verifyPayment,
} from "../services/api";

const categoryIconMap = {
  Personal: User,
  Business: BriefcaseBusiness,
  Enterprise: Building2,
  Education: GraduationCap,
  "Fashion & Beauty": Shirt,
  "Food & Beverage": Utensils,
  "Health & Wellness": HeartPulse,
  "Home & Garden": House,
  "Sports & Fitness": Dumbbell,
  Technology: Cpu,
  "Travel & Tourism": Plane,
  Other: Ellipsis,
};

export default function Payment({
  amount = 0,
  rank = 1,
  categories = [],
  onPaymentSuccess,
}) {
  const [instagramHandle, setInstagramHandle] = useState("");
  const [category, setCategory] = useState("");
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState("idle");
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const toast = useToast();
  const hasValidHandle = instagramHandle.trim().length >= 3;
  const formattedAmount = `$${Number(amount || 0).toLocaleString("en-US")}`;

  useEffect(() => {
    const mapped = categories.map((item) => {
      const Icon = categoryIconMap[item.relation] || FolderOpen;

      return {
        value: String(item.id),
        label: item.relation,
        icon: <Icon size={17} strokeWidth={1.8} />,
      };
    });

    setCategoryOptions(mapped);
    setCategory((current) =>
      mapped.some((option) => option.value === current) ? current : "",
    );
    setIsLoadingCategories(false);
  }, [categories]);

  const handlePay = async () => {
    setIsTermsOpen(false);
    const trimmedHandle = instagramHandle.trim();
    const normalizedHandle = trimmedHandle.replace(/^@+/, "");

    if (!normalizedHandle) {
      toast.error("Please enter your Instagram handle.");
      return;
    }

    if (normalizedHandle.length < 3) {
      toast.error("Instagram handle must be at least 3 characters long.");
      return;
    }

    if (!category) {
      toast.error("Please select a category.");
      return;
    }

    try {
      const normalizedAmount = Number(amount) || 0;

      if (normalizedAmount <= 0) {
        toast.error("Please enter a valid claim amount greater than zero.");
        return;
      }

      const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID;
      if (!window.Razorpay || !razorpayKey) {
        toast.error(
          "Razorpay is not configured. Please add VITE_RAZORPAY_KEY_ID to the project root .env file.",
        );
        return;
      }

      setIsSubmitting(true);
      setVerificationStatus("verifying");

      const profile = await getInstagramUserData(normalizedHandle);
      if (!profile?.username) {
        setVerificationStatus("idle");
        toast.error("Instagram account could not be verified.");
        return;
      }

      setVerificationStatus("verified");
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const response = await createPayment({
        instagramHandle: normalizedHandle,
        categoryId: category,
        amount: normalizedAmount,
        paidBy: "frontend",
        profile,
      });

      const razorpay = new window.Razorpay({
        key: razorpayKey,
        amount: Math.round(Number(response.amount || normalizedAmount) * 100),
        currency: response.currency || "INR",
        name: "AccountRanker",
        description: "Claim Rank",
        order_id: response.order_id,
        handler: async function (razorpayResponse) {
          try {
            await verifyPayment(response.order_id, razorpayResponse);
            setInstagramHandle("");
            setCategory("");
            setVerificationStatus("idle");
            setTermsAccepted(false);
            if (onPaymentSuccess) {
              await onPaymentSuccess();
            }
            toast.success(
              "Payment successful. Your rank claim has been confirmed.",
            );
          } catch (verifyError) {
            const message =
              verifyError?.response?.data?.error ||
              "Payment was successful but verification failed.";
            toast.error(message);
          }
        },
        prefill: {
          name: normalizedHandle,
        },
        theme: {
          color: "#2a9d8f",
        },
        modal: {
          ondismiss: function () {
            toast.info("Payment cancelled. You can try again anytime.");
          },
        },
      });

      razorpay.open();
    } catch (err) {
      setVerificationStatus("idle");
      const message =
        err?.response?.data?.error ||
        err?.response?.data?.detail ||
        "Unable to submit claim right now.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClaimClick = () => {
    const normalizedHandle = instagramHandle.trim().replace(/^@+/, "");

    if (!normalizedHandle) {
      toast.error("Please enter your Instagram handle.");
      return;
    }

    if (normalizedHandle.length < 3) {
      toast.error("Instagram handle must be at least 3 characters long.");
      return;
    }

    if (!category) {
      toast.error("Please select a category.");
      return;
    }

    setTermsAccepted(false);
    setIsTermsOpen(true);
  };

  return (
    <div className="flex w-full justify-center p-2 sm:p-3">
      <div className="flex w-full max-w-4xl flex-col items-stretch gap-3 sm:flex-row sm:items-center">
        <div className="w-full min-w-0 flex-1">
          <Input
            placeholder="@instagram_handle"
            value={instagramHandle}
            onChange={(e) => {
              setInstagramHandle(e.target.value);
              setVerificationStatus("idle");
            }}
            leftIcon={<Globe size={16} />}
            rightIcon={
              verificationStatus === "verifying" ? (
                <Tooltip content="Verifying Instagram account">
                  <LoaderCircle
                    size={17}
                    className="animate-spin text-[var(--ui-primary)]"
                    aria-label="Verifying Instagram account"
                  />
                </Tooltip>
              ) : verificationStatus === "verified" ? (
                <Tooltip content="Instagram account verified">
                  <CheckCircle2
                    size={17}
                    className="text-emerald-500"
                    aria-label="Instagram account verified"
                  />
                </Tooltip>
              ) : null
            }
            disabled={isSubmitting}
            className="min-w-0 rounded-full"
          />
        </div>

        <div className="w-full min-w-0 sm:w-[220px] sm:min-w-[180px]">
          <Select
            options={categoryOptions}
            placeholder={
              isLoadingCategories
                ? "Loading categories..."
                : categoryOptions.length > 0
                  ? "Choose category"
                  : "No categories available"
            }
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            leftIcon={
              !category ? (
                <FolderOpen
                  size={16}
                  className="text-[var(--ui-primary)]"
                />
              ) : undefined
            }
            required
            disabled={isLoadingCategories || categoryOptions.length === 0}
            className="min-w-0"
          />
        </div>

        <Button
          variant="primary"
          size="md"
          rounded="full"
          onClick={handleClaimClick}
          loading={isSubmitting}
          disabled={!hasValidHandle || !category}
          className="w-full whitespace-nowrap rounded-full sm:w-auto"
        >
          Claim Rank
        </Button>
      </div>

      <Modal
        open={isTermsOpen}
        onClose={() => setIsTermsOpen(false)}
        title="Confirm this rank"
        description="Check the rank and price, then agree to the Terms of Service to continue."
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsTermsOpen(false)}
              className="rounded-full"
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handlePay}
              disabled={!termsAccepted}
              className="rounded-full"
            >
              Continue to checkout
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 rounded-2xl bg-[var(--ui-background)] px-4 py-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--ui-text-muted)]">
                Rank
              </p>
              <p className="mt-1 text-2xl font-bold text-[var(--ui-text)]">
                #{rank}
              </p>
              <p className="text-xs text-[var(--ui-text-muted)]">
                Your position
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--ui-text-muted)]">
                Price
              </p>
              <p className="mt-1 text-2xl font-bold text-[var(--ui-text)]">
                {formattedAmount}
              </p>
              <p className="text-xs text-[var(--ui-text-muted)]">Due now</p>
            </div>
          </div>
          <div className="rounded-xl bg-[var(--ui-background)] px-4 py-3 text-sm leading-6 text-[var(--ui-text)]">
            Your listing becomes public after payment is confirmed. Another user
            may claim a higher rank before or after your payment is completed.
          </div>
          <Checkbox
            checked={termsAccepted}
            onChange={(event) => setTermsAccepted(event.target.checked)}
            label={
              <>
                I have read and agree to the{" "}
                <a
                  href="/terms"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-[var(--ui-primary)] underline underline-offset-2"
                >
                  Terms of Service
                </a>{" "}
                and{" "}
                <a
                  href="/privacy"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-[var(--ui-primary)] underline underline-offset-2"
                >
                  Privacy Policy
                </a>
                .
              </>
            }
          />
        </div>
      </Modal>
    </div>
  );
}
