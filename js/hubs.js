// hubs.js — 허브별 설정 (포트, 클래스, 연결 방식, 지원 기능)

export const HUBS = {
  prime: {
    label: 'SPIKE Prime',
    cls: 'PrimeHub',
    devices: 'pybricks.pupdevices',
    transport: ['ble', 'usb'],
    motorPorts: ['A', 'B', 'C', 'D', 'E', 'F'],
    sensorPorts: ['A', 'B', 'C', 'D', 'E', 'F'],
    sensors: ['color', 'ultrasonic', 'force'],
    display: 'matrix',
    imu: true,
    imuHeading: true,
    speaker: true,
    buttons: [['왼쪽', 'LEFT'], ['오른쪽', 'RIGHT'], ['블루투스', 'BLUETOOTH']],
    xbox: true,
    lpf2: true,
  },
  essential: {
    label: 'SPIKE Essential',
    cls: 'EssentialHub',
    devices: 'pybricks.pupdevices',
    transport: ['ble', 'usb'],
    motorPorts: ['A', 'B'],
    sensorPorts: ['A', 'B'],
    sensors: ['color', 'ultrasonic', 'force'],
    display: null,
    imu: true,
    imuHeading: true,
    speaker: false,
    buttons: [],
    xbox: true,
    lpf2: true,
  },
  ev3: {
    label: 'EV3',
    cls: 'EV3Brick',
    devices: 'pybricks.ev3devices',
    transport: ['usb'],
    motorPorts: ['A', 'B', 'C', 'D'],
    sensorPorts: ['S1', 'S2', 'S3', 'S4'],
    sensors: ['ev3color', 'ev3ultrasonic', 'touch', 'gyro'],
    display: 'screen',
    imu: false,
    imuHeading: false,
    speaker: true,
    buttons: [['왼쪽', 'LEFT'], ['오른쪽', 'RIGHT'], ['위', 'UP'], ['아래', 'DOWN']],
    xbox: false,
    lpf2: false,
  },
  // LEGO BOOST Move Hub (Pybricks MoveHub). 포트 A·B = 허브 안의 모터, C·D = 바깥 포트.
  // 화면·스피커 없음, IMU 는 기울기·가속도만 (방향 heading·자이로 없음), 센서는 BOOST 색·거리 센서.
  boost: {
    label: 'LEGO BOOST (Move Hub)',
    cls: 'MoveHub',
    devices: 'pybricks.pupdevices',
    transport: ['ble'],
    motorPorts: ['A', 'B', 'C', 'D'],
    sensorPorts: ['C', 'D'],
    sensors: ['boost'],
    display: null,
    imu: true,
    imuHeading: false,
    speaker: false,
    buttons: [['가운데', 'CENTER']],
    xbox: false,
    lpf2: false,
    noLink: true, // Move Hub 펌웨어에는 usys/uselect(stdin) 가 없어 rm_link(AI 카메라·웹 게임패드)를 실행할 수 없음 → 보내기 전에 막고 안내
  },
};

let current = 'prime';

export function getHubKey() {
  return current;
}
export function setHubKey(k) {
  if (HUBS[k]) current = k;
}
export function hub() {
  return HUBS[current];
}
