
let previousPackets = null;

const labels = [];
const trafficData = [];

let trafficChart = null;
let protocolChart = null;


// CREATE LIVE NETWORK TRAFFIC CHART

function createTrafficChart() {

    const ctx = document.getElementById("trafficChart");

    trafficChart = new Chart(ctx, {

        type: "line",

        data: {
            labels: labels,

            datasets: [{
                label: "Packets per Second",
                data: trafficData,
                borderColor: "#38bdf8",
                backgroundColor: "rgba(56, 189, 248, 0.15)",
                borderWidth: 2,
                fill: true,
                tension: 0.3
            }]
        },

        options: {

            responsive: true,

            // Keeps the chart within its card
            maintainAspectRatio: false,

            animation: false,

            scales: {

                x: {
                    title: {
                        display: true,
                        text: "Time"
                    }
                },

                y: {
                    beginAtZero: true,

                    title: {
                        display: true,
                        text: "Packets per Second"
                    }
                }
            }
        }
    });
}


// CREATE PROTOCOL DISTRIBUTION CHART

function createProtocolChart() {

    const ctx = document.getElementById("protocolChart");

    protocolChart = new Chart(ctx, {

        type: "doughnut",

        data: {

            labels: ["TCP", "UDP", "Other"],

            datasets: [{

                label: "Packet Count",

                data: [0, 0, 0],

                backgroundColor: [
                    "#38bdf8",
                    "#a78bfa",
                    "#fbbf24"
                ],

                borderWidth: 1
            }]
        },

        options: {

            responsive: true,

            // Keeps the chart within its card
            maintainAspectRatio: false,

            plugins: {

                legend: {
                    position: "bottom"
                },

                title: {
                    display: true,
                    text: "Network Protocol Distribution"
                }
            }
        }
    });
}


// UPDATE DASHBOARD

async function updateDashboard() {

    try {

        const response = await fetch("/api/stats");

        if (!response.ok) {
            throw new Error("Unable to fetch network statistics");
        }

        const data = await response.json();

        document.getElementById("packets").textContent =
            data.packets;

        document.getElementById("data").textContent =
            (data.data / 1024).toFixed(2) + " KB";

        document.getElementById("tcp").textContent =
            data.tcp;

        document.getElementById("udp").textContent =
            data.udp;

        document.getElementById("other").textContent =
            data.other;


        // CALCULATE PACKETS PER SECOND

        let packetsPerSecond = 0;

        if (previousPackets !== null) {

            packetsPerSecond = Math.max(
                0,
                data.packets - previousPackets
            );
        }

        previousPackets = data.packets;


        // UPDATE TRAFFIC CHART

        const currentTime = new Date().toLocaleTimeString();

        labels.push(currentTime);
        trafficData.push(packetsPerSecond);

        if (labels.length > 20) {

            labels.shift();
            trafficData.shift();
        }

        trafficChart.update();


        // UPDATE PROTOCOL CHART

        protocolChart.data.datasets[0].data = [
            data.tcp,
            data.udp,
            data.other
        ];

        protocolChart.update();


        // UPDATE RECENT ACTIVITY TABLE

        const table = document.getElementById("activity");

        table.innerHTML = `
            <tr>
                <th>Source IP</th>
                <th>Destination IP</th>
                <th>Protocol</th>
                <th>Packet Size</th>
            </tr>
        `;

        data.recent.forEach(packet => {

            const row = document.createElement("tr");

            [
                packet.source,
                packet.destination,
                packet.protocol,
                packet.size + " bytes"

            ].forEach(value => {

                const cell = document.createElement("td");

                cell.textContent = value;

                row.appendChild(cell);
            });

            table.appendChild(row);
        });

    }

    catch (error) {

        console.error("Dashboard update failed:", error);
    }
}


// UPDATE MONITORING BUTTON APPEARANCE

function updateMonitoringButtons(isActive) {

    const startBtn = document.getElementById("startBtn");
    const stopBtn = document.getElementById("stopBtn");

    startBtn.disabled = isActive;
    stopBtn.disabled = !isActive;
}


// START PACKET MONITORING

async function startMonitoring() {

    try {

        const response = await fetch("/api/start", {
            method: "POST"
        });

        if (!response.ok) {
            throw new Error("Unable to start monitoring");
        }

        const result = await response.json();

        const status = document.getElementById("monitorStatus");

        status.textContent = "● Monitoring Active";
        status.style.color = "#22c55e";

        updateMonitoringButtons(result.monitoring);
    }

    catch (error) {

        console.error("Start monitoring failed:", error);
    }
}


// STOP PACKET MONITORING

async function stopMonitoring() {

    try {

        const response = await fetch("/api/stop", {
            method: "POST"
        });

        if (!response.ok) {
            throw new Error("Unable to stop monitoring");
        }

        const result = await response.json();

        const status = document.getElementById("monitorStatus");

        status.textContent = "● Monitoring Inactive";
        status.style.color = "#f87171";

        updateMonitoringButtons(result.monitoring);
    }

    catch (error) {

        console.error("Stop monitoring failed:", error);
    }
}


// CHECK MONITORING STATUS

async function checkMonitoringStatus() {

    try {

        const response = await fetch("/api/status");

        if (!response.ok) {
            throw new Error("Status check failed");
        }

        const result = await response.json();

        const status = document.getElementById("monitorStatus");

        if (result.monitoring) {

            status.textContent = "● Monitoring Active";
            status.style.color = "#22c55e";
        }

        else {

            status.textContent = "● Monitoring Inactive";
            status.style.color = "#f87171";
        }

        updateMonitoringButtons(result.monitoring);
    }

    catch (error) {

        console.error("Status check failed:", error);
    }
}


// UPDATE DOWNLOAD AND UPLOAD SPEED

async function updateNetworkSpeed() {

    try {

        const response = await fetch("/api/speed");

        if (!response.ok) {
            throw new Error("Unable to fetch network speed");
        }

        const result = await response.json();

        document.getElementById("downloadSpeed").textContent =
            result.download.toFixed(2) + " KB/s";

        document.getElementById("uploadSpeed").textContent =
            result.upload.toFixed(2) + " KB/s";
    }

    catch (error) {

        console.error("Network speed update failed:", error);
    }
}


// INITIALIZE DASHBOARD

createTrafficChart();

createProtocolChart();

checkMonitoringStatus();

updateDashboard();

updateNetworkSpeed();


// AUTOMATIC REFRESH

setInterval(updateDashboard, 1000);

setInterval(updateNetworkSpeed, 1000);
