let riskChartInstance = null;
let gaugeChartInstance = null;

function renderRiskDistributionChart(normalCount, attentionCount, highCount) {
  const ctx = document.getElementById('riskDistributionChart');
  if (!ctx) return;

  if (riskChartInstance) {
    riskChartInstance.destroy();
  }

  riskChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Normal', 'Attention Required', 'High Risk'],
      datasets: [{
        data: [normalCount, attentionCount, highCount],
        backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
        borderWidth: 2,
        borderColor: '#ffffff'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: { font: { family: 'Inter', size: 12 } }
        }
      },
      cutout: '70%'
    }
  });
}

function renderGaugeChart(score) {
  const ctx = document.getElementById('gaugeChart');
  if (!ctx) return;

  if (gaugeChartInstance) {
    gaugeChartInstance.destroy();
  }

  // Determine color based on score
  let scoreColor = '#10b981'; // Green
  if (score < 60) {
    scoreColor = '#ef4444'; // Red
  } else if (score < 85) {
    scoreColor = '#f59e0b'; // Amber
  }

  gaugeChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Score', 'Remaining'],
      datasets: [{
        data: [score, 100 - score],
        backgroundColor: [scoreColor, '#e2e8f0'],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      rotation: -90,
      circumference: 180,
      plugins: {
        legend: { display: false },
        tooltip: { enabled: false }
      },
      cutout: '78%'
    }
  });
}
