import { geoInterpolate } from "d3-geo";

export const DEPARTURE = new Date("2026-10-15T00:00:00Z");
export const ARRIVAL = new Date("2027-09-20T00:00:00Z");
export const DESTINATION = [-21.9426, 64.1466];

export function isCraneTraveler(traveler) {
  const country = traveler.city.split(",").at(-1).trim().toLowerCase();
  return traveler.name.trim().toLowerCase() === "lachlan" && country === "australia";
}

export function getProgress(now) {
  return Math.max(0, Math.min(1, (now - DEPARTURE) / (ARRIVAL - DEPARTURE)));
}

export function getCountdown(now) {
  const seconds = Math.max(0, Math.floor((ARRIVAL - now) / 1000));
  return {
    days: Math.floor(seconds / 86400),
    hours: Math.floor((seconds % 86400) / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60,
  };
}

export function planePosition(origin, progress) {
  return geoInterpolate(origin, DESTINATION)(Math.max(0, Math.min(1, progress)));
}
