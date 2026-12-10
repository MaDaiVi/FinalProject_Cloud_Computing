
import random
import time
import signal
import sys

from pathlib import Path
from mqtt_client import IoTShadowClient


# Thư mục gốc dự án
PROJECT_ROOT = Path(__file__).resolve().parent.parent
CERTIFICATE_ROOT = PROJECT_ROOT / "certificates"

# Cấu hình 4 thiết bị
DEVICES = {
    "Classroom-Light-01": {
        "type": "light",
        "initial_state": {
            "power": "OFF",
            "brightness": 0
        }
    },
    "Classroom-AC-01": {
        "type": "air_conditioner",
        "initial_state": {
            "power": "OFF",
            "temperature": 26,
            "mode": "cool"
        }
    },
    "Classroom-Temperature-01": {
        "type": "temperature_sensor"
    },
    "Classroom-Humidity-01": {
        "type": "humidity_sensor"
    }
}

clients = {}
running = True


def handle_delta(device_name, device_type, desired):
    """Xử lý lệnh điều khiển từ AWS Device Shadow."""

    print(f"\n[{device_name}] Nhận lệnh điều khiển: {desired}")

    if device_type == "light":
        reported = {}

        if "power" in desired:
            reported["power"] = desired["power"]

        if "brightness" in desired:
            reported["brightness"] = desired["brightness"]

        if reported:
            clients[device_name].publish_reported(reported)

    elif device_type == "air_conditioner":
        reported = {}

        for key in ["power", "temperature", "mode"]:
            if key in desired:
                reported[key] = desired[key]

        if reported:
            clients[device_name].publish_reported(reported)


def create_client(device_name, config):
    """Tạo MQTT client riêng cho từng thiết bị."""

    cert_dir = CERTIFICATE_ROOT / device_name

    certificate_path = cert_dir / "device-certificate.pem.crt"
    private_key_path = cert_dir / "private.pem.key"
    root_ca_path = cert_dir / "AmazonRootCA1.pem"

    for file_path in [certificate_path, private_key_path, root_ca_path]:
        if not file_path.exists():
            raise FileNotFoundError(
                f"Không tìm thấy file chứng chỉ: {file_path}"
            )

    callback = lambda desired: handle_delta(
        device_name,
        config["type"],
        desired
    )

    client = IoTShadowClient(
        thing_name=device_name,
        certificate_path=str(certificate_path),
        private_key_path=str(private_key_path),
        root_ca_path=str(root_ca_path),
        on_delta=callback
    )

    clients[device_name] = client
    return client


def simulate_temperature():
    """Tạo dữ liệu nhiệt độ giả lập."""

    return {
        "temperature": round(random.uniform(25.0, 32.0), 1)
    }


def simulate_humidity():
    """Tạo dữ liệu độ ẩm giả lập."""

    return {
        "humidity": round(random.uniform(50.0, 80.0), 1)
    }


def shutdown(signal_number=None, frame=None):
    global running

    if not running:
        return

    running = False
    print("\nĐang ngắt kết nối các thiết bị...")

    for client in clients.values():
        client.disconnect()

    print("Đã dừng chương trình.")
    sys.exit(0)


def main():
    print("======================================")
    print(" CLASSROOM DIGITAL TWIN SIMULATOR")
    print("======================================")

    signal.signal(signal.SIGINT, shutdown)

    # Kết nối lần lượt 4 thiết bị
    for device_name, config in DEVICES.items():
        client = create_client(device_name, config)
        client.connect()
        time.sleep(1)

    # Chờ MQTT kết nối và đăng ký topic
    time.sleep(3)

    # Yêu cầu trạng thái Shadow hiện tại
    for client in clients.values():
        client.request_shadow()

    print("\nĐã khởi động mô phỏng 4 thiết bị.")
    print("Nhấn Ctrl + C để dừng.\n")

    while running:
        # Cảm biến nhiệt độ
        temperature = simulate_temperature()
        clients["Classroom-Temperature-01"].publish_reported(
            temperature
        )

        # Cảm biến độ ẩm
        humidity = simulate_humidity()
        clients["Classroom-Humidity-01"].publish_reported(
            humidity
        )

        print(
            f"[SENSOR] Nhiệt độ: {temperature['temperature']} °C | "
            f"Độ ẩm: {humidity['humidity']} %"
        )

        # Gửi dữ liệu cảm biến mỗi 30 giây
        time.sleep(30)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        shutdown()
    except Exception as error:
        print(f"\nLỗi chương trình: {error}")
        shutdown()
