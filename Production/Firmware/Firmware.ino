
#include <Wire.h>
#include <Adafruit_PWMServoDriver.h>

Adafruit_PWMServoDriver pwm = Adafruit_PWMServoDriver(0x40);

#define SERVO_MIN 1200
#define SERVO_MAX 1800

#define THUMB 0
#define INDEX 1
#define MIDDLE 2
#define RING 3
#define LITTLE 4

void moveServo(int channel, int angle) {
  angle = constrain(angle, 0, 180);
  int pulse = map(angle, 0, 180, SERVO_MIN, SERVO_MAX);
  int ticks = pulse * 4096L * 50L / 1000000L;
  pwm.setPWM(channel, 0, ticks);
}

void rock() {
  moveServo(THUMB, 20);
  moveServo(INDEX, 20);
  moveServo(MIDDLE, 20);
  moveServo(RING, 20);
  moveServo(LITTLE, 20);
}

void paper() {
  moveServo(THUMB, 160);
  moveServo(INDEX, 160);
  moveServo(MIDDLE, 160);
  moveServo(RING, 160);
  moveServo(LITTLE, 160);
}

void scissors() {
  moveServo(THUMB, 20);
  moveServo(INDEX, 160);
  moveServo(MIDDLE, 160);
  moveServo(RING, 20);
  moveServo(LITTLE, 20);
}

void setup() {
  Serial.begin(9600);
  pwm.begin();
  pwm.setPWMFreq(50);
  delay(500);
  randomSeed(analogRead(A0));
  rock();
  Serial.println("RPS-9000 Ready!");
}

void loop() {
  int choice = random(0, 3);

  Serial.println("Rock Paper Scissors!");

  if (choice == 0) {
    Serial.println("ROCK");
    rock();
  } 
  else if (choice == 1) {
    Serial.println("PAPER");
    paper();
  } 
  else {
    Serial.println("SCISSORS");
    scissors();
  }

  delay(3000);
}
