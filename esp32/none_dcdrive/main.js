import * as ledc from "Ledc";
import * as mqtt from "Mqtt";
import * as lcd from "Lcd";

const mqtt_host = "【MQTTブローカのホスト名】";
const mqtt_port = 1883;
const topic = "test";
const PIN0 = 0;
const PIN1 = 26;

function writeSpeedRight(val){
	writeServoAngle(1, 90 + 90 * val);
}

function writeSpeedLeft(val){
	writeServoAngle(0, 90 + 90 * -val);
}

function writeServoAngle(channel, angle){
	var pulse = 500 + (angle * 2000) / 180;
	var maxDuty = (1 << 16) - 1;
	var duty = Math.floor((pulse * maxDuty) / 20000);
	ledc.write(channel, duty);
}

function setup(){
	lcd.clear();

	ledc.setup(0, 50, 16);
	ledc.attachPin(PIN0, 0);
	ledc.setup(1, 50, 16);
	ledc.attachPin(PIN1, 1);

	var ip = esp32.getIpAddress();
	mqtt.setServer(mqtt_host, mqtt_port);
	mqtt.connect(ip[0] + "." + ip[1] + "." + ip[2] + "." + ip[3]);

	mqtt.subscribe(topic, (e) =>{
		console.log(JSON.stringify(e));
		var axes = JSON.parse(e.payload);
		writeSpeedLeft(axes[1]);
		writeSpeedRight(axes[3]);	
	});

	console.log("setup finished");
	lcd.setCursor(0, 0);
	lcd.print("setup finished");
}

function loop(){
	esp32.update();
}
