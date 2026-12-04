# NetWatch – Live Network Traffic Analyzer

NetWatch is a Python-based network traffic monitoring application that captures and analyzes live network packets and displays network activity through an interactive web dashboard.

The project helps users understand network traffic, monitor data transfer speeds, and observe the distribution of different network protocols.

## Features

- **Live Packet Capture:** Captures network packets using Scapy.
- **Protocol Analysis:** Identifies TCP, UDP, and other IP packets.
- **Network Statistics:** Displays total packets and data transferred.
- **Download and Upload Speed:** Monitors network transfer speeds in KB/s.
- **Live Traffic Visualization:** Displays packet activity through a real-time line chart.
- **Protocol Distribution:** Shows TCP, UDP, and other packet counts using a doughnut chart.
- **Recent Network Activity:** Displays source IP, destination IP, protocol, and packet size.
- **Monitoring Controls:** Start and stop packet monitoring through the dashboard.


## Dashboard Preview

### Main Dashboard
![NetWatch Dashboard](screenshots/dashboard.png)

### Live Network Activity
![Network Activity](screenshots/dashboard-activity.png)

## Technologies Used

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| Flask | Web application framework |
| Scapy | Network packet capture and analysis |
| Psutil | Network speed monitoring |
| HTML | Dashboard structure |
| CSS | Dashboard styling |
| JavaScript | Dynamic dashboard updates |
| Chart.js | Network traffic charts |

## Project Structure

```text
NetWatch/
│
├── app.py
├── requirements.txt
├── .gitignore
├── README.md
│
├── static/
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── script.js
│
└── templates/
    └── index.html
```

## Installation and Setup

### 1. Install Python

Install Python 3.12 or a compatible Python 3 version.

### 2. Install Npcap

Install Npcap on Windows to enable packet capture using Scapy.

### 3. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 4. Open the Project Folder

```bash
cd NetWatch
```

### 5. Create a Virtual Environment

```bash
python -m venv venv
```

### 6. Activate the Virtual Environment

For Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

### 7. Install Dependencies

```bash
pip install -r requirements.txt
```

### 8. Run the Application

```bash
python app.py
```

### 9. Open the Dashboard

Open your browser and visit:

```text
http://127.0.0.1:5000
```

## Learning Outcomes

Through this project, I gained practical experience in:

- Python backend development.
- Network packet capture and analysis.
- Working with Flask APIs.
- Monitoring network statistics.
- Creating interactive web dashboards.
- Integrating frontend and backend technologies.

## Future Enhancements

- CSV report generation.
- Network interface selection.
- Packet filtering based on protocols.
- Improved network monitoring and reporting.

GitHub: https://github.com/mahiroopa
