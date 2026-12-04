
from flask import Flask, render_template, jsonify
from scapy.all import sniff, IP, TCP, UDP
import psutil
import threading
import time

app = Flask(__name__)

stats = {
    "packets": 0,
    "data": 0,
    "tcp": 0,
    "udp": 0,
    "other": 0,
    "recent": []
}

lock = threading.Lock()
previous_bytes_sent = psutil.net_io_counters().bytes_sent
previous_bytes_recv = psutil.net_io_counters().bytes_recv

upload_speed = 0
download_speed = 0

last_update_time = time.time()
def update_network_speed():

    global previous_bytes_sent
    global previous_bytes_recv
    global upload_speed
    global download_speed
    global last_update_time

    current_stats = psutil.net_io_counters()

    current_time = time.time()
    time_difference = current_time - last_update_time

    if time_difference > 0:

        upload_speed = (
            current_stats.bytes_sent - previous_bytes_sent
        ) / time_difference / 1024

        download_speed = (
            current_stats.bytes_recv - previous_bytes_recv
        ) / time_difference / 1024

    previous_bytes_sent = current_stats.bytes_sent
    previous_bytes_recv = current_stats.bytes_recv

    last_update_time = current_time

monitoring = False
capture_thread = None
stop_event = threading.Event()

INTERFACE = r"\Device\NPF_{5BC9FA95-8F35-4C26-A872-573E21CE4C3C}"


def analyze_packet(packet):

    if IP not in packet:
        return

    source = packet[IP].src
    destination = packet[IP].dst
    size = len(packet)

    if TCP in packet:
        protocol = "TCP"
    elif UDP in packet:
        protocol = "UDP"
    else:
        protocol = "Other"

    with lock:

        stats["packets"] += 1
        stats["data"] += size

        if protocol == "TCP":
            stats["tcp"] += 1
        elif protocol == "UDP":
            stats["udp"] += 1
        else:
            stats["other"] += 1

        stats["recent"].insert(0, {
            "source": source,
            "destination": destination,
            "protocol": protocol,
            "size": size
        })

        stats["recent"] = stats["recent"][:10]


def start_capture():

    global monitoring

    try:

        sniff(
            iface=INTERFACE,
            prn=analyze_packet,
            store=False,
            stop_filter=lambda packet: stop_event.is_set()
        )

    except Exception as error:
        print("Packet capture error:", error)

    finally:
        monitoring = False


def start_monitoring():

    global monitoring, capture_thread

    if monitoring:
        return

    stop_event.clear()
    monitoring = True

    capture_thread = threading.Thread(
        target=start_capture,
        daemon=True
    )

    capture_thread.start()


def stop_monitoring():

    global monitoring

    stop_event.set()
    monitoring = False


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/stats")
def get_stats():

    with lock:
        return jsonify(stats)


@app.route("/api/speed")
def get_speed():
        print("SPEED ROUTE REACHED")

    update_network_speed()

    return jsonify({
        "upload": round(upload_speed, 2),
        "download": round(download_speed, 2)
    })


@app.route("/api/start", methods=["POST"])
def start_api():

    start_monitoring()

    return jsonify({
        "status": "started",
        "monitoring": monitoring
    })


@app.route("/api/stop", methods=["POST"])
def stop_api():

    stop_monitoring()

    return jsonify({
        "status": "stopped",
        "monitoring": monitoring
    })


@app.route("/api/status")
def get_status():

    return jsonify({
        "monitoring": monitoring
    })

print(app.url_map)
if __name__ == "__main__":

    start_monitoring()

    app.run(
        debug=True,
        use_reloader=False
    )
