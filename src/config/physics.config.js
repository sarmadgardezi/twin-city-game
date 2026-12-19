// Player rickshaw handling: a light three-wheeler (one steered wheel in front, two behind).
'use strict';
RD.PHYSICS = {
  step: 1 / 120, // fixed physics step; rendering interpolates
  rickshaw: {
    wheelbase: 1.89, rearAxle: .86, track: 1.1, cgHeight: .52, mass: 450,
    maxSpeed: 21, reverse: 4.2, accel: 3.6, brake: 7.2, handbrake: 8.5, jerk: 9, // m/s, m/s2, m/s3
    steerLow: 36, steerHigh: 4.2, steerFade: 8.5, // degrees of lock at rest and flat out; m/s where the lock has halved
    steerRate: 95, steerReturn: 130, // degrees per second towards and back from full lock
    maxLatAccel: 4.6, yawResponse: 9, gripFront: 9.5, slipRecover: 7, // anti-roll: lateral g is capped well under the ~10 m/s2 tipping point
    rollGain: .017, rollSpring: 70, rollDamp: 12, rollMax: .1, pitchGain: .007, pitchSpring: 60, pitchDamp: 11,
  },
};
