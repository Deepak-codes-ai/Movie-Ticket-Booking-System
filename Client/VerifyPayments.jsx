import React, { useState, useEffect } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";

const VerifyPayments = () => {
  const [statusMsg, setstatusMsg] = useState("Verifying Payments...");
  const navigate = useNavigate();
  const location = useLocation();
  const search = location.search || "";

  useEffect(() => {
    let canceled = false;
    const verifyPayments = async () => {
      const params = new URLSearchParams(search);

      //trim section id to remove accidental white space
      const rawSession = params.get("session_id");
      const session_id = rawSession ? rawSession.trim() : null;
      const payment_status = params.get("payment_status");
      const token = localStorage.getItem("token");

      if (payment_status === "cancel") {
        navigate("/", { replace: true });
        return;
      }
      if (!session_id) {
        setstatusMsg("No session msg provided in the URL.");
        return;
      }

      try {
        setstatusMsg("Confirming payments with server.");
        const API_BASE = "http://localhost:3001";
        const res = await axios.get(
          `${API_BASE}/api/bookings/confirm-payment`,
          {
            params: { session_id },
            headers: token ? { Authorization: `Bearer  ${token}` } : {},
            timeout: 15000,
          },
        );

        if (canceled) return;

        if (res?.data?.success) {
          setstatusMsg("Payment Successfull. Redirecting...");
          navigate("/booking", { replace: true });
          return;
        } else {
          const msg = res?.data?.message || "Payment verification Failed";
          setstatusMsg(msg);
        }
      } catch (err) {
        console.error("Verification error:", err);

        // show server message if present, but handle 404 specially
        const status = err?.response?.status;
        const serverMsg = err?.response?.data?.message;

        if (status === 404) {
          setstatusMsg(
            serverMsg ||
              "Payment session not found. If you were charged, contact support with your session id.",
          );
        } else if (status === 400) {
          setstatusMsg(
            serverMsg || "Payment not completed or invalid request.",
          );
        } else {
          setstatusMsg(
            serverMsg ||
              "There was an error confirming your payment. If you were charged, please contact support.",
          );
        }
      }
    };
    verifyPayments();
    return () => {
      canceled = true;
    };
  }, [search, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center text-right p-4">
      <div className="text-center max-w-lg">
        <p className="mb-2">{statusMsg}</p>
        <p className="text-sm opacity-70">
          If this pages show's "session not found", try copying the `session_id`
          from your browser URL and verify it with your backend logic or contact
          support.
        </p>
      </div>
    </div>
  );
};

export default VerifyPayments;
