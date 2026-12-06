/* =========================================================
   FINDORA — Advanced Readiness, Belonging Memory & Encrypted Vault
   ========================================================= */

(function () {
  "use strict";

  const LEGACY_STORAGE_KEY = "findora_app_state_v1";
  const VAULT_META_KEY = "findora_vault_meta_v2";
  const VAULT_DATA_KEY = "findora_vault_data_v2";
  const PBKDF2_ITERATIONS = 150000;
  const FALLBACK_ROUNDS = 6000;

  const CATEGORY_EMOJIS = ["🎒", "✈️", "🛍️", "✨", "💼", "🏋️", "📚", "🏡", "🚗", "🎧", "📷", "🏕️"];
  const ITEM_EMOJIS = ["🔑", "👛", "🔌", "🪪", "🎧", "🕶️", "💊", "⌚", "📱", "💻", "☂️", "📓", "💳", "📷"];
  const QUICK_LOCATIONS = [
    "Entryway Key Hook",
    "Study Desk",
    "Bedside Table",
    "Backpack Front Pocket",
    "Living Room Table",
    "Coat Pocket"
  ];
  const MEMORY_ZONES = ["Home", "Bag", "Work", "Lent", "Missing"];

  const SMART_TEMPLATES = [
    {
      id: "tpl-gym",
      name: "Gym & Fitness",
      icon: "🏋️",
      items: [
        { name: "Gym Access Card / QR", priority: "essential", note: "Front pouch" },
        { name: "Water Bottle", priority: "essential", note: "Filled before leaving" },
        { name: "Earbuds & Case", priority: "recommended", note: "Verify battery" },
        { name: "Microfiber Towel", priority: "recommended", note: "" },
        { name: "Locker Padlock", priority: "essential", note: "Combo or key" }
      ]
    },
    {
      id: "tpl-office",
      name: "Work / Office",
      icon: "💼",
      items: [
        { name: "Work Laptop & Sleeve", priority: "essential", note: "" },
        { name: "Office Keycard / Badge", priority: "essential", note: "Lanyard pocket" },
        { name: "Laptop Charger", priority: "essential", note: "Don't leave plugged in" },
        { name: "Notebook & Pen", priority: "recommended", note: "" },
        { name: "Glasses / Sunglasses", priority: "optional", note: "" }
      ]
    },
    {
      id: "tpl-flight",
      name: "Weekend Flight",
      icon: "🛫",
      items: [
        { name: "Passport / Gov ID", priority: "essential", note: "Inner zippered slot" },
        { name: "Boarding Pass / Wallet", priority: "essential", note: "" },
        { name: "Power Bank & Cable", priority: "essential", note: "Carry-on only" },
        { name: "Noise-Canceling Headphones", priority: "recommended", note: "" },
        { name: "Travel Meds & Lip Balm", priority: "optional", note: "Clear pouch" }
      ]
    },
    {
      id: "tpl-rain",
      name: "Rainy Day Commute",
      icon: "☔",
      items: [
        { name: "Compact Umbrella", priority: "essential", note: "Side bottle pocket" },
        { name: "Waterproof Phone Pouch", priority: "recommended", note: "" },
        { name: "Spare Socks / Jacket", priority: "optional", note: "" },
        { name: "House Keys", priority: "essential", note: "" }
      ]
    }
  ];

  const ICONS = {
    check:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    edit:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/></svg>',
    trash:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>',
    pin:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    warning:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    shieldCheck:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>',
    info:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
    history:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>',
    eye:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>'
  };

  /* =========================================================
     Pure-JS SHA-256 + WebCrypto Hybrid Security Engine
     ========================================================= */

  const hasWebCrypto = Boolean(
    typeof window !== "undefined" &&
      window.crypto &&
      window.crypto.subtle &&
      typeof window.crypto.getRandomValues === "function"
  );

  function randomBytes(length) {
    const arr = new Uint8Array(length);
    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      window.crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < length; i += 1) {
        arr[i] = Math.floor(Math.random() * 256);
      }
    }
    return arr;
  }

  function bytesToBase64(bytes) {
    let bin = "";
    for (let i = 0; i < bytes.length; i += 1) {
      bin += String.fromCharCode(bytes[i]);
    }
    return btoa(bin);
  }

  function base64ToBytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) {
      out[i] = bin.charCodeAt(i);
    }
    return out;
  }

  function bytesToHex(bytes) {
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }

  function utf8Encode(str) {
    return new TextEncoder().encode(str);
  }

  function utf8Decode(bytes) {
    return new TextDecoder().decode(bytes);
  }

  // Compact verified SHA-256 implementation for offline/file:// fallback
  function sha256Bytes(dataBytes) {
    const K = new Uint32Array([
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ]);
    const H = new Uint32Array([
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ]);

    const len = dataBytes.length;
    const bitLen = len * 8;
    const paddedLen = Math.ceil((len + 9) / 64) * 64;
    const padded = new Uint8Array(paddedLen);
    padded.set(dataBytes);
    padded[len] = 0x80;
    const view = new DataView(padded.buffer);
    view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
    view.setUint32(paddedLen - 4, bitLen >>> 0, false);

    const W = new Uint32Array(64);
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));

    for (let offset = 0; offset < paddedLen; offset += 64) {
      for (let i = 0; i < 16; i += 1) {
        W[i] = view.getUint32(offset + i * 4, false);
      }
      for (let i = 16; i < 64; i += 1) {
        const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
        const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
        W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
      }

      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i += 1) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const temp1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) >>> 0;

        h = g;
        g = f;
        f = e;
        e = (d + temp1) >>> 0;
        d = c;
        c = b;
        b = a;
        a = (temp1 + temp2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0;
      H[1] = (H[1] + b) >>> 0;
      H[2] = (H[2] + c) >>> 0;
      H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0;
      H[5] = (H[5] + f) >>> 0;
      H[6] = (H[6] + g) >>> 0;
      H[7] = (H[7] + h) >>> 0;
    }

    const out = new Uint8Array(32);
    const outView = new DataView(out.buffer);
    for (let i = 0; i < 8; i += 1) {
      outView.setUint32(i * 4, H[i], false);
    }
    return out;
  }

  function deriveFallbackKeyBytes(pin, saltBytes) {
    const pinBytes = utf8Encode(pin);
    let digestInput = new Uint8Array(pinBytes.length + saltBytes.length);
    digestInput.set(saltBytes);
    digestInput.set(pinBytes, saltBytes.length);
    let hash = sha256Bytes(digestInput);
    for (let i = 0; i < FALLBACK_ROUNDS; i += 1) {
      const roundInput = new Uint8Array(32 + saltBytes.length);
      roundInput.set(hash);
      roundInput.set(saltBytes, 32);
      hash = sha256Bytes(roundInput);
    }
    return hash;
  }

  function xorStreamCipher(dataBytes, keyBytes, ivBytes) {
    const out = new Uint8Array(dataBytes.length);
    let blockCounter = 0;
    for (let offset = 0; offset < dataBytes.length; offset += 32) {
      const counterBlock = new Uint8Array(keyBytes.length + ivBytes.length + 4);
      counterBlock.set(keyBytes);
      counterBlock.set(ivBytes, keyBytes.length);
      new DataView(counterBlock.buffer).setUint32(keyBytes.length + ivBytes.length, blockCounter, false);
      const keystream = sha256Bytes(counterBlock);
      const limit = Math.min(32, dataBytes.length - offset);
      for (let j = 0; j < limit; j += 1) {
        out[offset + j] = dataBytes[offset + j] ^ keystream[j];
      }
      blockCounter += 1;
    }
    return out;
  }

  function computeFallbackTag(keyBytes, ivBytes, cipherBytes) {
    const buf = new Uint8Array(keyBytes.length + ivBytes.length + cipherBytes.length);
    buf.set(keyBytes);
    buf.set(ivBytes, keyBytes.length);
    buf.set(cipherBytes, keyBytes.length + ivBytes.length);
    return bytesToHex(sha256Bytes(buf));
  }

  async function deriveVaultMaterial(pin, saltBase64, forceFallback = false) {
    const saltBytes = base64ToBytes(saltBase64);
    if (hasWebCrypto && !forceFallback) {
      const baseKey = await window.crypto.subtle.importKey(
        "raw",
        utf8Encode(pin),
        { name: "PBKDF2" },
        false,
        ["deriveBits", "deriveKey"]
      );
      const bits = await window.crypto.subtle.deriveBits(
        {
          name: "PBKDF2",
          salt: saltBytes,
          iterations: PBKDF2_ITERATIONS,
          hash: "SHA-256"
        },
        baseKey,
        512
      );
      const rawBytes = new Uint8Array(bits);
      const encKeyBytes = rawBytes.slice(0, 32);
      const verifierBytes = sha256Bytes(rawBytes.slice(32, 64));
      const aesKey = await window.crypto.subtle.importKey(
        "raw",
        encKeyBytes,
        { name: "AES-GCM" },
        false,
        ["encrypt", "decrypt"]
      );
      return {
        mode: "aes-gcm",
        aesKey,
        rawKeyBytes: encKeyBytes,
        verifierHex: bytesToHex(verifierBytes)
      };
    }

    const encKeyBytes = deriveFallbackKeyBytes(pin, saltBytes);
    const verifierInput = new Uint8Array(32 + 9);
    verifierInput.set(encKeyBytes);
    verifierInput.set(utf8Encode("verifier!"), 32);
    return {
      mode: "xor-sha256",
      aesKey: null,
      rawKeyBytes: encKeyBytes,
      verifierHex: bytesToHex(sha256Bytes(verifierInput))
    };
  }

  async function encryptPayload(plainObj, keyMaterial) {
    const plainBytes = utf8Encode(JSON.stringify(plainObj));
    const iv = randomBytes(12);
    if (keyMaterial.mode === "aes-gcm" && keyMaterial.aesKey) {
      const encryptedBuf = await window.crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        keyMaterial.aesKey,
        plainBytes
      );
      return {
        encrypted: true,
        mode: "aes-gcm",
        iv: bytesToBase64(iv),
        ciphertext: bytesToBase64(new Uint8Array(encryptedBuf))
      };
    }
    const cipherBytes = xorStreamCipher(plainBytes, keyMaterial.rawKeyBytes, iv);
    const tag = computeFallbackTag(keyMaterial.rawKeyBytes, iv, cipherBytes);
    return {
      encrypted: true,
      mode: "xor-sha256",
      iv: bytesToBase64(iv),
      ciphertext: bytesToBase64(cipherBytes),
      tag
    };
  }

  async function decryptPayload(envelope, keyMaterial) {
    const iv = base64ToBytes(envelope.iv);
    const cipherBytes = base64ToBytes(envelope.ciphertext);
    if (envelope.mode === "aes-gcm") {
      if (!keyMaterial.aesKey) {
        throw new Error("AES-GCM decryption requires WebCrypto context.");
      }
      const plainBuf = await window.crypto.subtle.decrypt(
        { name: "AES-GCM", iv },
        keyMaterial.aesKey,
        cipherBytes
      );
      return JSON.parse(utf8Decode(new Uint8Array(plainBuf)));
    }
    const expectedTag = computeFallbackTag(keyMaterial.rawKeyBytes, iv, cipherBytes);
    if (envelope.tag && envelope.tag !== expectedTag) {
      throw new Error("Integrity check failed.");
    }
    const plainBytes = xorStreamCipher(cipherBytes, keyMaterial.rawKeyBytes, iv);
    return JSON.parse(utf8Decode(plainBytes));
  }

  /* =========================================================
     Sanitization & Default State
     ========================================================= */

  function sanitizePlainObject(obj) {
    if (!obj || typeof obj !== "object") return obj;
    if (Array.isArray(obj)) return obj.map(sanitizePlainObject);
    const clean = {};
    for (const key of Object.keys(obj)) {
      if (key === "__proto__" || key === "constructor" || key === "prototype") continue;
      clean[key] = sanitizePlainObject(obj[key]);
    }
    return clean;
  }

  function getTodayDateString() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function createDefaultMeta() {
    return {
      vaultEnabled: false,
      cipherMode: hasWebCrypto ? "aes-gcm" : "xor-sha256",
      salt: "",
      verifierHex: "",
      autoLockMinutes: 5,
      lockOnHide: false,
      privacyMode: false,
      theme: "light",
      failedAttempts: 0,
      lockoutUntil: 0,
      auditLog: []
    };
  }

  function createDefaultState() {
    const now = Date.now();
    const today = getTodayDateString();
    return {
      activeView: "dashboard",
      activeCategoryId: "college",
      checklistFilter: "all",
      categories: [
        { id: "college", name: "College", icon: "🎒", isBuiltIn: true, autoResetDaily: false, lastResetDate: today },
        { id: "travel", name: "Travel", icon: "✈️", isBuiltIn: true, autoResetDaily: false, lastResetDate: today },
        { id: "shopping", name: "Shopping", icon: "🛍️", isBuiltIn: true, autoResetDaily: false, lastResetDate: today },
        { id: "custom", name: "Custom", icon: "✨", isBuiltIn: false, autoResetDaily: false, lastResetDate: today }
      ],
      checklistItems: [
        {
          id: "chk-1",
          categoryId: "college",
          name: "Student ID Card",
          note: "Check front zip pocket",
          priority: "essential",
          essential: true,
          checked: true
        },
        {
          id: "chk-2",
          categoryId: "college",
          name: "House Keys",
          note: "",
          priority: "essential",
          essential: true,
          checked: false
        },
        {
          id: "chk-3",
          categoryId: "college",
          name: "Phone Charger & Cable",
          note: "USB-C fast adapter",
          priority: "essential",
          essential: true,
          checked: false
        },
        {
          id: "chk-4",
          categoryId: "college",
          name: "Wallet",
          note: "",
          priority: "essential",
          essential: true,
          checked: true
        },
        {
          id: "chk-5",
          categoryId: "college",
          name: "Water Bottle",
          note: "Refill before leaving",
          priority: "recommended",
          essential: false,
          checked: false
        },
        {
          id: "chk-6",
          categoryId: "travel",
          name: "Passport / Gov ID",
          note: "Keep in travel pouch",
          priority: "essential",
          essential: true,
          checked: false
        },
        {
          id: "chk-7",
          categoryId: "travel",
          name: "Power Bank",
          note: "Verify full charge",
          priority: "essential",
          essential: true,
          checked: false
        },
        {
          id: "chk-8",
          categoryId: "travel",
          name: "Earphones",
          note: "",
          priority: "optional",
          essential: false,
          checked: true
        },
        {
          id: "chk-9",
          categoryId: "shopping",
          name: "Reusable Tote Bag",
          note: "",
          priority: "essential",
          essential: true,
          checked: false
        },
        {
          id: "chk-10",
          categoryId: "shopping",
          name: "Wallet & Cards",
          note: "",
          priority: "essential",
          essential: true,
          checked: false
        },
        {
          id: "chk-11",
          categoryId: "custom",
          name: "Umbrella",
          note: "Just in case of rain",
          priority: "recommended",
          essential: false,
          checked: false
        }
      ],
      memories: [
        {
          id: "mem-1",
          name: "House Keys",
          icon: "🔑",
          location: "Entryway Key Hook",
          zone: "Home",
          note: "Hanging on the left silver hook",
          sensitive: false,
          isMissing: false,
          updatedAt: new Date(now - 25 * 60 * 1000).toISOString(),
          history: [
            {
              location: "Coat Jacket Right Pocket",
              note: "Before hanging up",
              updatedAt: new Date(now - 4 * 60 * 60 * 1000).toISOString()
            }
          ]
        },
        {
          id: "mem-2",
          name: "Wallet",
          icon: "👛",
          location: "Study Desk Top Drawer",
          zone: "Home",
          note: "Black leather bifold",
          sensitive: true,
          isMissing: false,
          updatedAt: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
          history: []
        },
        {
          id: "mem-3",
          name: "Phone Charger",
          icon: "🔌",
          location: "Bedside Table Outlet",
          zone: "Home",
          note: "White braided cable plugged in",
          sensitive: false,
          isMissing: false,
          updatedAt: new Date(now - 5 * 60 * 60 * 1000).toISOString(),
          history: []
        },
        {
          id: "mem-4",
          name: "ID Card",
          icon: "🪪",
          location: "Backpack Front Pocket",
          zone: "Bag",
          note: "Inside blue lanyard sleeve",
          sensitive: false,
          isMissing: false,
          updatedAt: new Date(now - 18 * 60 * 60 * 1000).toISOString(),
          history: []
        }
      ],
      departureHistory: []
    };
  }

  function normalizeState(rawState) {
    const clean = sanitizePlainObject(rawState);
    const fallback = createDefaultState();
    if (!clean || !Array.isArray(clean.categories) || !Array.isArray(clean.checklistItems) || !Array.isArray(clean.memories)) {
      return fallback;
    }
    const today = getTodayDateString();
    const categories = clean.categories
      .filter((c) => c && typeof c.name === "string" && c.name.trim())
      .map((c) => ({
        id: String(c.id || generateId("cat")).slice(0, 64),
        name: String(c.name).trim().slice(0, 32),
        icon: String(c.icon || "📌").slice(0, 8),
        isBuiltIn: Boolean(c.isBuiltIn),
        autoResetDaily: Boolean(c.autoResetDaily),
        lastResetDate: typeof c.lastResetDate === "string" ? c.lastResetDate : today
      }));

    if (categories.length === 0) return fallback;
    const validCatIds = new Set(categories.map((c) => c.id));

    const checklistItems = clean.checklistItems
      .filter((i) => i && typeof i.name === "string" && i.name.trim() && validCatIds.has(i.categoryId))
      .map((i) => {
        const priority = ["essential", "recommended", "optional"].includes(i.priority)
          ? i.priority
          : i.essential
          ? "essential"
          : "optional";
        return {
          id: String(i.id || generateId("chk")).slice(0, 64),
          categoryId: i.categoryId,
          name: String(i.name).trim().slice(0, 80),
          note: String(i.note || "").trim().slice(0, 120),
          priority,
          essential: priority === "essential",
          checked: Boolean(i.checked)
        };
      });

    const memories = clean.memories
      .filter((m) => m && typeof m.name === "string" && m.name.trim())
      .map((m) => {
        const zone = MEMORY_ZONES.includes(m.zone) ? m.zone : m.isMissing ? "Missing" : "Home";
        const isMissing = Boolean(m.isMissing || zone === "Missing");
        const history = Array.isArray(m.history)
          ? m.history
              .filter((h) => h && typeof h.location === "string")
              .slice(0, 10)
              .map((h) => ({
                location: String(h.location).trim().slice(0, 90),
                note: String(h.note || "").trim().slice(0, 120),
                updatedAt: h.updatedAt || new Date().toISOString()
              }))
          : [];
        return {
          id: String(m.id || generateId("mem")).slice(0, 64),
          name: String(m.name).trim().slice(0, 60),
          icon: String(m.icon || "🔑").slice(0, 8),
          location: String(m.location || "Unspecified").trim().slice(0, 90),
          zone: isMissing ? "Missing" : zone,
          note: String(m.note || "").trim().slice(0, 120),
          sensitive: Boolean(m.sensitive),
          isMissing,
          updatedAt: m.updatedAt || new Date().toISOString(),
          history
        };
      });

    const departureHistory = Array.isArray(clean.departureHistory)
      ? clean.departureHistory.slice(0, 20).map((d) => ({
          id: String(d.id || generateId("dep")),
          categoryName: String(d.categoryName || "Trip").slice(0, 40),
          categoryIcon: String(d.categoryIcon || "✅").slice(0, 8),
          packedCount: Number(d.packedCount || 0),
          totalEssentials: Number(d.totalEssentials || 0),
          timestamp: d.timestamp || new Date().toISOString()
        }))
      : [];

    const activeCategoryId = validCatIds.has(clean.activeCategoryId) ? clean.activeCategoryId : categories[0].id;
    const activeView = ["dashboard", "checklist", "memory", "departure"].includes(clean.activeView)
      ? clean.activeView
      : "dashboard";
    const checklistFilter = ["all", "pending", "checked", "essential"].includes(clean.checklistFilter)
      ? clean.checklistFilter
      : "all";

    return {
      activeView,
      activeCategoryId,
      checklistFilter,
      categories,
      checklistItems,
      memories,
      departureHistory
    };
  }

  /* =========================================================
     Storage & Vault Persistence
     ========================================================= */

  function loadMeta() {
    try {
      const raw = localStorage.getItem(VAULT_META_KEY);
      if (!raw) return createDefaultMeta();
      const parsed = sanitizePlainObject(JSON.parse(raw));
      return {
        ...createDefaultMeta(),
        ...parsed,
        auditLog: Array.isArray(parsed.auditLog) ? parsed.auditLog.slice(0, 20) : []
      };
    } catch (err) {
      console.error("Failed to read vault meta:", err);
      return createDefaultMeta();
    }
  }

  function saveMeta() {
    try {
      localStorage.setItem(VAULT_META_KEY, JSON.stringify(vaultMeta));
    } catch (err) {
      console.error("Failed to write vault meta:", err);
    }
  }

  function appendAuditLog(action) {
    vaultMeta.auditLog.unshift({
      action,
      timestamp: new Date().toISOString()
    });
    vaultMeta.auditLog = vaultMeta.auditLog.slice(0, 20);
    saveMeta();
  }

  let vaultMeta = loadMeta();
  let state = null;
  let activeKeyMaterial = null;
  let memorySearchQuery = "";
  let memoryZoneFilter = "all";
  let revealedMemoryIds = new Set();
  let lastDeletedUndo = null;
  let autoLockTimerId = null;
  let isLocked = false;
  let saveQueue = Promise.resolve();

  function loadPlainOrLegacyState() {
    try {
      const rawVault = localStorage.getItem(VAULT_DATA_KEY);
      if (rawVault) {
        const env = JSON.parse(rawVault);
        if (env && env.encrypted === false && env.payload) {
          return normalizeState(env.payload);
        }
      }
      const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacyRaw) {
        const migrated = normalizeState(JSON.parse(legacyRaw));
        localStorage.setItem(VAULT_DATA_KEY, JSON.stringify({ encrypted: false, payload: migrated }));
        return migrated;
      }
    } catch (err) {
      console.error("Error reading local state:", err);
    }
    const seed = createDefaultState();
    localStorage.setItem(VAULT_DATA_KEY, JSON.stringify({ encrypted: false, payload: seed }));
    return seed;
  }

  function persistStateAsync() {
    if (!state || isLocked) return Promise.resolve();
    const snapshot = JSON.parse(JSON.stringify(state));
    saveQueue = saveQueue
      .then(async () => {
        if (vaultMeta.vaultEnabled && activeKeyMaterial) {
          const envelope = await encryptPayload(snapshot, activeKeyMaterial);
          localStorage.setItem(VAULT_DATA_KEY, JSON.stringify(envelope));
        } else if (!vaultMeta.vaultEnabled) {
          localStorage.setItem(VAULT_DATA_KEY, JSON.stringify({ encrypted: false, payload: snapshot }));
        }
      })
      .catch((err) => {
        console.error("Failed to save FINDORA vault:", err);
        showToast("Could not save encrypted state.", "warning");
      });
    return saveQueue;
  }

  function applyDailyAutoResets() {
    if (!state) return;
    const today = getTodayDateString();
    let changed = false;
    state.categories.forEach((cat) => {
      if (cat.autoResetDaily && cat.lastResetDate !== today) {
        state.checklistItems.forEach((item) => {
          if (item.categoryId === cat.id) item.checked = false;
        });
        cat.lastResetDate = today;
        changed = true;
      }
    });
    if (changed) {
      persistStateAsync();
    }
  }

  /* =========================================================
     Utilities
     ========================================================= */

  function generateId(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDateTime(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "Unknown time";
    return date.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit"
    });
  }

  function formatRelativeTime(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "";
    const diffMs = Date.now() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays}d ago`;
    return formatDateTime(isoString);
  }

  function toLocalDateTimeInputValue(isoString) {
    const date = isoString ? new Date(isoString) : new Date();
    if (Number.isNaN(date.getTime())) return "";
    const pad = (n) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
      date.getHours()
    )}:${pad(date.getMinutes())}`;
  }

  function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning! Ready to head out?";
    if (hour < 17) return "Good afternoon! Ready to head out?";
    return "Good evening! Heading out soon?";
  }

  function getActiveCategory() {
    if (!state) return null;
    return state.categories.find((cat) => cat.id === state.activeCategoryId) || state.categories[0];
  }

  function getCategoryItems(categoryId) {
    return state ? state.checklistItems.filter((item) => item.categoryId === categoryId) : [];
  }

  function getSortedMemories() {
    if (!state) return [];
    return [...state.memories].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  function findMatchingMemory(itemName) {
    const clean = itemName.toLowerCase().trim();
    if (!clean) return null;
    return (
      getSortedMemories().find((mem) => {
        const mName = mem.name.toLowerCase().trim();
        return clean.includes(mName) || mName.includes(clean);
      }) || null
    );
  }

  function commitState(render = true) {
    persistStateAsync();
    if (render && !isLocked && state) {
      renderAll();
    }
  }

  /* =========================================================
     Theme, Privacy Mode & Auto-Lock
     ========================================================= */

  function applyThemeAndPrivacy() {
    document.documentElement.setAttribute("data-theme", vaultMeta.theme === "dark" ? "dark" : "light");
    document.body.classList.toggle("privacy-mode", Boolean(vaultMeta.privacyMode));

    const themeBtn = document.getElementById("header-theme-btn");
    if (themeBtn) {
      const isDark = vaultMeta.theme === "dark";
      themeBtn.classList.toggle("active", isDark);
      themeBtn.setAttribute("aria-pressed", isDark ? "true" : "false");
    }

    const privacyBtn = document.getElementById("header-privacy-btn");
    if (privacyBtn) {
      const isPriv = Boolean(vaultMeta.privacyMode);
      privacyBtn.classList.toggle("active", isPriv);
      privacyBtn.setAttribute("aria-pressed", isPriv ? "true" : "false");
    }

    const secBtn = document.getElementById("header-security-btn");
    const secLabel = document.getElementById("header-security-label");
    const lockNowBtn = document.getElementById("header-lock-now-btn");
    if (secBtn && secLabel && lockNowBtn) {
      secBtn.classList.toggle("is-protected", vaultMeta.vaultEnabled);
      secLabel.textContent = vaultMeta.vaultEnabled ? "Protected" : "Vault";
      lockNowBtn.hidden = !vaultMeta.vaultEnabled;
    }

    const heroSecText = document.getElementById("hero-security-status-text");
    if (heroSecText) {
      const cipherLabel = vaultMeta.cipherMode === "aes-gcm" ? "AES-256-GCM" : "SHA-256 Cipher";
      heroSecText.textContent = vaultMeta.vaultEnabled
        ? `${cipherLabel} • PIN Protected`
        : "Local Storage • PIN Off";
    }
  }

  function resetAutoLockTimer() {
    if (autoLockTimerId) {
      clearTimeout(autoLockTimerId);
      autoLockTimerId = null;
    }
    if (!vaultMeta.vaultEnabled || isLocked || !vaultMeta.autoLockMinutes) return;
    autoLockTimerId = setTimeout(() => {
      lockVault("Auto-locked due to inactivity.");
    }, vaultMeta.autoLockMinutes * 60 * 1000);
  }

  function lockVault(reason = "Vault locked.") {
    if (!vaultMeta.vaultEnabled) return;
    isLocked = true;
    closeModal();
    activeKeyMaterial = null;
    state = null;
    revealedMemoryIds.clear();
    if (autoLockTimerId) {
      clearTimeout(autoLockTimerId);
      autoLockTimerId = null;
    }
    appendAuditLog(reason);
    showLockScreen(reason);
  }

  function showLockScreen(subtitleText) {
    const lockScreen = document.getElementById("lock-screen");
    const appShell = document.getElementById("app-shell");
    const cipherPill = document.getElementById("lock-cipher-pill");
    const subtitleEl = document.getElementById("lock-subtitle");
    const errorEl = document.getElementById("lock-error-msg");
    const pinInput = document.getElementById("lock-pin-input");

    if (cipherPill) {
      cipherPill.textContent =
        vaultMeta.cipherMode === "aes-gcm" ? "AES-256-GCM Encrypted Vault" : "SHA-256 Encrypted Vault";
    }
    if (subtitleEl && subtitleText) {
      subtitleEl.textContent = subtitleText;
    }
    if (errorEl) {
      errorEl.hidden = true;
      errorEl.textContent = "";
    }
    if (pinInput) {
      pinInput.value = "";
      pinInput.type = "password";
    }
    lockScreen.hidden = false;
    appShell.hidden = true;
    setTimeout(() => pinInput && pinInput.focus(), 40);
  }

  function hideLockScreen() {
    document.getElementById("lock-screen").hidden = true;
    document.getElementById("app-shell").hidden = false;
  }

  /* =========================================================
     Toast Notifications (with Optional Undo)
     ========================================================= */

  function showToast(message, variant = "default", undoCallback = null) {
    const region = document.getElementById("toast-region");
    if (!region) return;
    const toast = document.createElement("div");
    toast.className = `toast ${variant}`;

    const textSpan = document.createElement("span");
    textSpan.textContent = message;
    toast.appendChild(textSpan);

    if (typeof undoCallback === "function") {
      const undoBtn = document.createElement("button");
      undoBtn.type = "button";
      undoBtn.className = "toast-undo-btn";
      undoBtn.textContent = "Undo";
      undoBtn.addEventListener("click", () => {
        undoCallback();
        toast.remove();
      });
      toast.appendChild(undoBtn);
    }

    region.appendChild(toast);
    setTimeout(() => {
      if (toast.isConnected) toast.remove();
    }, undoCallback ? 4800 : 2800);
  }

  /* =========================================================
     Modal Controller
     ========================================================= */

  const modalBackdrop = document.getElementById("modal-backdrop");
  const modalTitleEl = document.getElementById("modal-title");
  const modalBodyEl = document.getElementById("modal-body");

  function openModal(title, contentHtml, onMount) {
    modalTitleEl.textContent = title;
    modalBodyEl.innerHTML = contentHtml;
    modalBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    if (typeof onMount === "function") {
      onMount(modalBodyEl);
    }
    const firstInput = modalBodyEl.querySelector("input, select, textarea, button");
    if (firstInput) {
      setTimeout(() => firstInput.focus(), 20);
    }
  }

  function closeModal() {
    modalBackdrop.hidden = true;
    modalBodyEl.innerHTML = "";
    document.body.style.overflow = "";
  }

  /* =========================================================
     Navigation
     ========================================================= */

  function switchView(viewName) {
    if (!state || isLocked) return;
    if (!["dashboard", "checklist", "memory", "departure"].includes(viewName)) return;
    state.activeView = viewName;
    commitState(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderNavigation() {
    document.querySelectorAll(".view").forEach((section) => {
      section.classList.toggle("active", section.id === `view-${state.activeView}`);
    });

    document.querySelectorAll("[data-view]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-view") === state.activeView);
    });

    const activeCat = getActiveCategory();
    const uncheckedEssentialsCount = activeCat
      ? getCategoryItems(activeCat.id).filter((i) => i.priority === "essential" && !i.checked).length
      : 0;

    ["desktop-departure-badge", "mobile-departure-badge"].forEach((badgeId) => {
      const badge = document.getElementById(badgeId);
      if (!badge) return;
      if (uncheckedEssentialsCount > 0) {
        badge.hidden = false;
        badge.textContent = String(uncheckedEssentialsCount);
      } else {
        badge.hidden = true;
      }
    });
  }

  /* =========================================================
     Render: Dashboard View
     ========================================================= */

  function renderDashboard() {
    const activeCat = getActiveCategory();
    const todayEl = document.getElementById("today-date-label");
    const headingEl = document.getElementById("dashboard-heading");

    if (todayEl) {
      todayEl.textContent = new Date().toLocaleDateString(undefined, {
        weekday: "long",
        month: "short",
        day: "numeric"
      });
    }
    if (headingEl) {
      headingEl.textContent = getGreeting();
    }

    // Missing items alert banner
    const missingItems = state.memories.filter((m) => m.isMissing || m.zone === "Missing");
    const missingAlertEl = document.getElementById("dashboard-missing-alert");
    if (missingItems.length > 0) {
      missingAlertEl.hidden = false;
      missingAlertEl.innerHTML = `
        <div class="missing-alert-banner" role="alert">
          <div class="missing-alert-left">
            <span>⚠️</span>
            <span>
              <strong>${missingItems.length} Missing ${
        missingItems.length === 1 ? "Belonging" : "Belongings"
      }:</strong>
              ${missingItems.map((m) => escapeHtml(m.name)).join(", ")}
            </span>
          </div>
          <button type="button" class="btn btn-danger-soft btn-xs" id="dash-view-missing-btn">
            Locate Now &rarr;
          </button>
        </div>
      `;
    } else {
      missingAlertEl.hidden = true;
      missingAlertEl.innerHTML = "";
    }

    const activeItems = activeCat ? getCategoryItems(activeCat.id) : [];
    const totalCount = activeItems.length;
    const checkedCount = activeItems.filter((i) => i.checked).length;
    const essentialPending = activeItems.filter((i) => i.priority === "essential" && !i.checked).length;
    const percent = totalCount === 0 ? 0 : Math.round((checkedCount / totalCount) * 100);

    const circumference = 2 * Math.PI * 35;
    const offset = circumference - (percent / 100) * circumference;
    const ringFill = document.getElementById("hero-ring-fill");
    if (ringFill) {
      ringFill.style.strokeDasharray = String(circumference);
      ringFill.style.strokeDashoffset = String(offset);
    }

    document.getElementById("hero-ring-percent").textContent = `${percent}%`;
    document.getElementById("hero-active-cat-name").textContent = activeCat
      ? `${activeCat.icon} ${activeCat.name}`
      : "Checklist";
    document.getElementById("hero-progress-count").textContent = `${checkedCount} of ${totalCount} ready`;
    document.getElementById("hero-essential-hint").textContent =
      essentialPending === 0
        ? "All essentials packed!"
        : `${essentialPending} essential ${essentialPending === 1 ? "item" : "items"} pending`;

    const allPending = state.checklistItems.filter((i) => !i.checked).length;
    const allEssentialPending = state.checklistItems.filter(
      (i) => i.priority === "essential" && !i.checked
    ).length;
    document.getElementById("stat-pending-count").textContent = String(allPending);
    document.getElementById("stat-essential-pending").textContent = String(allEssentialPending);
    document.getElementById("stat-memory-count").textContent = String(state.memories.length);
    document.getElementById("stat-trips-count").textContent = String(state.departureHistory.length);

    const catGrid = document.getElementById("dashboard-category-grid");
    catGrid.innerHTML = state.categories
      .map((cat) => {
        const items = getCategoryItems(cat.id);
        const done = items.filter((i) => i.checked).length;
        const pct = items.length === 0 ? 0 : Math.round((done / items.length) * 100);
        const pending = items.length - done;
        const isActive = activeCat && cat.id === activeCat.id;

        return `
          <button
            type="button"
            class="category-card ${isActive ? "active" : ""}"
            data-select-category="${escapeHtml(cat.id)}"
            aria-pressed="${isActive ? "true" : "false"}"
          >
            <div class="category-card-top">
              <span class="category-icon-box" aria-hidden="true">${escapeHtml(cat.icon)}</span>
              ${
                pending === 0 && items.length > 0
                  ? '<span class="badge badge-emerald">Ready</span>'
                  : `<span class="badge badge-purple">${pending} left</span>`
              }
            </div>
            <div>
              <div class="category-card-name">${escapeHtml(cat.name)}</div>
              <div class="category-card-meta">${done} of ${items.length} checked${
          cat.autoResetDaily ? " • Daily" : ""
        }</div>
            </div>
            <div class="mini-progress-track" aria-hidden="true">
              <div class="mini-progress-fill" style="width: ${pct}%"></div>
            </div>
          </button>
        `;
      })
      .join("");

    const subtitleEl = document.getElementById("dashboard-checklist-subtitle");
    if (subtitleEl && activeCat) {
      subtitleEl.textContent = `Showing ${activeCat.name} checklist (pending items shown first)`;
    }

    const previewList = document.getElementById("dashboard-pending-list");
    if (activeItems.length === 0) {
      previewList.innerHTML = `
        <li class="empty-state">
          <div class="empty-state-icon">📝</div>
          <p class="empty-state-title">No items in ${escapeHtml(activeCat ? activeCat.name : "this list")}</p>
          <p class="empty-state-text">Add your first item above to start building today's checklist.</p>
        </li>
      `;
    } else {
      const priorityRank = { essential: 0, recommended: 1, optional: 2 };
      const sortedPreview = [...activeItems].sort((a, b) => {
        if (a.checked !== b.checked) return Number(a.checked) - Number(b.checked);
        return (priorityRank[a.priority] ?? 2) - (priorityRank[b.priority] ?? 2);
      });
      previewList.innerHTML = sortedPreview.slice(0, 6).map(renderChecklistItemRow).join("");
    }

    const latestContainer = document.getElementById("dashboard-latest-memory");
    const sortedMemories = getSortedMemories();
    if (sortedMemories.length === 0) {
      latestContainer.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">📍</div>
          <p class="empty-state-title">No belongings recorded yet</p>
          <p class="empty-state-text">Log where you left your keys, wallet, or charger so you can find them later.</p>
          <button type="button" class="btn btn-primary btn-sm" id="dash-empty-add-mem">+ Register Item</button>
        </div>
      `;
    } else {
      const latest = sortedMemories[0];
      const maskedClass = latest.sensitive && !revealedMemoryIds.has(latest.id) ? "privacy-sensitive" : "privacy-sensitive";
      const isCardMasked = latest.sensitive && !revealedMemoryIds.has(latest.id);
      latestContainer.innerHTML = `
        <div class="memory-location-box ${isCardMasked ? "memory-card is-sensitive is-masked" : ""}" style="border:none;">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:6px;">
            <div style="display:flex; align-items:center; gap:10px;">
              <span class="memory-avatar" style="width:40px; height:40px; font-size:1.15rem;">${escapeHtml(
                latest.icon
              )}</span>
              <div>
                <div class="memory-card-title">${escapeHtml(latest.name)}</div>
                <div class="memory-card-updated">Updated ${escapeHtml(
                  formatRelativeTime(latest.updatedAt)
                )}</div>
              </div>
            </div>
            <span class="badge ${latest.isMissing ? "badge-danger" : "badge-purple"}">${escapeHtml(
        latest.isMissing ? "Missing" : latest.zone
      )}</span>
          </div>
          <span class="memory-location-label">Last Known Location</span>
          <span class="memory-location-value ${maskedClass}">${escapeHtml(latest.location)}</span>
          ${
            latest.note
              ? `<p class="memory-note-text ${maskedClass}" style="margin-top:4px;">${escapeHtml(latest.note)}</p>`
              : ""
          }
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:4px;">
          <button type="button" class="btn btn-soft btn-sm" data-quick-update-memory="${escapeHtml(latest.id)}">
            Update Location
          </button>
          <button type="button" class="btn btn-outline btn-sm" data-jump-view="memory">
            All Belongings (${sortedMemories.length})
          </button>
        </div>
      `;
    }
  }

  /* =========================================================
     Render: Checklist Item Row Helper
     ========================================================= */

  function renderPriorityBadge(priority) {
    if (priority === "essential") return '<span class="badge badge-amber">Essential</span>';
    if (priority === "recommended") return '<span class="badge badge-indigo">Recommended</span>';
    return '<span class="badge badge-muted">Optional</span>';
  }

  function renderChecklistItemRow(item) {
    const matchMem = findMatchingMemory(item.name);
    return `
      <li class="check-item ${item.checked ? "is-checked" : ""}" data-item-id="${escapeHtml(item.id)}">
        <div class="check-item-left">
          <button
            type="button"
            class="check-toggle-btn"
            data-toggle-item="${escapeHtml(item.id)}"
            aria-label="${item.checked ? "Uncheck" : "Check"} ${escapeHtml(item.name)}"
            aria-pressed="${item.checked ? "true" : "false"}"
          >
            ${ICONS.check}
          </button>
          <div class="check-item-text-wrap">
            <div class="check-item-title-row">
              <span class="check-item-name">${escapeHtml(item.name)}</span>
              ${renderPriorityBadge(item.priority)}
              ${
                matchMem && matchMem.isMissing
                  ? '<span class="badge badge-danger">Flagged Missing</span>'
                  : ""
              }
            </div>
            ${item.note ? `<span class="check-item-note">${escapeHtml(item.note)}</span>` : ""}
          </div>
        </div>
        <div class="check-item-actions">
          <button
            type="button"
            class="icon-btn"
            data-edit-item="${escapeHtml(item.id)}"
            title="Edit item"
            aria-label="Edit ${escapeHtml(item.name)}"
          >
            ${ICONS.edit}
          </button>
          <button
            type="button"
            class="icon-btn danger"
            data-delete-item="${escapeHtml(item.id)}"
            title="Delete item"
            aria-label="Delete ${escapeHtml(item.name)}"
          >
            ${ICONS.trash}
          </button>
        </div>
      </li>
    `;
  }

  /* =========================================================
     Render: Smart Checklist View
     ========================================================= */

  function renderChecklist() {
    const activeCat = getActiveCategory();
    if (!activeCat) return;

    const tabsEl = document.getElementById("checklist-category-tabs");
    tabsEl.innerHTML = state.categories
      .map((cat) => {
        const items = getCategoryItems(cat.id);
        const pendingCount = items.filter((i) => !i.checked).length;
        const isActive = cat.id === activeCat.id;
        return `
          <button
            type="button"
            role="tab"
            class="cat-tab ${isActive ? "active" : ""}"
            aria-selected="${isActive ? "true" : "false"}"
            data-select-category="${escapeHtml(cat.id)}"
          >
            <span>${escapeHtml(cat.icon)}</span>
            <span>${escapeHtml(cat.name)}</span>
            <span class="cat-tab-count">${pendingCount}</span>
          </button>
        `;
      })
      .join("");

    const allItems = getCategoryItems(activeCat.id);
    const checkedCount = allItems.filter((i) => i.checked).length;
    const pct = allItems.length === 0 ? 0 : Math.round((checkedCount / allItems.length) * 100);

    document.getElementById("active-cat-icon").textContent = activeCat.icon;
    document.getElementById("active-cat-title").textContent = activeCat.name;
    document.getElementById("active-cat-type-badge").textContent = activeCat.isBuiltIn ? "Built-in" : "Custom";
    document.getElementById("active-cat-autoreset-badge").hidden = !activeCat.autoResetDaily;
    document.getElementById("active-cat-summary").textContent = `${checkedCount} of ${
      allItems.length
    } items checked (${pct}%)`;
    document.getElementById("checklist-progress-bar").style.width = `${pct}%`;

    const autoResetBtn = document.getElementById("toggle-autoreset-btn");
    autoResetBtn.textContent = `Daily Reset: ${activeCat.autoResetDaily ? "On" : "Off"}`;

    const renameBtn = document.getElementById("rename-category-btn");
    const deleteBtn = document.getElementById("delete-category-btn");
    renameBtn.hidden = activeCat.isBuiltIn;
    deleteBtn.hidden = activeCat.isBuiltIn || state.categories.length <= 1;

    document.getElementById("check-all-btn").disabled = allItems.length === 0 || checkedCount === allItems.length;
    document.getElementById("reset-checks-btn").disabled = checkedCount === 0;

    document.querySelectorAll(".filter-pill").forEach((pill) => {
      pill.classList.toggle("active", pill.getAttribute("data-filter") === state.checklistFilter);
    });

    const filteredItems = allItems.filter((item) => {
      if (state.checklistFilter === "pending") return !item.checked;
      if (state.checklistFilter === "checked") return item.checked;
      if (state.checklistFilter === "essential") return item.priority === "essential";
      return true;
    });

    const listEl = document.getElementById("checklist-items-list");
    if (filteredItems.length === 0) {
      const emptyMsg =
        allItems.length === 0
          ? `No items in ${activeCat.name} yet. Add one above!`
          : state.checklistFilter === "pending"
          ? "Every item in this checklist is checked off!"
          : "No items match this filter.";
      listEl.innerHTML = `
        <li class="empty-state">
          <div class="empty-state-icon">${escapeHtml(activeCat.icon)}</div>
          <p class="empty-state-title">${allItems.length === 0 ? "Empty Checklist" : "Nothing to show here"}</p>
          <p class="empty-state-text">${escapeHtml(emptyMsg)}</p>
        </li>
      `;
    } else {
      listEl.innerHTML = filteredItems.map(renderChecklistItemRow).join("");
    }
  }

  /* =========================================================
     Render: Last-Seen Memory View
     ========================================================= */

  function renderMemory() {
    const sorted = getSortedMemories();
    const spotlightBody = document.getElementById("memory-spotlight-body");
    const vaultNote = document.getElementById("memory-vault-note");
    if (vaultNote) {
      vaultNote.textContent = vaultMeta.vaultEnabled
        ? "Encrypted local vault • Protected by PIN"
        : "Manual memory log • Stored locally on device";
    }

    if (sorted.length === 0) {
      spotlightBody.innerHTML = `
        <div class="empty-state" style="padding: 14px 0;">
          <p class="empty-state-title">No belongings registered yet</p>
          <p class="empty-state-text">Register your keys, wallet, charger, or ID card to track location history.</p>
        </div>
      `;
    } else {
      const latest = sorted[0];
      const isMasked = latest.sensitive && !revealedMemoryIds.has(latest.id);
      spotlightBody.innerHTML = `
        <div class="spotlight-content ${isMasked ? "memory-card is-sensitive is-masked" : ""}" style="border:none; background:transparent; padding:0; box-shadow:none;">
          <div class="spotlight-main">
            <span class="memory-avatar">${escapeHtml(latest.icon)}</span>
            <div>
              <h2 id="spotlight-heading" class="spotlight-item-name">${escapeHtml(latest.name)}</h2>
              <p class="spotlight-location privacy-sensitive">Last seen at: ${escapeHtml(latest.location)}</p>
              <p class="spotlight-time">
                ${escapeHtml(formatRelativeTime(latest.updatedAt))} &bull; ${escapeHtml(
                  formatDateTime(latest.updatedAt)
                )}
              </p>
              ${
                latest.note
                  ? `<p class="memory-note-text privacy-sensitive" style="margin-top:4px;">${escapeHtml(
                      latest.note
                    )}</p>`
                  : ""
              }
            </div>
          </div>
          <button
            type="button"
            class="btn btn-primary btn-sm"
            data-quick-update-memory="${escapeHtml(latest.id)}"
          >
            Update Location
          </button>
        </div>
      `;
    }

    document.querySelectorAll("[data-zone-filter]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-zone-filter") === memoryZoneFilter);
    });

    const query = memorySearchQuery.trim().toLowerCase();
    const clearBtn = document.getElementById("memory-search-clear");
    if (clearBtn) {
      clearBtn.hidden = query.length === 0;
    }

    const filtered = sorted.filter((mem) => {
      if (memoryZoneFilter === "missing" && !(mem.isMissing || mem.zone === "Missing")) return false;
      if (memoryZoneFilter !== "all" && memoryZoneFilter !== "missing" && mem.zone !== memoryZoneFilter) {
        return false;
      }
      if (!query) return true;
      return (
        mem.name.toLowerCase().includes(query) ||
        mem.location.toLowerCase().includes(query) ||
        mem.zone.toLowerCase().includes(query) ||
        (mem.note && mem.note.toLowerCase().includes(query))
      );
    });

    const countLabel = document.getElementById("memory-result-count");
    countLabel.textContent =
      query || memoryZoneFilter !== "all"
        ? `Showing ${filtered.length} of ${sorted.length} recorded items`
        : `${sorted.length} ${sorted.length === 1 ? "belonging" : "belongings"} recorded`;

    const grid = document.getElementById("memory-items-grid");
    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="card empty-state" style="grid-column: 1 / -1;">
          <div class="empty-state-icon">🔍</div>
          <p class="empty-state-title">${
            sorted.length === 0 ? "Your memory log is empty" : "No matching belongings found"
          }</p>
          <p class="empty-state-text">${
            sorted.length === 0
              ? 'Click "+ Register Item" to record your first belonging.'
              : "Try another search keyword or zone filter."
          }</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered
      .map((mem, index) => {
        const isLatest = index === 0 && !query && memoryZoneFilter === "all";
        const isRevealed = revealedMemoryIds.has(mem.id);
        const isMasked = mem.sensitive && !isRevealed;
        const historyCount = Array.isArray(mem.history) ? mem.history.length : 0;

        return `
          <article class="memory-card ${mem.sensitive ? "is-sensitive" : ""} ${isMasked ? "is-masked" : ""}">
            <div class="memory-card-top">
              <div class="memory-card-identity">
                <span class="memory-avatar">${escapeHtml(mem.icon)}</span>
                <div>
                  <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                    <h3 class="memory-card-title">${escapeHtml(mem.name)}</h3>
                    ${isLatest ? '<span class="badge badge-purple">Latest</span>' : ""}
                    ${
                      mem.isMissing || mem.zone === "Missing"
                        ? '<span class="badge badge-danger">Missing!</span>'
                        : `<span class="badge badge-indigo">${escapeHtml(mem.zone)}</span>`
                    }
                    ${mem.sensitive ? '<span class="badge badge-muted">Private</span>' : ""}
                  </div>
                  <p class="memory-card-updated">
                    ${escapeHtml(formatRelativeTime(mem.updatedAt))} &bull; ${escapeHtml(
                      formatDateTime(mem.updatedAt)
                    )}
                  </p>
                </div>
              </div>
              <div style="display:flex; gap:2px;">
                ${
                  mem.sensitive
                    ? `<button
                        type="button"
                        class="icon-btn"
                        data-toggle-reveal-memory="${escapeHtml(mem.id)}"
                        title="${isRevealed ? "Hide location" : "Reveal location"}"
                        aria-label="${isRevealed ? "Hide" : "Reveal"} ${escapeHtml(mem.name)}"
                      >${ICONS.eye}</button>`
                    : ""
                }
                <button
                  type="button"
                  class="icon-btn"
                  data-history-memory="${escapeHtml(mem.id)}"
                  title="Location history (${historyCount})"
                  aria-label="View location history for ${escapeHtml(mem.name)}"
                >
                  ${ICONS.history}
                </button>
                <button
                  type="button"
                  class="icon-btn"
                  data-edit-memory="${escapeHtml(mem.id)}"
                  title="Edit record"
                  aria-label="Edit ${escapeHtml(mem.name)}"
                >
                  ${ICONS.edit}
                </button>
                <button
                  type="button"
                  class="icon-btn danger"
                  data-delete-memory="${escapeHtml(mem.id)}"
                  title="Delete record"
                  aria-label="Delete ${escapeHtml(mem.name)}"
                >
                  ${ICONS.trash}
                </button>
              </div>
            </div>

            <div class="memory-location-box">
              <span class="memory-location-label">Last Placed At</span>
              <span class="memory-location-value privacy-sensitive">${escapeHtml(mem.location)}</span>
            </div>

            ${
              mem.note
                ? `<p class="memory-note-text privacy-sensitive">${escapeHtml(mem.note)}</p>`
                : ""
            }

            <div class="memory-card-footer">
              <button
                type="button"
                class="btn btn-soft btn-xs"
                data-quick-update-memory="${escapeHtml(mem.id)}"
              >
                ${ICONS.pin} Update Spot
              </button>
              <button
                type="button"
                class="btn ${mem.isMissing ? "btn-primary" : "btn-outline"} btn-xs"
                data-toggle-missing-memory="${escapeHtml(mem.id)}"
              >
                ${mem.isMissing ? "Mark Found" : "Flag Missing"}
              </button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  /* =========================================================
     Render: Smart Departure Check View
     ========================================================= */

  function renderDeparture() {
    const selectEl = document.getElementById("departure-category-select");
    selectEl.innerHTML = state.categories
      .map(
        (cat) =>
          `<option value="${escapeHtml(cat.id)}" ${
            cat.id === state.activeCategoryId ? "selected" : ""
          }>${escapeHtml(cat.icon)} Leaving for ${escapeHtml(cat.name)}</option>`
      )
      .join("");

    const activeCat = getActiveCategory();
    if (!activeCat) return;

    const allCatItems = getCategoryItems(activeCat.id);
    const priorityItems = allCatItems.filter(
      (i) => i.priority === "essential" || i.priority === "recommended"
    );
    const essentials = allCatItems.filter((i) => i.priority === "essential");
    const uncheckedEssentials = essentials.filter((i) => !i.checked);
    const uncheckedPriority = priorityItems.filter((i) => !i.checked);
    const checkedPriority = priorityItems.filter((i) => i.checked);

    const bannerEl = document.getElementById("departure-status-banner");
    const uncheckedSection = document.getElementById("departure-unchecked-section");
    const checkedSection = document.getElementById("departure-checked-section");
    const checkAllBtn = document.getElementById("departure-check-all-btn");

    if (priorityItems.length === 0) {
      bannerEl.innerHTML = `
        <div class="departure-banner neutral">
          <div class="departure-banner-top">
            <span class="departure-banner-icon">${ICONS.info}</span>
            <div>
              <h2 class="departure-banner-title">No essential or recommended items for ${escapeHtml(
                activeCat.name
              )}</h2>
              <p class="departure-banner-desc">
                Mark key items as "Essential" or "Recommended" in Smart Checklist to verify them here before leaving.
              </p>
              <div style="margin-top: 12px;">
                <button type="button" class="btn btn-primary btn-sm" data-jump-view="checklist">
                  Open ${escapeHtml(activeCat.name)} Checklist
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
      uncheckedSection.hidden = true;
      checkedSection.hidden = true;
    } else {
      uncheckedSection.hidden = false;
      checkedSection.hidden = false;

      if (uncheckedEssentials.length > 0) {
        bannerEl.innerHTML = `
          <div class="departure-banner warning" role="alert">
            <div class="departure-banner-top">
              <span class="departure-banner-icon">${ICONS.warning}</span>
              <div>
                <h2 class="departure-banner-title">
                  Hold on! ${uncheckedEssentials.length} essential ${
                    uncheckedEssentials.length === 1 ? "item is" : "items are"
                  } still unchecked
                </h2>
                <p class="departure-banner-desc">
                  Double-check your ${escapeHtml(
                    activeCat.name
                  )} bag or pockets before stepping out so nothing gets left behind.
                </p>
              </div>
            </div>
          </div>
        `;
        checkAllBtn.hidden = false;
      } else {
        bannerEl.innerHTML = `
          <div class="departure-banner success" role="status">
            <div class="departure-banner-top">
              <span class="departure-banner-icon">${ICONS.shieldCheck}</span>
              <div style="flex:1;">
                <h2 class="departure-banner-title">All Set for ${escapeHtml(
                  activeCat.name
                )}! Nothing left behind.</h2>
                <p class="departure-banner-desc">
                  Every essential item (${essentials.length}/${essentials.length}) is packed and verified.
                </p>
                <div style="margin-top: 12px; display:flex; gap:8px; flex-wrap:wrap;">
                  <button type="button" class="btn btn-primary btn-sm" id="confirm-departure-btn">
                    Confirm &amp; Log Departure
                  </button>
                </div>
              </div>
            </div>
          </div>
        `;
        checkAllBtn.hidden = uncheckedPriority.length === 0;
      }

      const uncheckedListEl = document.getElementById("departure-unchecked-list");
      if (uncheckedPriority.length === 0) {
        uncheckedListEl.innerHTML = `
          <li class="empty-state" style="padding: 16px;">
            <p class="empty-state-title">Zero unchecked priority items</p>
            <p class="empty-state-text">Everything required for ${escapeHtml(
              activeCat.name
            )} is confirmed below.</p>
          </li>
        `;
      } else {
        uncheckedListEl.innerHTML = uncheckedPriority
          .map((item) => {
            const matchMem = findMatchingMemory(item.name);
            return `
              <li class="check-item">
                <div class="check-item-left">
                  <button
                    type="button"
                    class="check-toggle-btn"
                    data-toggle-item="${escapeHtml(item.id)}"
                    aria-label="Check ${escapeHtml(item.name)}"
                    aria-pressed="false"
                  >
                    ${ICONS.check}
                  </button>
                  <div class="check-item-text-wrap">
                    <div class="check-item-title-row">
                      <span class="check-item-name">${escapeHtml(item.name)}</span>
                      ${renderPriorityBadge(item.priority)}
                      ${
                        matchMem && matchMem.isMissing
                          ? '<span class="badge badge-danger">Missing Alert!</span>'
                          : ""
                      }
                    </div>
                    ${item.note ? `<span class="check-item-note">${escapeHtml(item.note)}</span>` : ""}
                    ${
                      matchMem
                        ? `<span class="memory-hint-chip privacy-sensitive">📍 Last seen: ${escapeHtml(
                            matchMem.location
                          )}</span>`
                        : ""
                    }
                  </div>
                </div>
                <div style="display:flex; gap:6px; align-items:center;">
                  ${
                    matchMem
                      ? `<button type="button" class="btn btn-outline btn-xs" data-quick-update-memory="${escapeHtml(
                          matchMem.id
                        )}">Spot</button>`
                      : ""
                  }
                  <button
                    type="button"
                    class="btn btn-soft btn-xs"
                    data-toggle-item="${escapeHtml(item.id)}"
                  >
                    Got It
                  </button>
                </div>
              </li>
            `;
          })
          .join("");
      }

      const checkedListEl = document.getElementById("departure-checked-list");
      if (checkedPriority.length === 0) {
        checkedListEl.innerHTML = `
          <li class="empty-state" style="padding: 16px;">
            <p class="empty-state-text">No priority items checked yet.</p>
          </li>
        `;
      } else {
        checkedListEl.innerHTML = checkedPriority.map(renderChecklistItemRow).join("");
      }
    }

    // Departure History
    const historyListEl = document.getElementById("departure-history-list");
    const clearHistBtn = document.getElementById("clear-departure-history-btn");
    clearHistBtn.hidden = state.departureHistory.length === 0;
    if (state.departureHistory.length === 0) {
      historyListEl.innerHTML = `
        <li class="empty-state" style="padding: 14px;">
          <p class="empty-state-text">No confirmed departures yet. Confirm your readiness above when heading out.</p>
        </li>
      `;
    } else {
      historyListEl.innerHTML = state.departureHistory
        .slice(0, 6)
        .map(
          (entry) => `
          <li class="history-row">
            <div>
              <div class="history-row-title">${escapeHtml(entry.categoryIcon)} ${escapeHtml(
            entry.categoryName
          )}</div>
              <div class="history-row-meta">${entry.packedCount}/${entry.totalEssentials} essentials verified</div>
            </div>
            <span class="badge badge-emerald">${escapeHtml(formatRelativeTime(entry.timestamp))}</span>
          </li>
        `
        )
        .join("");
    }
  }

  function renderAll() {
    applyThemeAndPrivacy();
    renderNavigation();
    renderDashboard();
    renderChecklist();
    renderMemory();
    renderDeparture();
  }

  /* =========================================================
     Modal Flows: Items, Categories, Templates, Memory, History, Search, Security
     ========================================================= */

  function openAddOrEditItemModal(existingItem = null) {
    const isEdit = Boolean(existingItem);
    const activeCat = getActiveCategory();
    const currentPriority = existingItem ? existingItem.priority : "essential";
    const categoryOptions = state.categories
      .map(
        (cat) =>
          `<option value="${escapeHtml(cat.id)}" ${
            (existingItem ? existingItem.categoryId : activeCat.id) === cat.id ? "selected" : ""
          }>${escapeHtml(cat.icon)} ${escapeHtml(cat.name)}</option>`
      )
      .join("");

    openModal(
      isEdit ? "Edit Checklist Item" : "Add Checklist Item",
      `
      <form class="modal-form" id="item-modal-form">
        <div class="form-field">
          <label class="form-label" for="modal-item-name">Item Name</label>
          <input
            id="modal-item-name"
            class="input"
            type="text"
            maxlength="80"
            required
            value="${escapeHtml(existingItem ? existingItem.name : "")}"
            placeholder="e.g., House Keys, Calculator, Passport"
          />
        </div>
        <div class="form-field">
          <label class="form-label" for="modal-item-category">Category</label>
          <select id="modal-item-category" class="select">${categoryOptions}</select>
        </div>
        <div class="form-field">
          <label class="form-label" for="modal-item-priority">Priority Level</label>
          <select id="modal-item-priority" class="select">
            <option value="essential" ${currentPriority === "essential" ? "selected" : ""}>Essential (Required before leaving)</option>
            <option value="recommended" ${currentPriority === "recommended" ? "selected" : ""}>Recommended (Shown in departure check)</option>
            <option value="optional" ${currentPriority === "optional" ? "selected" : ""}>Optional (Nice to have)</option>
          </select>
        </div>
        <div class="form-field">
          <label class="form-label" for="modal-item-note">Reminder Note (Optional)</label>
          <input
            id="modal-item-note"
            class="input"
            type="text"
            maxlength="120"
            value="${escapeHtml(existingItem ? existingItem.note : "")}"
            placeholder="e.g., Keep in zipped inner pocket"
          />
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-outline btn-sm" data-close-modal>Cancel</button>
          <button type="submit" class="btn btn-primary btn-sm">
            ${isEdit ? "Save Changes" : "Add Item"}
          </button>
        </div>
      </form>
      `,
      (container) => {
        container.querySelector("#item-modal-form").addEventListener("submit", (e) => {
          e.preventDefault();
          const name = container.querySelector("#modal-item-name").value.trim();
          const categoryId = container.querySelector("#modal-item-category").value;
          const priority = container.querySelector("#modal-item-priority").value;
          const note = container.querySelector("#modal-item-note").value.trim();

          if (!name) return;

          if (isEdit) {
            existingItem.name = name;
            existingItem.categoryId = categoryId;
            existingItem.priority = priority;
            existingItem.essential = priority === "essential";
            existingItem.note = note;
            showToast(`Updated "${name}"`, "success");
          } else {
            state.checklistItems.unshift({
              id: generateId("chk"),
              categoryId,
              name,
              note,
              priority,
              essential: priority === "essential",
              checked: false
            });
            state.activeCategoryId = categoryId;
            showToast(`Added "${name}" to checklist`, "success");
          }
          closeModal();
          commitState(true);
        });
      }
    );
  }

  function openCategoryModal(existingCategory = null) {
    const isEdit = Boolean(existingCategory);
    let selectedIcon = existingCategory ? existingCategory.icon : "📌";

    openModal(
      isEdit ? "Rename Custom Category" : "Create Custom Category",
      `
      <form class="modal-form" id="category-modal-form">
        <div class="form-field">
          <label class="form-label" for="modal-cat-name">Category Name</label>
          <input
            id="modal-cat-name"
            class="input"
            type="text"
            maxlength="32"
            required
            value="${escapeHtml(existingCategory ? existingCategory.name : "")}"
            placeholder="e.g., Gym, Office, Weekend Trip"
          />
        </div>
        <div class="form-field">
          <span class="form-label">Choose Icon</span>
          <div class="emoji-picker-row" id="cat-emoji-picker">
            ${[selectedIcon, ...CATEGORY_EMOJIS.filter((i) => i !== selectedIcon)]
              .slice(0, 12)
              .map(
                (emoji) => `
              <button
                type="button"
                class="emoji-choice ${emoji === selectedIcon ? "selected" : ""}"
                data-emoji="${escapeHtml(emoji)}"
              >${escapeHtml(emoji)}</button>
            `
              )
              .join("")}
          </div>
        </div>
        <label class="essential-toggle-chip" style="align-self:flex-start;">
          <input
            type="checkbox"
            id="modal-cat-autoreset"
            ${existingCategory && existingCategory.autoResetDaily ? "checked" : ""}
          />
          <span>Auto-uncheck items every new day</span>
        </label>
        <div class="modal-footer">
          <button type="button" class="btn btn-outline btn-sm" data-close-modal>Cancel</button>
          <button type="submit" class="btn btn-primary btn-sm">
            ${isEdit ? "Save Category" : "Create Category"}
          </button>
        </div>
      </form>
      `,
      (container) => {
        const picker = container.querySelector("#cat-emoji-picker");
        picker.addEventListener("click", (e) => {
          const btn = e.target.closest("[data-emoji]");
          if (!btn) return;
          selectedIcon = btn.getAttribute("data-emoji");
          picker.querySelectorAll(".emoji-choice").forEach((b) => {
            b.classList.toggle("selected", b === btn);
          });
        });

        container.querySelector("#category-modal-form").addEventListener("submit", (e) => {
          e.preventDefault();
          const name = container.querySelector("#modal-cat-name").value.trim();
          const autoResetDaily = container.querySelector("#modal-cat-autoreset").checked;
          if (!name) return;

          if (isEdit) {
            existingCategory.name = name;
            existingCategory.icon = selectedIcon;
            existingCategory.autoResetDaily = autoResetDaily;
            showToast(`Updated "${name}"`, "success");
          } else {
            const newId = generateId("cat");
            state.categories.push({
              id: newId,
              name,
              icon: selectedIcon,
              isBuiltIn: false,
              autoResetDaily,
              lastResetDate: getTodayDateString()
            });
            state.activeCategoryId = newId;
            showToast(`Created "${name}" checklist`, "success");
          }
          closeModal();
          commitState(true);
        });
      }
    );
  }

  function openTemplatesModal() {
    openModal(
      "Smart Checklist Templates",
      `
      <div class="modal-form">
        <p style="font-size:0.86rem; color:var(--text-secondary);">
          Add a ready-made activity checklist with essential priorities pre-configured.
        </p>
        <div class="template-card-list">
          ${SMART_TEMPLATES.map(
            (tpl) => `
            <div class="template-card">
              <div>
                <div style="font-weight:700; font-size:0.95rem;">${escapeHtml(tpl.icon)} ${escapeHtml(
              tpl.name
            )}</div>
                <div style="font-size:0.78rem; color:var(--text-muted);">${tpl.items.length} curated items</div>
              </div>
              <button type="button" class="btn btn-soft btn-xs" data-apply-template="${escapeHtml(
                tpl.id
              )}">
                Add Pack
              </button>
            </div>
          `
          ).join("")}
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-outline btn-sm" data-close-modal>Close</button>
        </div>
      </div>
      `,
      (container) => {
        container.addEventListener("click", (e) => {
          const btn = e.target.closest("[data-apply-template]");
          if (!btn) return;
          const tpl = SMART_TEMPLATES.find((t) => t.id === btn.getAttribute("data-apply-template"));
          if (!tpl) return;
          const newCatId = generateId("cat");
          state.categories.push({
            id: newCatId,
            name: tpl.name,
            icon: tpl.icon,
            isBuiltIn: false,
            autoResetDaily: false,
            lastResetDate: getTodayDateString()
          });
          tpl.items.forEach((item) => {
            state.checklistItems.push({
              id: generateId("chk"),
              categoryId: newCatId,
              name: item.name,
              note: item.note,
              priority: item.priority,
              essential: item.priority === "essential",
              checked: false
            });
          });
          state.activeCategoryId = newCatId;
          state.activeView = "checklist";
          closeModal();
          commitState(true);
          showToast(`Added "${tpl.name}" template`, "success");
        });
      }
    );
  }

  function openMemoryModal(existingMemory = null, quickLocationOnly = false) {
    const isEdit = Boolean(existingMemory);
    let selectedIcon = existingMemory ? existingMemory.icon : "🔑";
    const defaultTimeValue = toLocalDateTimeInputValue(
      quickLocationOnly ? new Date().toISOString() : existingMemory ? existingMemory.updatedAt : null
    );
    const currentZone = existingMemory ? existingMemory.zone : "Home";

    openModal(
      quickLocationOnly
        ? `Update Spot: ${existingMemory.name}`
        : isEdit
        ? "Edit Belonging Record"
        : "Register Last-Seen Belonging",
      `
      <form class="modal-form" id="memory-modal-form">
        ${
          quickLocationOnly
            ? ""
            : `
          <div class="form-field">
            <label class="form-label" for="modal-mem-name">Belonging Name</label>
            <input
              id="modal-mem-name"
              class="input"
              type="text"
              maxlength="60"
              required
              value="${escapeHtml(existingMemory ? existingMemory.name : "")}"
              placeholder="e.g., House Keys, Wallet, Laptop Charger"
            />
          </div>
          <div class="form-field">
            <span class="form-label">Icon</span>
            <div class="emoji-picker-row" id="mem-emoji-picker">
              ${ITEM_EMOJIS.map(
                (emoji) => `
                <button
                  type="button"
                  class="emoji-choice ${emoji === selectedIcon ? "selected" : ""}"
                  data-emoji="${escapeHtml(emoji)}"
                >${escapeHtml(emoji)}</button>
              `
              ).join("")}
            </div>
          </div>
        `
        }

        <div class="form-field">
          <label class="form-label" for="modal-mem-location">Last Known Location</label>
          <input
            id="modal-mem-location"
            class="input"
            type="text"
            maxlength="90"
            required
            value="${escapeHtml(existingMemory && !quickLocationOnly ? existingMemory.location : "")}"
            placeholder="Where did you place it? (e.g., Dining Table)"
          />
          <div class="quick-chips">
            ${QUICK_LOCATIONS.map(
              (loc) =>
                `<button type="button" class="quick-chip" data-quick-loc="${escapeHtml(
                  loc
                )}">${escapeHtml(loc)}</button>`
            ).join("")}
          </div>
        </div>

        <div class="form-field">
          <label class="form-label" for="modal-mem-zone">Zone / Status</label>
          <select id="modal-mem-zone" class="select">
            <option value="Home" ${currentZone === "Home" ? "selected" : ""}>At Home</option>
            <option value="Bag" ${currentZone === "Bag" ? "selected" : ""}>In Bag / Pocket</option>
            <option value="Work" ${currentZone === "Work" ? "selected" : ""}>Work / Study</option>
            <option value="Lent" ${currentZone === "Lent" ? "selected" : ""}>Lent Out</option>
            <option value="Missing" ${currentZone === "Missing" ? "selected" : ""}>Missing / Lost</option>
          </select>
        </div>

        <div class="form-field">
          <label class="form-label" for="modal-mem-time">Date &amp; Time</label>
          <input
            id="modal-mem-time"
            class="input"
            type="datetime-local"
            required
            value="${escapeHtml(defaultTimeValue)}"
          />
        </div>

        <div class="form-field">
          <label class="form-label" for="modal-mem-note">Helpful Note (Optional)</label>
          <input
            id="modal-mem-note"
            class="input"
            type="text"
            maxlength="120"
            value="${escapeHtml(existingMemory ? existingMemory.note : "")}"
            placeholder="e.g., Next to the blue notebook"
          />
        </div>

        ${
          quickLocationOnly
            ? ""
            : `
          <label class="essential-toggle-chip" style="align-self:flex-start;">
            <input
              type="checkbox"
              id="modal-mem-sensitive"
              ${existingMemory && existingMemory.sensitive ? "checked" : ""}
            />
            <span>Private / Sensitive (blur location until revealed)</span>
          </label>
        `
        }

        <div class="modal-footer">
          <button type="button" class="btn btn-outline btn-sm" data-close-modal>Cancel</button>
          <button type="submit" class="btn btn-primary btn-sm">
            ${isEdit ? "Save Record" : "Save Belonging"}
          </button>
        </div>
      </form>
      `,
      (container) => {
        const picker = container.querySelector("#mem-emoji-picker");
        if (picker) {
          picker.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-emoji]");
            if (!btn) return;
            selectedIcon = btn.getAttribute("data-emoji");
            picker.querySelectorAll(".emoji-choice").forEach((b) => {
              b.classList.toggle("selected", b === btn);
            });
          });
        }

        const locInput = container.querySelector("#modal-mem-location");
        container.querySelectorAll("[data-quick-loc]").forEach((chip) => {
          chip.addEventListener("click", () => {
            locInput.value = chip.getAttribute("data-quick-loc");
            locInput.focus();
          });
        });

        container.querySelector("#memory-modal-form").addEventListener("submit", (e) => {
          e.preventDefault();
          const location = locInput.value.trim();
          const zone = container.querySelector("#modal-mem-zone").value;
          const timeVal = container.querySelector("#modal-mem-time").value;
          const note = container.querySelector("#modal-mem-note").value.trim();
          const nameInput = container.querySelector("#modal-mem-name");
          const sensInput = container.querySelector("#modal-mem-sensitive");
          const name = nameInput ? nameInput.value.trim() : existingMemory.name;

          if (!name || !location) return;
          const parsedDate = timeVal ? new Date(timeVal) : new Date();
          const isoTimestamp = Number.isNaN(parsedDate.getTime())
            ? new Date().toISOString()
            : parsedDate.toISOString();

          if (isEdit) {
            if (existingMemory.location && existingMemory.location !== location) {
              existingMemory.history = existingMemory.history || [];
              existingMemory.history.unshift({
                location: existingMemory.location,
                note: existingMemory.note || "",
                updatedAt: existingMemory.updatedAt
              });
              existingMemory.history = existingMemory.history.slice(0, 8);
            }
            existingMemory.name = name;
            existingMemory.icon = selectedIcon;
            existingMemory.location = location;
            existingMemory.zone = zone;
            existingMemory.isMissing = zone === "Missing";
            existingMemory.note = note;
            if (sensInput) existingMemory.sensitive = sensInput.checked;
            existingMemory.updatedAt = isoTimestamp;
            showToast(`Updated spot for "${name}"`, "success");
          } else {
            state.memories.unshift({
              id: generateId("mem"),
              name,
              icon: selectedIcon,
              location,
              zone,
              isMissing: zone === "Missing",
              note,
              sensitive: sensInput ? sensInput.checked : false,
              updatedAt: isoTimestamp,
              history: []
            });
            showToast(`Registered "${name}"`, "success");
          }

          closeModal();
          commitState(true);
        });
      }
    );
  }

  function openMemoryHistoryModal(mem) {
    const history = Array.isArray(mem.history) ? mem.history : [];
    openModal(
      `Location History: ${mem.name}`,
      `
      <div class="modal-form">
        <div class="memory-location-box">
          <span class="memory-location-label">Current Spot (${escapeHtml(mem.zone)})</span>
          <span class="memory-location-value">${escapeHtml(mem.location)}</span>
          <span class="history-row-meta">Updated ${escapeHtml(formatDateTime(mem.updatedAt))}</span>
        </div>
        ${
          history.length === 0
            ? `<p class="empty-state-text" style="text-align:center; padding:10px 0;">No previous locations recorded yet. Previous spots are saved automatically when you update a location.</p>`
            : `<ul class="history-timeline">
                ${history
                  .map(
                    (h, idx) => `
                  <li class="history-row">
                    <div>
                      <div class="history-row-title">${escapeHtml(h.location)}</div>
                      <div class="history-row-meta">${escapeHtml(formatDateTime(h.updatedAt))}${
                      h.note ? ` • ${escapeHtml(h.note)}` : ""
                    }</div>
                    </div>
                    <button type="button" class="btn btn-soft btn-xs" data-restore-history="${idx}">
                      Restore
                    </button>
                  </li>
                `
                  )
                  .join("")}
              </ul>`
        }
        <div class="modal-footer">
          <button type="button" class="btn btn-outline btn-sm" data-close-modal>Close</button>
        </div>
      </div>
      `,
      (container) => {
        container.addEventListener("click", (e) => {
          const btn = e.target.closest("[data-restore-history]");
          if (!btn) return;
          const idx = Number(btn.getAttribute("data-restore-history"));
          const chosen = history[idx];
          if (!chosen) return;
          mem.history.unshift({
            location: mem.location,
            note: mem.note,
            updatedAt: mem.updatedAt
          });
          mem.history = mem.history.slice(0, 8);
          mem.location = chosen.location;
          mem.note = chosen.note || "";
          mem.isMissing = false;
          if (mem.zone === "Missing") mem.zone = "Home";
          mem.updatedAt = new Date().toISOString();
          closeModal();
          commitState(true);
          showToast(`Restored "${mem.name}" to ${chosen.location}`, "success");
        });
      }
    );
  }

  function openGlobalSearchModal() {
    openModal(
      "Quick Find (Everything)",
      `
      <div class="modal-form">
        <div class="search-input-wrap">
          <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            type="search"
            id="global-search-input"
            class="input search-input"
            placeholder="Search items, locations, categories..."
            aria-label="Global search"
          />
        </div>
        <div class="search-results-list" id="global-search-results"></div>
      </div>
      `,
      (container) => {
        const input = container.querySelector("#global-search-input");
        const resultsEl = container.querySelector("#global-search-results");

        const renderResults = () => {
          const q = input.value.trim().toLowerCase();
          const memMatches = state.memories
            .filter(
              (m) =>
                !q ||
                m.name.toLowerCase().includes(q) ||
                m.location.toLowerCase().includes(q) ||
                m.zone.toLowerCase().includes(q)
            )
            .slice(0, 5);

          const chkMatches = state.checklistItems
            .filter((i) => !q || i.name.toLowerCase().includes(q) || i.note.toLowerCase().includes(q))
            .slice(0, 6);

          if (memMatches.length === 0 && chkMatches.length === 0) {
            resultsEl.innerHTML = `<p class="empty-state-text" style="text-align:center; padding:16px 0;">No matching belongings or checklist items.</p>`;
            return;
          }

          const htmlParts = [];
          memMatches.forEach((m) => {
            htmlParts.push(`
              <button type="button" class="search-result-item" data-search-jump="memory" data-search-mem="${escapeHtml(
                m.name
              )}">
                <div>
                  <div style="font-weight:700;">${escapeHtml(m.icon)} ${escapeHtml(m.name)}</div>
                  <div class="history-row-meta privacy-sensitive">Last seen: ${escapeHtml(m.location)}</div>
                </div>
                <span class="badge ${m.isMissing ? "badge-danger" : "badge-purple"}">${
              m.isMissing ? "Missing" : "Memory"
            }</span>
              </button>
            `);
          });
          chkMatches.forEach((item) => {
            const cat = state.categories.find((c) => c.id === item.categoryId);
            htmlParts.push(`
              <button type="button" class="search-result-item" data-search-jump="checklist" data-search-cat="${escapeHtml(
                item.categoryId
              )}">
                <div>
                  <div style="font-weight:700;">${item.checked ? "✅" : "⬜"} ${escapeHtml(item.name)}</div>
                  <div class="history-row-meta">${cat ? `${escapeHtml(cat.icon)} ${escapeHtml(cat.name)}` : "Checklist"}</div>
                </div>
                ${renderPriorityBadge(item.priority)}
              </button>
            `);
          });
          resultsEl.innerHTML = htmlParts.join("");
        };

        input.addEventListener("input", renderResults);
        resultsEl.addEventListener("click", (e) => {
          const itemBtn = e.target.closest("[data-search-jump]");
          if (!itemBtn) return;
          const jump = itemBtn.getAttribute("data-search-jump");
          if (jump === "memory") {
            memorySearchQuery = itemBtn.getAttribute("data-search-mem") || "";
            const memInput = document.getElementById("memory-search-input");
            if (memInput) memInput.value = memorySearchQuery;
            state.activeView = "memory";
          } else {
            state.activeCategoryId = itemBtn.getAttribute("data-search-cat") || state.activeCategoryId;
            state.activeView = "checklist";
          }
          closeModal();
          commitState(true);
        });
        renderResults();
      }
    );
  }

  function openSecurityCenterModal() {
    const cipherName = vaultMeta.cipherMode === "aes-gcm" ? "AES-256-GCM (PBKDF2)" : "SHA-256 Stream Cipher";
    const auditHtml =
      vaultMeta.auditLog.length === 0
        ? `<p class="history-row-meta">No security events recorded yet.</p>`
        : vaultMeta.auditLog
            .slice(0, 8)
            .map(
              (ev) => `
              <div class="audit-log-item">
                <span>${escapeHtml(ev.action)}</span>
                <span>${escapeHtml(formatRelativeTime(ev.timestamp))}</span>
              </div>
            `
            )
            .join("");

    openModal(
      "Security & Encrypted Vault",
      `
      <div class="modal-form">
        <div class="security-banner ${vaultMeta.vaultEnabled ? "protected" : ""}">
          <div>
            <div style="font-weight:700; font-size:0.95rem;">
              ${vaultMeta.vaultEnabled ? "🛡️ Vault Encrypted & Protected" : "🔓 Vault Unlocked (No PIN Set)"}
            </div>
            <div style="font-size:0.78rem; opacity:0.85;">
              Engine: ${escapeHtml(cipherName)}
            </div>
          </div>
          ${
            vaultMeta.vaultEnabled
              ? `<button type="button" class="btn btn-primary btn-xs" id="sec-lock-now-btn">Lock Now</button>`
              : ""
          }
        </div>

        <div class="security-section">
          <div class="security-section-title">${vaultMeta.vaultEnabled ? "Update or Remove Vault PIN" : "Enable Encrypted PIN / Passphrase"}</div>
          <p class="security-section-desc">
            Encrypts all checklists and belonging locations in browser storage. Minimum 4 characters.
          </p>
          <form id="sec-pin-form" class="modal-form" style="gap:8px;">
            <input
              type="password"
              id="sec-new-pin"
              class="input"
              minlength="4"
              maxlength="64"
              placeholder="${vaultMeta.vaultEnabled ? "Enter new PIN / passphrase" : "Create PIN (4+ chars)"}"
              required
            />
            <input
              type="password"
              id="sec-confirm-pin"
              class="input"
              minlength="4"
              maxlength="64"
              placeholder="Confirm PIN / passphrase"
              required
            />
            <div class="security-row-actions">
              <button type="submit" class="btn btn-primary btn-xs">
                ${vaultMeta.vaultEnabled ? "Change PIN" : "Enable Vault Encryption"}
              </button>
              ${
                vaultMeta.vaultEnabled
                  ? `<button type="button" class="btn btn-danger-soft btn-xs" id="sec-disable-pin-btn">Disable PIN</button>`
                  : ""
              }
            </div>
          </form>
        </div>

        <div class="security-section">
          <div class="security-section-title">Auto-Lock &amp; Privacy Controls</div>
          <div class="form-field">
            <label class="form-label" for="sec-autolock-select">Inactivity Auto-Lock</label>
            <select id="sec-autolock-select" class="select" ${!vaultMeta.vaultEnabled ? "disabled" : ""}>
              <option value="0" ${vaultMeta.autoLockMinutes === 0 ? "selected" : ""}>Never</option>
              <option value="1" ${vaultMeta.autoLockMinutes === 1 ? "selected" : ""}>After 1 minute</option>
              <option value="5" ${vaultMeta.autoLockMinutes === 5 ? "selected" : ""}>After 5 minutes</option>
              <option value="15" ${vaultMeta.autoLockMinutes === 15 ? "selected" : ""}>After 15 minutes</option>
            </select>
          </div>
          <label class="essential-toggle-chip" style="align-self:flex-start;">
            <input type="checkbox" id="sec-lock-on-hide" ${vaultMeta.lockOnHide ? "checked" : ""} ${
              !vaultMeta.vaultEnabled ? "disabled" : ""
            } />
            <span>Lock immediately when switching tabs</span>
          </label>
          <label class="essential-toggle-chip" style="align-self:flex-start;">
            <input type="checkbox" id="sec-privacy-blur" ${vaultMeta.privacyMode ? "checked" : ""} />
            <span>Privacy Mode (blur all locations &amp; notes)</span>
          </label>
        </div>

        <div class="security-section">
          <div class="security-section-title">Encrypted Backup &amp; Restore</div>
          <p class="security-section-desc">Export a verified JSON backup or import an existing FINDORA backup safely.</p>
          <div class="security-row-actions">
            <button type="button" class="btn btn-soft btn-xs" id="sec-export-btn">Export Backup (.json)</button>
            <label class="btn btn-outline btn-xs" style="cursor:pointer;">
              Import Backup
              <input type="file" id="sec-import-file" accept=".json,application/json" hidden />
            </label>
          </div>
        </div>

        <div class="security-section">
          <div class="security-section-title">Security Activity Log</div>
          <div class="audit-log-list">${auditHtml}</div>
        </div>
      </div>
      `,
      (container) => {
        const lockBtn = container.querySelector("#sec-lock-now-btn");
        if (lockBtn) {
          lockBtn.addEventListener("click", () => {
            lockVault("Manually locked by user.");
          });
        }

        container.querySelector("#sec-pin-form").addEventListener("submit", async (e) => {
          e.preventDefault();
          const pin1 = container.querySelector("#sec-new-pin").value;
          const pin2 = container.querySelector("#sec-confirm-pin").value;
          if (pin1.length < 4) {
            showToast("PIN must be at least 4 characters.", "warning");
            return;
          }
          if (pin1 !== pin2) {
            showToast("PIN entries do not match.", "warning");
            return;
          }
          const salt = bytesToBase64(randomBytes(16));
          const material = await deriveVaultMaterial(pin1, salt);
          const wasEnabled = vaultMeta.vaultEnabled;
          vaultMeta.vaultEnabled = true;
          vaultMeta.cipherMode = material.mode;
          vaultMeta.salt = salt;
          vaultMeta.verifierHex = material.verifierHex;
          vaultMeta.failedAttempts = 0;
          vaultMeta.lockoutUntil = 0;
          activeKeyMaterial = material;
          appendAuditLog(wasEnabled ? "Vault PIN rotated" : "Vault PIN & encryption enabled");
          await persistStateAsync();
          closeModal();
          renderAll();
          showToast(wasEnabled ? "Vault PIN updated!" : "Encrypted Vault enabled!", "success");
        });

        const disableBtn = container.querySelector("#sec-disable-pin-btn");
        if (disableBtn) {
          disableBtn.addEventListener("click", async () => {
            vaultMeta.vaultEnabled = false;
            vaultMeta.salt = "";
            vaultMeta.verifierHex = "";
            activeKeyMaterial = null;
            appendAuditLog("Vault PIN protection disabled");
            await persistStateAsync();
            closeModal();
            renderAll();
            showToast("Vault PIN removed. Data stored unencrypted locally.");
          });
        }

        container.querySelector("#sec-autolock-select").addEventListener("change", (e) => {
          vaultMeta.autoLockMinutes = Number(e.target.value) || 0;
          saveMeta();
          resetAutoLockTimer();
        });

        container.querySelector("#sec-lock-on-hide").addEventListener("change", (e) => {
          vaultMeta.lockOnHide = e.target.checked;
          saveMeta();
        });

        container.querySelector("#sec-privacy-blur").addEventListener("change", (e) => {
          vaultMeta.privacyMode = e.target.checked;
          saveMeta();
          applyThemeAndPrivacy();
        });

        container.querySelector("#sec-export-btn").addEventListener("click", () => {
          const payload = {
            app: "FINDORA",
            schemaVersion: 2,
            exportedAt: new Date().toISOString(),
            data: state
          };
          const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `findora-backup-${getTodayDateString()}.json`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);
          appendAuditLog("Exported FINDORA backup");
          showToast("Backup downloaded!", "success");
        });

        container.querySelector("#sec-import-file").addEventListener("change", async (e) => {
          const file = e.target.files && e.target.files[0];
          if (!file) return;
          if (file.size > 2 * 1024 * 1024) {
            showToast("Backup file is too large (max 2MB).", "warning");
            return;
          }
          try {
            const text = await file.text();
            const parsed = sanitizePlainObject(JSON.parse(text));
            const rawData = parsed && parsed.data ? parsed.data : parsed;
            if (!rawData || !Array.isArray(rawData.categories) || !Array.isArray(rawData.memories)) {
              showToast("Invalid FINDORA backup format.", "warning");
              return;
            }
            state = normalizeState(rawData);
            appendAuditLog("Imported validated backup");
            closeModal();
            commitState(true);
            showToast("Backup restored safely!", "success");
          } catch (err) {
            console.error(err);
            showToast("Failed to parse backup file.", "warning");
          }
        });
      }
    );
  }

  function openConfirmModal(title, message, confirmLabel, onConfirm) {
    openModal(
      title,
      `
      <div class="modal-form">
        <p style="color: var(--text-secondary); font-size: 0.94rem;">${escapeHtml(message)}</p>
        <div class="modal-footer">
          <button type="button" class="btn btn-outline btn-sm" data-close-modal>Cancel</button>
          <button type="button" class="btn btn-danger btn-sm" id="confirm-modal-action">${escapeHtml(
            confirmLabel
          )}</button>
        </div>
      </div>
      `,
      (container) => {
        container.querySelector("#confirm-modal-action").addEventListener("click", () => {
          closeModal();
          onConfirm();
        });
      }
    );
  }

  /* =========================================================
     Checklist & Memory Mutations
     ========================================================= */

  function addQuickItem(name, priority = "essential") {
    const trimmed = name.trim();
    if (!trimmed) return false;
    const activeCat = getActiveCategory();
    if (!activeCat) return false;

    state.checklistItems.unshift({
      id: generateId("chk"),
      categoryId: activeCat.id,
      name: trimmed,
      note: "",
      priority,
      essential: priority === "essential",
      checked: false
    });
    commitState(true);
    showToast(`Added "${trimmed}" to ${activeCat.name}`, "success");
    return true;
  }

  function toggleChecklistItem(itemId) {
    const item = state.checklistItems.find((i) => i.id === itemId);
    if (!item) return;
    item.checked = !item.checked;
    commitState(true);
  }

  function deleteChecklistItem(itemId) {
    const index = state.checklistItems.findIndex((i) => i.id === itemId);
    if (index === -1) return;
    const removed = state.checklistItems[index];
    state.checklistItems.splice(index, 1);
    commitState(true);

    showToast(`Removed "${removed.name}"`, "default", () => {
      state.checklistItems.splice(Math.min(index, state.checklistItems.length), 0, removed);
      commitState(true);
      showToast(`Restored "${removed.name}"`, "success");
    });
  }

  /* =========================================================
     Event Binding & Initialization
     ========================================================= */

  function bindEvents() {
    // Activity listener for Auto-Lock
    ["pointerdown", "keydown", "scroll"].forEach((evt) => {
      document.addEventListener(evt, () => resetAutoLockTimer(), { passive: true });
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && vaultMeta.vaultEnabled && vaultMeta.lockOnHide && !isLocked) {
        lockVault("Auto-locked when tab hidden.");
      }
    });

    // Lock Screen Events
    const lockForm = document.getElementById("lock-unlock-form");
    const lockPinInput = document.getElementById("lock-pin-input");
    const lockErrorEl = document.getElementById("lock-error-msg");

    document.getElementById("lock-toggle-visibility").addEventListener("click", () => {
      lockPinInput.type = lockPinInput.type === "password" ? "text" : "password";
      lockPinInput.focus();
    });

    lockForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const now = Date.now();
      if (vaultMeta.lockoutUntil && now < vaultMeta.lockoutUntil) {
        const secs = Math.ceil((vaultMeta.lockoutUntil - now) / 1000);
        lockErrorEl.textContent = `Too many failed attempts. Wait ${secs}s before retrying.`;
        lockErrorEl.hidden = false;
        return;
      }

      const pin = lockPinInput.value;
      if (!pin) return;

      try {
        const useFallback = vaultMeta.cipherMode !== "aes-gcm";
        const candidate = await deriveVaultMaterial(pin, vaultMeta.salt, useFallback);
        if (candidate.verifierHex !== vaultMeta.verifierHex) {
          vaultMeta.failedAttempts = (vaultMeta.failedAttempts || 0) + 1;
          if (vaultMeta.failedAttempts >= 5) {
            vaultMeta.lockoutUntil = Date.now() + 30 * 1000;
            vaultMeta.failedAttempts = 0;
            appendAuditLog("5 failed unlock attempts (30s cooldown)");
            lockErrorEl.textContent = "Too many failed attempts. Locked for 30 seconds.";
          } else {
            appendAuditLog("Failed unlock attempt");
            lockErrorEl.textContent = `Incorrect PIN or passphrase (${5 - vaultMeta.failedAttempts} tries left).`;
          }
          saveMeta();
          lockErrorEl.hidden = false;
          lockPinInput.select();
          return;
        }

        const rawEnvelope = localStorage.getItem(VAULT_DATA_KEY);
        if (rawEnvelope) {
          const env = JSON.parse(rawEnvelope);
          if (env && env.encrypted) {
            state = normalizeState(await decryptPayload(env, candidate));
          } else {
            state = loadPlainOrLegacyState();
          }
        } else {
          state = createDefaultState();
        }

        activeKeyMaterial = candidate;
        vaultMeta.failedAttempts = 0;
        vaultMeta.lockoutUntil = 0;
        isLocked = false;
        appendAuditLog("Vault unlocked");
        applyDailyAutoResets();
        hideLockScreen();
        resetAutoLockTimer();
        renderAll();
      } catch (err) {
        console.error("Unlock error:", err);
        lockErrorEl.textContent = "Unable to decrypt vault in this browser context.";
        lockErrorEl.hidden = false;
      }
    });

    document.getElementById("lock-reset-vault-btn").addEventListener("click", () => {
      if (
        window.confirm(
          "Resetting the local vault will erase all encrypted checklists and belonging records on this device. Continue?"
        )
      ) {
        localStorage.removeItem(VAULT_DATA_KEY);
        localStorage.removeItem(VAULT_META_KEY);
        localStorage.removeItem(LEGACY_STORAGE_KEY);
        vaultMeta = createDefaultMeta();
        state = createDefaultState();
        activeKeyMaterial = null;
        isLocked = false;
        saveMeta();
        persistStateAsync();
        hideLockScreen();
        renderAll();
        showToast("Local vault reset to fresh state.");
      }
    });

    // Global click delegation
    document.addEventListener("click", (event) => {
      if (isLocked) return;
      const target = event.target;

      if (target.closest("[data-close-modal]") || target.closest("#modal-close-btn")) {
        closeModal();
        return;
      }
      if (target === modalBackdrop) {
        closeModal();
        return;
      }

      const navBtn = target.closest("[data-view]");
      if (navBtn) {
        switchView(navBtn.getAttribute("data-view"));
        return;
      }

      const brandLink = target.closest("[data-nav-target]");
      if (brandLink) {
        event.preventDefault();
        switchView(brandLink.getAttribute("data-nav-target"));
        return;
      }

      const jumpBtn = target.closest("[data-jump-view]");
      if (jumpBtn) {
        switchView(jumpBtn.getAttribute("data-jump-view"));
        return;
      }

      if (target.closest("#dash-view-missing-btn")) {
        memoryZoneFilter = "missing";
        switchView("memory");
        return;
      }

      const catBtn = target.closest("[data-select-category]");
      if (catBtn) {
        state.activeCategoryId = catBtn.getAttribute("data-select-category");
        commitState(true);
        return;
      }

      const toggleBtn = target.closest("[data-toggle-item]");
      if (toggleBtn) {
        toggleChecklistItem(toggleBtn.getAttribute("data-toggle-item"));
        return;
      }

      const editItemBtn = target.closest("[data-edit-item]");
      if (editItemBtn) {
        const item = state.checklistItems.find((i) => i.id === editItemBtn.getAttribute("data-edit-item"));
        if (item) openAddOrEditItemModal(item);
        return;
      }

      const delItemBtn = target.closest("[data-delete-item]");
      if (delItemBtn) {
        deleteChecklistItem(delItemBtn.getAttribute("data-delete-item"));
        return;
      }

      const filterBtn = target.closest("[data-filter]");
      if (filterBtn) {
        state.checklistFilter = filterBtn.getAttribute("data-filter");
        commitState(true);
        return;
      }

      const zoneBtn = target.closest("[data-zone-filter]");
      if (zoneBtn) {
        memoryZoneFilter = zoneBtn.getAttribute("data-zone-filter");
        renderMemory();
        return;
      }

      const revealBtn = target.closest("[data-toggle-reveal-memory]");
      if (revealBtn) {
        const id = revealBtn.getAttribute("data-toggle-reveal-memory");
        if (revealedMemoryIds.has(id)) {
          revealedMemoryIds.delete(id);
        } else {
          revealedMemoryIds.add(id);
        }
        renderMemory();
        return;
      }

      const histBtn = target.closest("[data-history-memory]");
      if (histBtn) {
        const mem = state.memories.find((m) => m.id === histBtn.getAttribute("data-history-memory"));
        if (mem) openMemoryHistoryModal(mem);
        return;
      }

      const missingBtn = target.closest("[data-toggle-missing-memory]");
      if (missingBtn) {
        const mem = state.memories.find((m) => m.id === missingBtn.getAttribute("data-toggle-missing-memory"));
        if (!mem) return;
        mem.isMissing = !mem.isMissing;
        mem.zone = mem.isMissing ? "Missing" : "Home";
        mem.updatedAt = new Date().toISOString();
        commitState(true);
        showToast(
          mem.isMissing ? `Flagged "${mem.name}" as Missing` : `Marked "${mem.name}" as Found!`,
          mem.isMissing ? "warning" : "success"
        );
        return;
      }

      const quickMemBtn = target.closest("[data-quick-update-memory]");
      if (quickMemBtn) {
        const mem = state.memories.find((m) => m.id === quickMemBtn.getAttribute("data-quick-update-memory"));
        if (mem) openMemoryModal(mem, true);
        return;
      }

      const editMemBtn = target.closest("[data-edit-memory]");
      if (editMemBtn) {
        const mem = state.memories.find((m) => m.id === editMemBtn.getAttribute("data-edit-memory"));
        if (mem) openMemoryModal(mem, false);
        return;
      }

      const delMemBtn = target.closest("[data-delete-memory]");
      if (delMemBtn) {
        const memIdx = state.memories.findIndex((m) => m.id === delMemBtn.getAttribute("data-delete-memory"));
        if (memIdx === -1) return;
        const mem = state.memories[memIdx];
        openConfirmModal(
          "Delete Belonging Record?",
          `Remove "${mem.name}" from your Last-Seen Memory log?`,
          "Delete",
          () => {
            state.memories.splice(memIdx, 1);
            commitState(true);
            showToast(`Deleted "${mem.name}"`, "default", () => {
              state.memories.splice(Math.min(memIdx, state.memories.length), 0, mem);
              commitState(true);
              showToast(`Restored "${mem.name}"`, "success");
            });
          }
        );
        return;
      }

      if (target.closest("#confirm-departure-btn")) {
        const cat = getActiveCategory();
        if (!cat) return;
        const essentials = getCategoryItems(cat.id).filter((i) => i.priority === "essential");
        state.departureHistory.unshift({
          id: generateId("dep"),
          categoryName: cat.name,
          categoryIcon: cat.icon,
          packedCount: essentials.filter((i) => i.checked).length,
          totalEssentials: essentials.length,
          timestamp: new Date().toISOString()
        });
        state.departureHistory = state.departureHistory.slice(0, 20);
        commitState(true);
        showToast(`Departure logged for ${cat.name}! Safe trip!`, "success");
        return;
      }

      if (target.closest("#dash-empty-add-mem")) {
        openMemoryModal(null, false);
      }
    });

    // Global Keyboard Shortcuts (Escape & Ctrl/Cmd+K)
    document.addEventListener("keydown", (event) => {
      if (isLocked) return;
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openGlobalSearchModal();
        return;
      }
      if (event.key === "Escape" && !modalBackdrop.hidden) {
        closeModal();
      }
    });

    // Header utility & security buttons
    document.getElementById("header-search-btn").addEventListener("click", openGlobalSearchModal);
    document.getElementById("hero-search-btn").addEventListener("click", openGlobalSearchModal);

    document.getElementById("header-privacy-btn").addEventListener("click", () => {
      vaultMeta.privacyMode = !vaultMeta.privacyMode;
      saveMeta();
      applyThemeAndPrivacy();
      showToast(vaultMeta.privacyMode ? "Privacy Blur enabled" : "Privacy Blur off");
    });

    document.getElementById("header-theme-btn").addEventListener("click", () => {
      vaultMeta.theme = vaultMeta.theme === "dark" ? "light" : "dark";
      saveMeta();
      applyThemeAndPrivacy();
    });

    document.getElementById("header-security-btn").addEventListener("click", openSecurityCenterModal);
    document.getElementById("hero-security-chip").addEventListener("click", openSecurityCenterModal);
    document.getElementById("header-lock-now-btn").addEventListener("click", () => {
      lockVault("Manually locked by user.");
    });

    // Header & Hero CTA buttons
    document.getElementById("header-departure-btn").addEventListener("click", () => switchView("departure"));
    document.getElementById("hero-departure-btn").addEventListener("click", () => switchView("departure"));
    document.getElementById("hero-log-item-btn").addEventListener("click", () => openMemoryModal(null, false));

    // Dashboard Quick Add
    const dashQuickInput = document.getElementById("dashboard-quick-add-input");
    const submitDashQuickAdd = () => {
      if (addQuickItem(dashQuickInput.value, "essential")) {
        dashQuickInput.value = "";
      }
    };
    document.getElementById("dashboard-quick-add-btn").addEventListener("click", submitDashQuickAdd);
    dashQuickInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        submitDashQuickAdd();
      }
    });

    // Templates, Category creation, rename, duplicate, delete
    document.getElementById("dashboard-templates-btn").addEventListener("click", openTemplatesModal);
    document.getElementById("checklist-templates-btn").addEventListener("click", openTemplatesModal);
    document.getElementById("add-category-btn").addEventListener("click", () => openCategoryModal(null));
    document.getElementById("checklist-new-cat-btn").addEventListener("click", () => openCategoryModal(null));
    document.getElementById("checklist-add-item-btn").addEventListener("click", () => openAddOrEditItemModal(null));

    document.getElementById("toggle-autoreset-btn").addEventListener("click", () => {
      const cat = getActiveCategory();
      if (!cat) return;
      cat.autoResetDaily = !cat.autoResetDaily;
      cat.lastResetDate = getTodayDateString();
      commitState(true);
      showToast(`Daily auto-reset ${cat.autoResetDaily ? "enabled" : "disabled"} for ${cat.name}`);
    });

    document.getElementById("duplicate-category-btn").addEventListener("click", () => {
      const cat = getActiveCategory();
      if (!cat) return;
      const copyId = generateId("cat");
      state.categories.push({
        id: copyId,
        name: `${cat.name} Copy`.slice(0, 32),
        icon: cat.icon,
        isBuiltIn: false,
        autoResetDaily: cat.autoResetDaily,
        lastResetDate: getTodayDateString()
      });
      getCategoryItems(cat.id).forEach((item) => {
        state.checklistItems.push({
          ...item,
          id: generateId("chk"),
          categoryId: copyId,
          checked: false
        });
      });
      state.activeCategoryId = copyId;
      commitState(true);
      showToast(`Duplicated "${cat.name}"`, "success");
    });

    document.getElementById("rename-category-btn").addEventListener("click", () => {
      const cat = getActiveCategory();
      if (cat && !cat.isBuiltIn) openCategoryModal(cat);
    });

    document.getElementById("delete-category-btn").addEventListener("click", () => {
      const cat = getActiveCategory();
      if (!cat || cat.isBuiltIn || state.categories.length <= 1) return;
      openConfirmModal(
        "Delete Custom Category?",
        `Delete "${cat.name}" and all checklist items inside it?`,
        "Delete Category",
        () => {
          state.categories = state.categories.filter((c) => c.id !== cat.id);
          state.checklistItems = state.checklistItems.filter((i) => i.categoryId !== cat.id);
          state.activeCategoryId = state.categories[0].id;
          commitState(true);
          showToast(`Deleted "${cat.name}" category`);
        }
      );
    });

    document.getElementById("check-all-btn").addEventListener("click", () => {
      const cat = getActiveCategory();
      if (!cat) return;
      state.checklistItems.forEach((item) => {
        if (item.categoryId === cat.id) item.checked = true;
      });
      commitState(true);
      showToast(`Checked all items in ${cat.name}`, "success");
    });

    document.getElementById("reset-checks-btn").addEventListener("click", () => {
      const cat = getActiveCategory();
      if (!cat) return;
      state.checklistItems.forEach((item) => {
        if (item.categoryId === cat.id) item.checked = false;
      });
      commitState(true);
      showToast(`Reset checks for ${cat.name}`);
    });

    document.getElementById("checklist-inline-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("checklist-inline-input");
      const priority = document.getElementById("checklist-inline-priority").value;
      if (addQuickItem(input.value, priority)) {
        input.value = "";
      }
    });

    document.getElementById("memory-add-btn").addEventListener("click", () => openMemoryModal(null, false));

    const memorySearchInput = document.getElementById("memory-search-input");
    memorySearchInput.addEventListener("input", (e) => {
      memorySearchQuery = e.target.value;
      renderMemory();
    });

    document.getElementById("memory-search-clear").addEventListener("click", () => {
      memorySearchQuery = "";
      memorySearchInput.value = "";
      renderMemory();
      memorySearchInput.focus();
    });

    document.getElementById("departure-category-select").addEventListener("change", (e) => {
      state.activeCategoryId = e.target.value;
      commitState(true);
    });

    document.getElementById("departure-check-all-btn").addEventListener("click", () => {
      const cat = getActiveCategory();
      if (!cat) return;
      state.checklistItems.forEach((item) => {
        if (item.categoryId === cat.id && (item.priority === "essential" || item.priority === "recommended")) {
          item.checked = true;
        }
      });
      commitState(true);
      showToast(`All ${cat.name} priority items marked ready!`, "success");
    });

    document.getElementById("clear-departure-history-btn").addEventListener("click", () => {
      state.departureHistory = [];
      commitState(true);
      showToast("Cleared departure log");
    });
  }

  /* =========================================================
     Initialize App
     ========================================================= */

  function init() {
    applyThemeAndPrivacy();
    bindEvents();

    if (vaultMeta.vaultEnabled) {
      isLocked = true;
      showLockScreen("Enter your PIN or passphrase to decrypt your local vault.");
    } else {
      isLocked = false;
      state = loadPlainOrLegacyState();
      applyDailyAutoResets();
      hideLockScreen();
      renderAll();
    }
  }

  init();
})();
