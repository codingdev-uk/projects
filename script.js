const ctx = document.getElementById('myChart');

new Chart(ctx, {
  type: 'bar', // Options: 'line', 'bar', 'pie', 'doughnut', 'scatter'
  data: {
    labels: ['January', 'February', 'March', 'April', 'May'],
    datasets: [{
      label: 'Monthly Sales (£)',
      data:,
      backgroundColor: 'rgba(54, 162, 235, 0.6)',
      borderColor: 'rgba(54, 162, 235, 1)',
      borderWidth: 1
    }]
  },
  options: {
    responsive: true,
    scales: {
      y: {
        beginAtZero: true
      }
    }
  }
});
