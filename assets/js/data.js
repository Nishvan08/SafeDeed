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

  /* ---- dashboard: "My Verifications" ----------------------------- */
  const VERIFICATIONS = [
    { report_id: "SD-BLR-3204", plot: "Survey 32/4, Sadahalli, Bengaluru North", requested: "24 Aug 2026", status: "complete" },
    { report_id: "SD-BLR-4502", plot: "Survey 45/2, Sarjapura, Bengaluru Urban", requested: "26 Aug 2026", status: "complete" },
    { report_id: "SD-BLR-1204", plot: "Survey 12/4A, Kadugodi, Bengaluru Urban", requested: "28 Aug 2026", status: "complete" },
    { report_id: "SD-BLR-0088", plot: "Survey 88, Attibele, Bengaluru Urban", requested: "30 Aug 2026", status: "complete" },
    { report_id: "SD-KOL-1430", plot: "Survey 143, Mulbagal, Kolar", requested: "01 Sep 2026", status: "complete" },
    { report_id: "SD-RMN-1453", plot: "Survey 145/3, Harohalli, Bengaluru South", requested: "02 Sep 2026", status: "processing" }
  ];

  global.SAFEDEED_DATA = { PLOTS, VERIFICATIONS };
})(window);
