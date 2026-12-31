import json
import time
import boto3
from decimal import Decimal

# Kết nối DynamoDB
dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table("ClassroomSensorHistory")


def lambda_handler(event, context):
    print("Received event:", json.dumps(event))

    device_id = event.get("deviceId")
    temperature = event.get("temperature")
    humidity = event.get("humidity")

    # Bỏ qua nếu không có dữ liệu cảm biến
    if not device_id or (temperature is None and humidity is None):
        return {
            "statusCode": 200,
            "body": "No sensor data to save"
        }

    # Tạo bản ghi
    item = {
        "deviceId": device_id,
        "timestamp": int(time.time() * 1000)
    }

    if temperature is not None:
        item["temperature"] = Decimal(str(temperature))

    if humidity is not None:
        item["humidity"] = Decimal(str(humidity))

    # Lưu vào DynamoDB
    table.put_item(Item=item)

    print("Saved sensor data:", json.dumps({
        "deviceId": device_id,
        "temperature": temperature,
        "humidity": humidity
    }))

    return {
        "statusCode": 200,
        "body": "Sensor data saved successfully"
    }
