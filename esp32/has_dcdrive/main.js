import * as wire from "Wire";
import * as mqtt from "Mqtt";
import * as lcd from "Lcd";

const topic = "test";
const mqtt_host = "【MQTTブローカのホスト名】";
const mqtt_port = 1883;

function setup(){
	lcd.clear();

	wire.begin(21, 22);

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

function writeSpeedRight(val){
	var value = Math.floor(val * 90 + 90);
	wire.beginTransmission(0x5D);
	wire.write(0x10);
	wire.write(value);
	wire.endTransmission();	
}

function writeSpeedLeft(val){
	var value = Math.floor(-val * 90 + 90);
	wire.beginTransmission(0x5D);
	wire.write(0x11);
	wire.write(value);
	wire.endTransmission();	
}

function loop(){
	esp32.update();
}
