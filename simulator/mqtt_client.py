
import json
import ssl

import paho.mqtt.client as mqtt


AWS_IOT_ENDPOINT = "a3cjm7eb71cw86-ats.iot.us-east-1.amazonaws.com"
AWS_IOT_PORT = 8883

SHADOW_NAME = "deviceState"


class IoTShadowClient:
    def __init__(
        self,
        thing_name: str,
        certificate_path: str,
        private_key_path: str,
        root_ca_path: str,
        on_delta=None,
    ):
        self.thing_name = thing_name
        self.on_delta = on_delta

        self.base_topic = (
            f"$aws/things/{thing_name}/shadow/name/{SHADOW_NAME}"
        )

        self._last_version = -1

        self.client = mqtt.Client(
            callback_api_version=mqtt.CallbackAPIVersion.VERSION2,
            client_id=thing_name,
            protocol=mqtt.MQTTv311,
        )

        self.client.tls_set(
            ca_certs=root_ca_path,
            certfile=certificate_path,
            keyfile=private_key_path,
            cert_reqs=ssl.CERT_REQUIRED,
            tls_version=ssl.PROTOCOL_TLS_CLIENT,
        )

        self.client.on_connect = self._on_connect
        self.client.on_subscribe = self._on_subscribe
        self.client.on_message = self._on_message
        self.client.on_disconnect = self._on_disconnect

    def _on_connect(self, client, userdata, flags, reason_code, properties):
        if reason_code.is_failure:
            print(
                f"[{self.thing_name}] Kết nối thất bại: {reason_code}"
            )
            return

        print(f"[{self.thing_name}] Đã kết nối AWS IoT Core!")

        self._last_version = -1

        topics = [
            (f"{self.base_topic}/update/delta", 1),
            (f"{self.base_topic}/update/accepted", 1),
            (f"{self.base_topic}/update/rejected", 1),
            (f"{self.base_topic}/get/accepted", 1),
            (f"{self.base_topic}/get/rejected", 1),
        ]

        client.subscribe(topics)

        print(
            f"[{self.thing_name}] Đang đăng ký nhận Shadow topics..."
        )

    def _on_subscribe(
        self, client, userdata, mid, reason_code_list, properties
    ):
        if any(code.is_failure for code in reason_code_list):
            print(
                f"[{self.thing_name}] Đăng ký Shadow topics thất bại!"
            )
            return

        print(
            f"[{self.thing_name}] Đã đăng ký nhận Shadow topics!"
        )

        self.request_shadow()

    def _on_message(self, client, userdata, message):
        try:
            payload = json.loads(message.payload.decode("utf-8"))

            print(f"\n[{self.thing_name}] Nhận thông báo:")
            print(
                json.dumps(payload, indent=4, ensure_ascii=False)
            )

            if message.topic.endswith("/update/delta"):
                changes = payload.get("state", {})

            elif message.topic.endswith("/get/accepted"):
                changes = payload.get("state", {}).get("delta", {})

            else:
                return

            version = payload.get("version")

            if version is not None:
                if version <= self._last_version:
                    return

                self._last_version = version

            if changes and self.on_delta:
                self.on_delta(changes)

        except (json.JSONDecodeError, UnicodeDecodeError) as error:
            print(
                f"[{self.thing_name}] Lỗi đọc message: {error}"
            )

    def _on_disconnect(
        self, client, userdata, disconnect_flags,
        reason_code, properties
    ):
        print(
            f"[{self.thing_name}] Mất kết nối: {reason_code}"
        )

    def connect(self):
        print(
            f"[{self.thing_name}] Đang kết nối AWS IoT Core..."
        )

        self.client.connect(
            AWS_IOT_ENDPOINT,
            AWS_IOT_PORT,
            keepalive=60,
        )

        self.client.loop_start()

    def publish_reported(self, reported_state: dict):
        payload = {
            "state": {
                "reported": reported_state
            }
        }

        topic = f"{self.base_topic}/update"

        result = self.client.publish(
            topic,
            json.dumps(payload, ensure_ascii=False),
            qos=1,
        )

        if result.rc == mqtt.MQTT_ERR_SUCCESS:
            print(
                f"[{self.thing_name}] Đã gửi trạng thái reported."
            )
        else:
            print(
                f"[{self.thing_name}] Gửi trạng thái thất bại: "
                f"{result.rc}"
            )

    def request_shadow(self):
        topic = f"{self.base_topic}/get"

        self.client.publish(topic, "{}", qos=1)

        print(
            f"[{self.thing_name}] Đã yêu cầu trạng thái Shadow."
        )

    def disconnect(self):
        self.client.loop_stop()
        self.client.disconnect()

        print(
            f"[{self.thing_name}] Đã ngắt kết nối."
        )
