# Seed Vault

My portfolio, as a walk into an Arctic seed vault at night: the snowfield under the aurora, the concrete entrance with its light-art panel, a tunnel lit by the golden angle, and a hall where each project is sealed in its own glowing case. Every seed in a vault is checked before it is stored; every project here ships with its tests in the open.

**Live:** https://mellohere09.github.io/seed-vault/

- **Everything is built from code.** Terrain from layered noise, a green and pink aurora that drifts and bursts in a sky shader, the entrance's light-art as instanced glass shards, snow as GPU particles, gold-lit racks of seed boxes as instanced meshes. No 3D models, no textures.
- **The tunnel is one formula.** Light *n* sits at angle *n* × 137.508° (the golden angle, the rule a sunflower uses to pack its seeds) a fixed step further in. The sunflower on the back wall is Vogel's model: seed *n* at radius √*n*, same angle.
- **Scroll drives the camera.** Two scrolls take you through the door, two more through the tunnel. Each project is drawn onto the front of its case; click a case (or its label) to fly to it.
- **It degrades gracefully.** Without WebGL, or with `?flat`, the page shows a still night sky and all the content. On phones the projects show as cards. Reduced-motion settings stop the drift and the snow.
- **No build step.** Plain HTML, CSS and ES modules, with Three.js r170 vendored in `vendor/three` (MIT).

```bash
python3 -m http.server 5173   # then open http://localhost:5173 (opening the file directly blocks the 3D)
```

Projects are listed in [`js/projects.js`](js/projects.js); a case shows numbers only once they are real.
