#include <Servo.h>

Servo thumb, indexFinger, middleFinger, ringFinger, pinkyFinger;

void setup() {
  thumb.attach(3);
  indexFinger.attach(5);
  middleFinger.attach(6);
  ringFinger.attach(9);
  pinkyFinger.attach(10);

  thumb.write(180);
  indexFinger.write(180);
  middleFinger.write(180);
  ringFinger.write(180);
  pinkyFinger.write(180);
}

void loop() {
}
