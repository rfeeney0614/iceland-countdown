import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

test("the map and traveler list render a crane only for Lachlan from Australia", async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: "custom" });
  try {
    const { TripMap, TravelerList } = await server.ssrLoadModule("/src/App.jsx");
    const travelers = [
      { id: 1, name: "Lachlan", city: "Melbourne, Victoria, Australia", latitude: -37.81, longitude: 144.96 },
      { id: 2, name: "Lachlan", city: "London, United Kingdom", latitude: 51.5, longitude: -0.12 },
      { id: 3, name: "Alex", city: "Sydney, New South Wales, Australia", latitude: -33.87, longitude: 151.21 },
    ];
    const html = renderToStaticMarkup(React.createElement(TripMap, { travelers, progress: 0.5 }));
    assert.equal((html.match(/aria-label="Construction crane"/g) || []).length, 1);
    assert.equal((html.match(/transform="rotate\(45\)"/g) || []).length, 2);
    const list = renderToStaticMarkup(React.createElement(TravelerList, { travelers, now: new Date("2027-01-01T00:00:00Z") }));
    assert.equal((list.match(/aria-label="Construction crane"/g) || []).length, 1);
    assert.equal((list.match(/class="lucide lucide-plane/g) || []).length, 2);
  } finally {
    await server.close();
  }
});
