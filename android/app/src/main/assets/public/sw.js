/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-cc1d1889'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.png",
    "revision": "22fa2315a72076aa1d895a834c315956"
  }, {
    "url": "pwa-512x512.png",
    "revision": "679947fefc3f8833ea944e12f02cfd98"
  }, {
    "url": "pwa-192x192.png",
    "revision": "788ceea6eb3fbf5305f7117f98cb1f16"
  }, {
    "url": "index.html",
    "revision": "ccfb349e692922406d3d757e21d1d996"
  }, {
    "url": "icon.svg",
    "revision": "d11618703de76524bd3143ccecf2d0af"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "f1f72218ace4cb2904af21f23efbce77"
  }, {
    "url": "assets/workbox-window.prod.es5-Bd17z0YL.js",
    "revision": null
  }, {
    "url": "assets/index-DjG_PA54.js",
    "revision": null
  }, {
    "url": "assets/index-B8NdHFO0.css",
    "revision": null
  }, {
    "url": "assets/glb/vehicles_fleet_10models.glb",
    "revision": null
  }, {
    "url": "assets/glb/kitchen_props.glb",
    "revision": null
  }, {
    "url": "assets/glb/board_tray_12x12.glb",
    "revision": null
  }, {
    "url": "assets/audio/lofi_chillhop_loop.mp3",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "f1f72218ace4cb2904af21f23efbce77"
  }, {
    "url": "icon.svg",
    "revision": "d11618703de76524bd3143ccecf2d0af"
  }, {
    "url": "pwa-192x192.png",
    "revision": "788ceea6eb3fbf5305f7117f98cb1f16"
  }, {
    "url": "pwa-512x512.png",
    "revision": "679947fefc3f8833ea944e12f02cfd98"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "22fa2315a72076aa1d895a834c315956"
  }, {
    "url": "manifest.webmanifest",
    "revision": "a9d308a52f7baee550caba5945cc5f4f"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html"), {
    denylist: [/^\/api\//, /^\/\.well-known\//]
  }));
  workbox.registerRoute(/^https:\/\/storage\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gcs-assets-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 20,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/\/api\/.*/i, new workbox.NetworkOnly(), 'GET');

}));
