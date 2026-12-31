
import json
import boto3
from botocore.exceptions import ClientError

# AWS IoT Core endpoint của dự án
IOT_ENDPOINT = "https://a3cjm7eb71cw86-ats.iot.us-east-1.amazonaws.com"

# Kết nối IoT Data Plane
iot = boto3.client(
    "iot-data",
    region_name="us-east-1",
    endpoint_url=IOT_ENDPOINT
)

# Danh sách thiết bị được phép điều khiển
ALLOWED_DEVICES = [
    "Classroom-Light-01",
    "Classroom-AC-01",
    "Classroom-Temperature-01",
    "Classroom-Humidity-01"
]

SHADOW_NAME = "deviceState"


def response(status_code, body):
    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Headers": "Content-Type",
            "Access-Control-Allow-Methods": "GET, PUT, OPTIONS"
        },
        "body": json.dumps(body, ensure_ascii=False)
    }


def lambda_handler(event, context):
    try:
        method = event.get("httpMethod")

        # Hỗ trợ API Gateway HTTP API
        if not method:
            method = event.get("requestContext", {}).get(
                "http", {}
            ).get("method")

        if method == "OPTIONS":
            return response(200, {"message": "OK"})

        # Lấy deviceId từ path parameter
        path_parameters = event.get("pathParameters") or {}
        device_id = path_parameters.get("deviceId")

        if not device_id or device_id not in ALLOWED_DEVICES:
            return response(400, {
                "message": "Device ID không hợp lệ."
            })

        if method == "GET":
            result = iot.get_thing_shadow(
                thingName=device_id,
                shadowName=SHADOW_NAME
            )

            shadow = json.loads(result["payload"].read())

            return response(200, shadow)

        elif method == "PUT":
            body = event.get("body") or "{}"

            if event.get("isBase64Encoded"):
                import base64
                body = base64.b64decode(body).decode("utf-8")

            data = json.loads(body)

            if "state" not in data:
                return response(400, {
                    "message": "Thiếu trường state."
                })

            result = iot.update_thing_shadow(
                thingName=device_id,
                shadowName=SHADOW_NAME,
                payload=json.dumps(data).encode("utf-8")
            )

            updated_shadow = json.loads(
                result["payload"].read()
            )

            return response(200, updated_shadow)

        else:
            return response(405, {
                "message": "Method không được hỗ trợ."
            })

    except ClientError as error:
        print("AWS error:", str(error))
        return response(500, {
            "message": "Không thể thao tác với AWS IoT Shadow.",
            "error": error.response["Error"]["Code"]
        })

    except Exception as error:
        print("Unexpected error:", str(error))
        return response(500, {
            "message": "Internal server error."
        })
