'use strict';

//const vConsole = new VConsole();
//const remoteConsole = new RemoteConsole("http://[remote server]/logio-post");
//window.datgui = new dat.GUI();

let client;
let latest = [NaN, NaN, NaN, NaN];
const THREASHOLD = 0.1;
var gamepad_found = false;

var vue_options = {
    el: "#top",
    mixins: [mixins_bootstrap],
    store: vue_store,
    router: vue_router,
    data: {
        mqtt_url: "ws://【MQTTブローカのホスト名】:1884",
        topic: "test",
        gamepad_id: "",
        mqtt_status: ""
    },
    computed: {
    },
    methods: {
        scan_gamepad: async function(){
            var gamepadList = navigator.getGamepads();
            for(let gamepad of gamepadList){
                if( gamepad ){
                    if( !gamepad_found ){
                        this.gamepad_id = gamepad.id;
                        gamepad_found = true;
                    }
                    if( isNaN(latest[0]) ||
                        Math.abs(latest[0] - gamepad.axes[0] ) >= THREASHOLD ||
                        Math.abs(latest[1] - gamepad.axes[1] ) >= THREASHOLD || 
                        Math.abs(latest[2] - gamepad.axes[2] ) >= THREASHOLD ||
                        Math.abs(latest[3] - gamepad.axes[3] ) >= THREASHOLD ){
                        client.publish(this.topic, JSON.stringify(gamepad.axes));
                    }
                    latest[0] = gamepad.axes[0];
                    latest[1] = gamepad.axes[1];
                    latest[2] = gamepad.axes[2];
                    latest[3] = gamepad.axes[3];
                }
            }
            requestAnimationFrame(this.scan_gamepad);
        },
        start: async function(){
            client = mqtt.connect(this.mqtt_url);
            client.on('connect', () =>{
                console.log("connected");
                this.mqtt_status = "connected";
            });
            client.on('disconnect', () =>{
                console.log("disconnected");
                this.mqtt_status = "disconnected";
            });
            requestAnimationFrame(this.scan_gamepad);
        },
    },
    created: function(){
    },
    mounted: function(){
        proc_load();
    }
};
vue_add_data(vue_options, { progress_title: '' }); // for progress-dialog
vue_add_global_components(components_bootstrap);
vue_add_global_components(components_utils);

/* add additional components */
  
window.vue = new Vue( vue_options );
