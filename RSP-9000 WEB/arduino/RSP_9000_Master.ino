#include <Servo.h>

Servo thumb;
Servo indexFinger;
Servo middleFinger;
Servo ringFinger;
Servo pinkyFinger;

const int PIN_THUMB  = 3;
const int PIN_INDEX  = 5;
const int PIN_MIDDLE = 6;
const int PIN_RING   = 9;
const int PIN_PINKY  = 10;

const int OPEN = 0;
const int CLOSED = 180;

void setup() {
  Serial.begin(115200);
  
  thumb.attach(PIN_THUMB);
  indexFinger.attach(PIN_INDEX);
  middleFinger.attach(PIN_MIDDLE);
  ringFinger.attach(PIN_RING);
  pinkyFinger.attach(PIN_PINKY);

  setFingers(OPEN, OPEN, OPEN, OPEN, OPEN);
  Serial.println("RSP-9000 ONLINE");
}

void setFingers(int t, int i, int m, int r, int p) {
  thumb.write(constrain(t, 0, 180));
  indexFinger.write(constrain(i, 0, 180));
  middleFinger.write(constrain(m, 0, 180));
  ringFinger.write(constrain(r, 0, 180));
  pinkyFinger.write(constrain(p, 0, 180));
}

void loop() {
  if (Serial.available() > 0) {
    String cmd = Serial.readStringUntil('\n');
    cmd.trim();

    if (cmd == "ROCK" || cmd == "0") {
      setFingers(CLOSED, CLOSED, CLOSED, CLOSED, CLOSED);
    } 
    else if (cmd == "PAPER" || cmd == "5") {
      setFingers(OPEN, OPEN, OPEN, OPEN, OPEN);
    } 
    else if (cmd == "SCISSORS" || cmd == "2") {
      setFingers(CLOSED, OPEN, OPEN, CLOSED, CLOSED);
    }
    else if (cmd == "1") {
      setFingers(CLOSED, OPEN, CLOSED, CLOSED, CLOSED);
    }
    else if (cmd == "3") {
      setFingers(CLOSED, OPEN, OPEN, OPEN, CLOSED);
    }
    else if (cmd == "4") {
      setFingers(CLOSED, OPEN, OPEN, OPEN, OPEN);
    }
    else if (cmd == "6") {
      setFingers(OPEN, CLOSED, CLOSED, CLOSED, CLOSED);
    }
    else if (cmd.startsWith("C:")) {
      String vals = cmd.substring(2);
      int angles[5] = {0, 0, 0, 0, 0};
      int idx = 0;
      int start = 0;
      for (int j = 0; j < vals.length() && idx < 5; j++) {
        if (vals.charAt(j) == ',') {
          angles[idx++] = vals.substring(start, j).toInt();
          start = j + 1;
        }
      }
      if (idx < 5) {
        angles[idx] = vals.substring(start).toInt();
      }
      setFingers(angles[0], angles[1], angles[2], angles[3], angles[4]);
    }
  }
}
