/* =====================================================================
   SafeDeed — mock data for the interactive demo
   SCOPE: Karnataka (launch state) — peri-urban Bengaluru belt.

   25 example plots covering real Karnataka failure modes. All names,
   survey numbers, cases and figures are FABRICATED. Nothing here is
   connected to Bhoomi, Kaveri, Dishaank, eCourts or any live system.

   `fallback: true` marks the handful of archetypes used to synthesise a
   report for typed-in input; the rest are browsable in the library.
   ===================================================================== */
(function (global) {

  const PLOTS = (global.SAFEDEED_RECORDS || {}).PLOTS || [];   // structured records live in records.js

  /* ---- impact metrics (illustrative — Karnataka pilot) ----------- */
  const IMPACT = {
    headline: [
      { value: "1,240", label: "Land Health Reports delivered in Karnataka" },
      { value: "5,600", label: "Landowners using the toolkit" },
      { value: "87", label: "Fraud attempts flagged before a sale closed" },
      { value: "210", label: "Disputes avoided before they started (est.)" }
    ],
    issues_by_type: [
      { label: "Mutation not done", value: 31 },
      { label: "Boundary / 11E mismatch", value: 24 },
      { label: "Granted-land / PTCL flag", value: 19 },
      { label: "Charge not cancelled", value: 15 },
      { label: "Heir not updated", value: 11 }
    ],
    reports_by_month: [
      { label: "Apr", value: 62 }, { label: "May", value: 88 }, { label: "Jun", value: 121 },
      { label: "Jul", value: 158 }, { label: "Aug", value: 214 }, { label: "Sep", value: 268 }
    ],
    risk_split: [
      { label: "Low risk", value: 55 },
      { label: "Medium risk", value: 30 },
      { label: "High risk", value: 15 }
    ]
  };

  /* ---- dashboard: "My Verifications" ----------------------------- */
  const VERIFICATIONS = [
    { report_id: "SD-BLR-3204", plot: "Survey 32/4, Sadahalli, Bengaluru North", requested: "24 Aug 2026", status: "complete" },
    { report_id: "SD-BLR-4502", plot: "Survey 45/2, Sarjapura, Bengaluru Urban", requested: "26 Aug 2026", status: "complete" },
    { report_id: "SD-BLR-1204", plot: "Survey 12/4A, Kadugodi, Bengaluru Urban", requested: "28 Aug 2026", status: "complete" },
    { report_id: "SD-BLR-0088", plot: "Survey 88, Attibele, Bengaluru Urban", requested: "30 Aug 2026", status: "complete" },
    { report_id: "SD-KOL-1430", plot: "Survey 143, Mulbagal, Kolar", requested: "01 Sep 2026", status: "complete" },
    { report_id: "SD-RMN-1453", plot: "Survey 145/3, Harohalli, Bengaluru South", requested: "02 Sep 2026", status: "processing" }
  ];

  global.SAFEDEED_DATA = { PLOTS, IMPACT, VERIFICATIONS };
})(window);
