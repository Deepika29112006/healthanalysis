// Main Single Page Application Controller
let currentAnalysisData = null;

function switchToTab(tabId) {
  // Hide all tab contents
  document.querySelectorAll(".tab-content").forEach((el) => {
    el.classList.remove("active");
  });

  // Remove active class from nav items
  document.querySelectorAll(".nav-item").forEach((el) => {
    el.classList.remove("active");
  });

  // Show target tab
  const targetTab = document.getElementById(tabId);
  if (targetTab) {
    targetTab.classList.add("active");
  }

  // Activate corresponding nav item
  const navItem = document.querySelector(`.nav-item[data-tab="${tabId}"]`);
  if (navItem) {
    navItem.classList.add("active");
  }

  // Update Page Title
  const heading = document.getElementById("page-heading");
  const subheading = document.getElementById("page-subheading");

  if (tabId === "dashboard-tab") {
    heading.innerText = "Healthcare Overview";
    subheading.innerText = "Intelligent Medical Parameter Parsing & Risk Classification";
    loadDashboardMetrics();
  } else if (tabId === "upload-tab") {
    heading.innerText = "Upload Medical Report";
    subheading.innerText = "Extract & analyze parameters from PDF and Image lab results";
  } else if (tabId === "analysis-tab") {
    heading.innerText = "Medical Report Analysis";
    subheading.innerText = "Detailed Clinical Values, AI Explanations & Risk Breakdown";
  } else if (tabId === "chat-tab") {
    heading.innerText = "AI Healthcare Assistant";
    subheading.innerText = "Ask questions based on your report data or general medical queries";
  } else if (tabId === "history-tab") {
    heading.innerText = "Report History";
    subheading.innerText = "View & manage previously analyzed medical reports";
    loadReportHistory();
  }
}

// Upload Form & Dropzone handling
document.addEventListener("DOMContentLoaded", () => {
  // Tab click listeners
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.addEventListener("click", () => {
      const tabId = item.getAttribute("data-tab");
      switchToTab(tabId);
    });
  });

  // File Dropzone setup
  const dropzone = document.getElementById("file-dropzone");
  const fileInput = document.getElementById("file-input");
  const fileNameDisplay = document.getElementById("file-chosen-name");

  if (dropzone && fileInput) {
    dropzone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropzone.classList.add("dragover");
    });

    dropzone.addEventListener("dragleave", () => {
      dropzone.classList.remove("dragover");
    });

    dropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzone.classList.remove("dragover");
      if (e.dataTransfer.files.length > 0) {
        fileInput.files = e.dataTransfer.files;
        fileNameDisplay.innerText = `Selected File: ${fileInput.files[0].name}`;
      }
    });

    fileInput.addEventListener("change", () => {
      if (fileInput.files.length > 0) {
        fileNameDisplay.innerText = `Selected File: ${fileInput.files[0].name}`;
      }
    });
  }

  // Upload Form Submission
  const uploadForm = document.getElementById("upload-form");
  if (uploadForm) {
    uploadForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      if (!fileInput.files || fileInput.files.length === 0) {
        alert("Please select a medical report file (PDF or Image) to analyze.");
        return;
      }

      const formData = new FormData();
      formData.append("file", fileInput.files[0]);
      formData.append("patient_name", document.getElementById("patient-name-input").value || "Anonymous Patient");
      formData.append("report_type", document.getElementById("report-type-input").value || "General Medical Report");

      const spinner = document.getElementById("upload-spinner");
      const statusMsg = document.getElementById("upload-status-msg");
      const submitBtn = document.getElementById("btn-submit-upload");

      spinner.style.display = "block";
      statusMsg.innerText = "Extracting text using OCR & parsing clinical parameters...";
      submitBtn.disabled = true;

      try {
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData
        });

        const data = await res.json();
        spinner.style.display = "none";
        submitBtn.disabled = false;

        if (res.ok && data.success) {
          statusMsg.innerText = "";
          renderReportAnalysis(data);
          switchToTab("analysis-tab");
        } else {
          statusMsg.innerText = `Upload Failed: ${data.detail || 'Could not analyze report'}`;
        }
      } catch (err) {
        console.error("Upload error:", err);
        spinner.style.display = "none";
        submitBtn.disabled = false;
        statusMsg.innerText = "An error occurred while connecting to the backend server.";
      }
    });
  }

  // Load initial Dashboard data
  loadDashboardMetrics();
});

// Load Quick Sample Report
async function loadQuickSample(sampleType) {
  const statusMsg = document.getElementById("upload-status-msg");
  switchToTab("analysis-tab");

  // Show placeholder loading
  const placeholder = document.getElementById("no-analysis-placeholder");
  placeholder.innerHTML = `
    <div class="spinner"></div>
    <h3>Loading Sample Report Analysis...</h3>
    <p style="color:var(--text-muted);">Parsing simulated medical report and generating AI insights...</p>
  `;

  try {
    const res = await fetch(`/api/sample-report/${sampleType}`, { method: "POST" });
    const data = await res.json();

    if (res.ok && data.success) {
      renderReportAnalysis(data);
    } else {
      alert("Error loading sample report.");
    }
  } catch (err) {
    console.error("Sample report error:", err);
    alert("Could not load sample report.");
  }
}

// Render Analysis Data on Analysis View
function renderReportAnalysis(data) {
  currentAnalysisData = data;

  // Set chat context to this report
  setChatReportContext(data.report_id, `${data.patient_name} - ${data.report_type}`);

  document.getElementById("no-analysis-placeholder").style.display = "none";
  document.getElementById("analysis-results-wrapper").style.display = "block";

  // Summary header
  document.getElementById("an-patient-name").innerText = data.patient_name || "Patient";
  document.getElementById("an-report-type").innerText = data.report_type || "Lab Report";
  document.getElementById("an-filename").innerText = `Report ID #${data.report_id} • AI Analyzed`;

  // Risk badge
  const riskBadge = document.getElementById("an-overall-risk");
  const risk = data.overall_risk || "Normal";
  riskBadge.innerText = risk.toUpperCase();
  riskBadge.className = "risk-badge";
  if (risk === "Normal") riskBadge.classList.add("normal");
  else if (risk === "Attention Required") riskBadge.classList.add("attention");
  else riskBadge.classList.add("high");

  // Health Score & Counts
  document.getElementById("an-health-score").innerHTML = `${data.health_score} <span style="font-size:1rem; font-weight:500;">/ 100</span>`;
  document.getElementById("an-param-count").innerText = Object.keys(data.extracted_params || {}).length;
  document.getElementById("an-attention-count").innerText = data.counts ? data.counts.attention : 0;
  document.getElementById("an-high-count").innerText = data.counts ? data.counts.high_risk : 0;

  // Render Gauge Chart
  renderGaugeChart(data.health_score);

  // Render Parameters Table
  const tableBody = document.getElementById("params-table-body");
  tableBody.innerHTML = "";

  const evaluations = data.evaluations || {};
  for (const [key, evalData] of Object.entries(evaluations)) {
    const tr = document.createElement("tr");

    let statusBadgeClass = "normal";
    if (evalData.status === "Attention Required") statusBadgeClass = "attention";
    else if (evalData.status === "High Risk") statusBadgeClass = "high";

    tr.innerHTML = `
      <td><strong>${evalData.name}</strong></td>
      <td><span style="font-weight:700; font-size:1rem; color:var(--primary);">${evalData.value}</span> ${evalData.unit}</td>
      <td>${evalData.normal_range} ${evalData.unit}</td>
      <td><span class="badge" style="background:#f1f5f9; color:#475569;">${evalData.category}</span></td>
      <td><span class="risk-badge ${statusBadgeClass}" style="font-size:0.75rem; padding:0.25rem 0.6rem;">${evalData.status}</span></td>
    `;
    tableBody.appendChild(tr);
  }

  // Render AI Insights Cards
  const insightsContainer = document.getElementById("insights-container");
  insightsContainer.innerHTML = "";

  const insights = data.ai_insights || [];
  insights.forEach((item) => {
    const card = document.createElement("div");
    let cardClass = "normal";
    if (item.status === "Attention Required") cardClass = "attention";
    else if (item.status === "High Risk") cardClass = "high";

    card.className = `insight-card ${cardClass}`;
    card.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <h3>${item.parameter_name}</h3>
        <span class="badge" style="background:#e0f2fe; color:#0369a1;">${item.value_display}</span>
      </div>
      
      <div class="insight-block">
        <span class="insight-label">Definition</span>
        <p>${item.simple_definition}</p>
      </div>

      <div class="insight-block">
        <span class="insight-label">Why it matters</span>
        <p>${item.why_it_matters}</p>
      </div>

      <div class="insight-block">
        <span class="insight-label">Clinical Finding & Assessment</span>
        <p style="font-weight:600; color:${cardClass === 'high' ? '#dc2626' : (cardClass === 'attention' ? '#d97706' : '#16a34a')};">
          ${item.clinical_finding}
        </p>
      </div>
    `;
    insightsContainer.appendChild(card);
  });

  // Render Preventive Tips
  const tipsList = document.getElementById("preventive-tips-list");
  tipsList.innerHTML = "";
  const tips = data.preventive_tips || [];
  tips.forEach((tip) => {
    const li = document.createElement("li");
    li.innerText = tip;
    tipsList.appendChild(li);
  });
}

// Open Chat tab for current report context
function openChatForCurrentReport() {
  switchToTab("chat-tab");
}

// Dashboard metrics loader
async function loadDashboardMetrics() {
  try {
    const res = await fetch("/api/reports");
    const data = await res.json();
    const reports = data.reports || [];

    document.getElementById("dash-total-reports").innerText = reports.length;

    let normalCnt = 0;
    let attentionCnt = 0;
    let highCnt = 0;

    reports.forEach((r) => {
      if (r.overall_risk === "Normal") normalCnt++;
      else if (r.overall_risk === "Attention Required") attentionCnt++;
      else if (r.overall_risk === "High Risk") highCnt++;
    });

    document.getElementById("dash-normal-reports").innerText = normalCnt;
    document.getElementById("dash-attention-reports").innerText = attentionCnt;
    document.getElementById("dash-high-reports").innerText = highCnt;

    renderRiskDistributionChart(normalCnt, attentionCnt, highCnt);

    // Recent list
    const recentContainer = document.getElementById("dash-recent-list");
    if (reports.length === 0) {
      recentContainer.innerHTML = `<p style="padding:1rem 0;">No medical reports uploaded yet. Try quick samples above!</p>`;
    } else {
      let html = `<table class="custom-table"><thead><tr><th>Patient</th><th>Type</th><th>Risk</th><th>Action</th></tr></thead><tbody>`;
      reports.slice(0, 5).forEach((r) => {
        let badgeClass = "normal";
        if (r.overall_risk === "Attention Required") badgeClass = "attention";
        else if (r.overall_risk === "High Risk") badgeClass = "high";

        html += `
          <tr>
            <td><strong>${r.patient_name}</strong></td>
            <td>${r.report_type}</td>
            <td><span class="risk-badge ${badgeClass}" style="font-size:0.7rem;">${r.overall_risk}</span></td>
            <td><button class="btn-secondary" style="font-size:0.75rem; padding:0.2rem 0.5rem;" onclick="viewReportDetail(${r.id})">View</button></td>
          </tr>
        `;
      });
      html += `</tbody></table>`;
      recentContainer.innerHTML = html;
    }
  } catch (err) {
    console.error("Error loading dashboard metrics:", err);
  }
}

// History loader
async function loadReportHistory() {
  try {
    const res = await fetch("/api/reports");
    const data = await res.json();
    const reports = data.reports || [];

    const tbody = document.getElementById("history-table-body");
    tbody.innerHTML = "";

    if (reports.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:2rem; color:var(--text-muted);">No reports stored in history yet.</td></tr>`;
      return;
    }

    reports.forEach((r) => {
      const tr = document.createElement("tr");
      let badgeClass = "normal";
      if (r.overall_risk === "Attention Required") badgeClass = "attention";
      else if (r.overall_risk === "High Risk") badgeClass = "high";

      tr.innerHTML = `
        <td>#${r.id}</td>
        <td><strong>${r.patient_name}</strong></td>
        <td>${r.report_type}</td>
        <td>${r.upload_date}</td>
        <td><span style="font-weight:700; color:var(--primary);">${r.health_score} / 100</span></td>
        <td><span class="risk-badge ${badgeClass}" style="font-size:0.75rem;">${r.overall_risk}</span></td>
        <td>
          <button class="btn-secondary" style="font-size:0.75rem; padding:0.25rem 0.5rem;" onclick="viewReportDetail(${r.id})">View Analysis</button>
          <button class="btn-secondary" style="font-size:0.75rem; padding:0.25rem 0.5rem; color:#dc2626;" onclick="deleteReportRecord(${r.id})"><i class="fa-solid fa-trash"></i></button>
        </td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error("Error loading report history:", err);
  }
}

// View individual report detail from history
async function viewReportDetail(reportId) {
  try {
    const res = await fetch(`/api/reports/${reportId}`);
    const report = await res.json();
    if (res.ok && report) {
      // Reconstruct risk analysis evaluations
      const evaluations = {};
      const params = report.extracted_params || {};

      for (const [k, v] of Object.entries(params)) {
        evaluations[k] = {
          name: v.name,
          value: v.value,
          unit: v.unit,
          normal_range: v.normal_range,
          category: v.category,
          status: report.overall_risk // fallback display status
        };
      }

      const formattedData = {
        report_id: report.id,
        patient_name: report.patient_name,
        report_type: report.report_type,
        overall_risk: report.overall_risk,
        health_score: report.health_score,
        extracted_params: params,
        evaluations: evaluations,
        ai_insights: report.ai_insights || [],
        preventive_tips: report.preventive_tips || []
      };

      renderReportAnalysis(formattedData);
      switchToTab("analysis-tab");
    }
  } catch (err) {
    console.error("Error fetching report detail:", err);
  }
}

// Delete report record
async function deleteReportRecord(reportId) {
  if (!confirm(`Are you sure you want to delete report #${reportId}?`)) return;

  try {
    const res = await fetch(`/api/reports/${reportId}`, { method: "DELETE" });
    if (res.ok) {
      loadReportHistory();
      loadDashboardMetrics();
    }
  } catch (err) {
    console.error("Delete report error:", err);
  }
}
