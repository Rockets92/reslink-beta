const DATA_KEY = "reslink:data:v1";
const MAX_UPLOAD_BYTES = 450 * 1024;

let memoryState = createDefaultState();

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "600"
};

class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: CORS_HEADERS
      });
    }

    try {
      const url = new URL(request.url);
      const path = normalizePath(url.pathname);

      if (path === "/") {
        return jsonResponse({
          service: "reslink-worker",
          status: "ok",
          docs: "/api/bootstrap"
        });
      }

      if (path === "/api/bootstrap" && request.method === "GET") {
        return handleBootstrap(env);
      }

      if (path === "/api/links" && request.method === "GET") {
        return handleListLinks(env);
      }

      if (path === "/api/rows" && request.method === "POST") {
        return handleSaveRow(request, env);
      }

      if (path === "/api/sublinks" && request.method === "POST") {
        return handleSaveSublink(request, env);
      }

      if (path === "/api/reorder" && request.method === "POST") {
        return handleReorder(request, env);
      }

      if (path === "/api/upload-image" && request.method === "POST") {
        return handleUploadImage(request);
      }

      const rowDelete = path.match(/^\/api\/rows\/([^/]+)$/);
      if (rowDelete && request.method === "DELETE") {
        return handleDeleteRow(env, decodeURIComponent(rowDelete[1]));
      }

      const subDelete = path.match(/^\/api\/rows\/([^/]+)\/sublinks\/([^/]+)$/);
      if (subDelete && request.method === "DELETE") {
        return handleDeleteSublink(
          env,
          decodeURIComponent(subDelete[1]),
          decodeURIComponent(subDelete[2])
        );
      }

      throw new ApiError(404, "NOT_FOUND", "Endpoint non trovato");
    } catch (error) {
      if (error instanceof ApiError) {
        return jsonResponse(
          {
            error: {
              code: error.code,
              message: error.message,
              details: error.details ?? null
            }
          },
          error.status
        );
      }

      return jsonResponse(
        {
          error: {
            code: "INTERNAL_ERROR",
            message: "Errore interno del Worker"
          }
        },
        500
      );
    }
  }
};

async function handleBootstrap(env) {
  const storage = env.RESLINK_KV ? "kv" : "memory";

  return jsonResponse({
    service: "reslink-worker",
    version: "1.0.0",
    capabilities: {
      imageUpload: true,
      storage
    },
    profile: {
      title: "ResLink personale",
      subtitle: "Worker personale collegato",
      accent: "teal"
    }
  });
}

async function handleListLinks(env) {
  const state = await readState(env);
  return jsonResponse({
    updatedAt: state.updatedAt,
    rows: state.rows
  });
}

async function handleSaveRow(request, env) {
  const payload = await readJson(request);

  const title = parseText(payload.title, "title", 60);
  const primaryInput = parseObject(payload.primary, "primary");

  const primaryTitle = parseText(primaryInput.title, "primary.title", 60);
  const primaryUrl = parseUrl(primaryInput.url, "primary.url");
  const primaryImageUrl = parseOptionalUrl(primaryInput.imageUrl, "primary.imageUrl");

  const state = await readState(env);
  const existingRowId = payload.id ? parseId(payload.id, "id") : null;

  if (existingRowId) {
    const found = state.rows.find((row) => row.id === existingRowId);
    if (!found) {
      throw new ApiError(404, "ROW_NOT_FOUND", "Riga non trovata");
    }

    found.title = title;
    found.primary.title = primaryTitle;
    found.primary.url = primaryUrl;
    found.primary.imageUrl = primaryImageUrl;
    state.updatedAt = nowIso();

    await writeState(env, state);
    return jsonResponse({ row: found });
  }

  const rowId = `row_${crypto.randomUUID()}`;
  const rowPosition = state.rows.length;

  const newRow = {
    id: rowId,
    title,
    position: rowPosition,
    primary: {
      id: `main_${crypto.randomUUID()}`,
      title: primaryTitle,
      url: primaryUrl,
      imageUrl: primaryImageUrl,
      position: 0
    },
    sublinks: []
  };

  state.rows.push(newRow);
  state.updatedAt = nowIso();

  await writeState(env, state);
  return jsonResponse({ row: newRow });
}

async function handleDeleteRow(env, rowId) {
  const normalizedRowId = parseId(rowId, "rowId");
  const state = await readState(env);

  const originalSize = state.rows.length;
  state.rows = state.rows.filter((row) => row.id !== normalizedRowId);

  if (state.rows.length === originalSize) {
    throw new ApiError(404, "ROW_NOT_FOUND", "Riga non trovata");
  }

  state.rows = reindexRows(state.rows);
  state.updatedAt = nowIso();

  await writeState(env, state);
  return jsonResponse({ ok: true });
}

async function handleSaveSublink(request, env) {
  const payload = await readJson(request);

  const rowId = parseId(payload.rowId, "rowId");
  const title = parseText(payload.title, "title", 60);
  const linkUrl = parseUrl(payload.url, "url");
  const imageUrl = parseOptionalUrl(payload.imageUrl, "imageUrl");

  const state = await readState(env);
  const row = state.rows.find((item) => item.id === rowId);

  if (!row) {
    throw new ApiError(404, "ROW_NOT_FOUND", "Riga non trovata");
  }

  const maybeId = payload.id ? parseId(payload.id, "id") : null;

  if (maybeId) {
    const existing = row.sublinks.find((item) => item.id === maybeId);
    if (!existing) {
      throw new ApiError(404, "SUBLINK_NOT_FOUND", "Sottolink non trovato");
    }

    existing.title = title;
    existing.url = linkUrl;
    existing.imageUrl = imageUrl;
  } else {
    row.sublinks.push({
      id: `sub_${crypto.randomUUID()}`,
      title,
      url: linkUrl,
      imageUrl,
      position: row.sublinks.length
    });
  }

  row.sublinks = reindexSublinks(row.sublinks);
  state.updatedAt = nowIso();

  await writeState(env, state);
  return jsonResponse({ row });
}

async function handleDeleteSublink(env, rowId, sublinkId) {
  const normalizedRowId = parseId(rowId, "rowId");
  const normalizedSublinkId = parseId(sublinkId, "sublinkId");

  const state = await readState(env);
  const row = state.rows.find((item) => item.id === normalizedRowId);
  if (!row) {
    throw new ApiError(404, "ROW_NOT_FOUND", "Riga non trovata");
  }

  const previousLength = row.sublinks.length;
  row.sublinks = row.sublinks.filter((item) => item.id !== normalizedSublinkId);

  if (row.sublinks.length === previousLength) {
    throw new ApiError(404, "SUBLINK_NOT_FOUND", "Sottolink non trovato");
  }

  row.sublinks = reindexSublinks(row.sublinks);
  state.updatedAt = nowIso();

  await writeState(env, state);
  return jsonResponse({ row });
}

async function handleReorder(request, env) {
  const payload = await readJson(request);
  const state = await readState(env);

  if (Array.isArray(payload.rowOrder)) {
    state.rows = applyRowOrder(state.rows, payload.rowOrder);
  }

  if (payload.sublinkOrder && typeof payload.sublinkOrder === "object") {
    const rowId = parseId(payload.sublinkOrder.rowId, "sublinkOrder.rowId");
    const orderedIds = parseStringArray(payload.sublinkOrder.orderedIds, "sublinkOrder.orderedIds");

    const row = state.rows.find((item) => item.id === rowId);
    if (!row) {
      throw new ApiError(404, "ROW_NOT_FOUND", "Riga non trovata");
    }

    row.sublinks = applySublinkOrder(row.sublinks, orderedIds);
  }

  state.updatedAt = nowIso();
  await writeState(env, state);
  return jsonResponse({ ok: true });
}

async function handleUploadImage(request) {
  const form = await request.formData();
  const file = form.get("file");

  if (!(file instanceof File)) {
    throw new ApiError(400, "INVALID_FILE", "File immagine mancante");
  }

  if (!file.type.startsWith("image/")) {
    throw new ApiError(400, "INVALID_FILE_TYPE", "Il file deve essere un'immagine");
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new ApiError(413, "FILE_TOO_LARGE", "Immagine troppo grande: max 450KB");
  }

  const buffer = await file.arrayBuffer();
  const base64 = arrayBufferToBase64(buffer);
  const dataUrl = `data:${file.type};base64,${base64}`;

  return jsonResponse({
    url: dataUrl,
    warning: "Le immagini sono salvate inline nei dati del profilo"
  });
}

function normalizePath(pathname) {
  if (!pathname || pathname === "/") {
    return "/";
  }
  return pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}

function nowIso() {
  return new Date().toISOString();
}

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload, null, 2), {
    status,
    headers: {
      ...CORS_HEADERS,
      "Content-Type": "application/json; charset=utf-8"
    }
  });
}

async function readState(env) {
  if (env.RESLINK_KV) {
    const raw = await env.RESLINK_KV.get(DATA_KEY);
    if (!raw) {
      const created = createDefaultState();
      await env.RESLINK_KV.put(DATA_KEY, JSON.stringify(created));
      return created;
    }

    try {
      const parsed = JSON.parse(raw);
      return sanitizeState(parsed);
    } catch {
      const reset = createDefaultState();
      await env.RESLINK_KV.put(DATA_KEY, JSON.stringify(reset));
      return reset;
    }
  }

  return clone(memoryState);
}

async function writeState(env, state) {
  const clean = sanitizeState(state);
  if (env.RESLINK_KV) {
    await env.RESLINK_KV.put(DATA_KEY, JSON.stringify(clean));
    return;
  }

  memoryState = clone(clean);
}

function createDefaultState() {
  return {
    updatedAt: nowIso(),
    rows: [
      {
        id: "row_welcome",
        title: "Partenza rapida",
        position: 0,
        primary: {
          id: "main_welcome",
          title: "Cloudflare Dashboard",
          url: "https://dash.cloudflare.com/",
          imageUrl:
            "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=500&q=80",
          position: 0
        },
        sublinks: [
          {
            id: "sub_docs",
            title: "Documentazione Cloudflare",
            url: "https://developers.cloudflare.com/workers/",
            imageUrl:
              "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=500&q=80",
            position: 0
          },
          {
            id: "sub_reslink",
            title: "Frontend ResLink",
            url: "https://example.pages.dev",
            imageUrl:
              "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=500&q=80",
            position: 1
          }
        ]
      }
    ]
  };
}

function sanitizeState(input) {
  const fallback = createDefaultState();
  if (!input || typeof input !== "object") {
    return fallback;
  }

  const rows = Array.isArray(input.rows)
    ? input.rows
        .filter((row) => row && typeof row === "object")
        .map((row, rowIndex) => {
          const rowId = typeof row.id === "string" ? row.id : `row_${crypto.randomUUID()}`;
          const rowTitle = typeof row.title === "string" && row.title.trim() ? row.title.trim() : "Riga";

          const primary = row.primary && typeof row.primary === "object" ? row.primary : {};

          const primaryTitle =
            typeof primary.title === "string" && primary.title.trim() ? primary.title.trim() : "Link principale";
          const primaryUrl = isSafeUrl(primary.url) ? primary.url : "https://example.com";
          const primaryImageUrl = sanitizeImageUrl(
            primary.imageUrl,
            "https://images.unsplash.com/photo-1522199710521-72d69614c702?auto=format&fit=crop&w=500&q=80"
          );

          const sublinks = Array.isArray(row.sublinks)
            ? row.sublinks
                .filter((item) => item && typeof item === "object")
                .map((item, index) => ({
                  id: typeof item.id === "string" ? item.id : `sub_${crypto.randomUUID()}`,
                  title: typeof item.title === "string" && item.title.trim() ? item.title.trim() : "Sottolink",
                  url: isSafeUrl(item.url) ? item.url : "https://example.com",
                  imageUrl: sanitizeImageUrl(
                    item.imageUrl,
                    "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=500&q=80"
                  ),
                  position: index
                }))
            : [];

          return {
            id: rowId,
            title: rowTitle,
            position: rowIndex,
            primary: {
              id: typeof primary.id === "string" ? primary.id : `main_${crypto.randomUUID()}`,
              title: primaryTitle,
              url: primaryUrl,
              imageUrl: primaryImageUrl,
              position: 0
            },
            sublinks
          };
        })
    : fallback.rows;

  return {
    updatedAt: typeof input.updatedAt === "string" ? input.updatedAt : nowIso(),
    rows
  };
}

function applyRowOrder(rows, rowOrder) {
  const normalizedIds = parseStringArray(rowOrder, "rowOrder");
  const map = new Map(rows.map((row) => [row.id, row]));

  const reordered = [];

  for (const id of normalizedIds) {
    const row = map.get(id);
    if (row) {
      reordered.push(row);
      map.delete(id);
    }
  }

  for (const row of map.values()) {
    reordered.push(row);
  }

  return reindexRows(reordered);
}

function applySublinkOrder(sublinks, orderedIds) {
  const normalizedIds = parseStringArray(orderedIds, "orderedIds");
  const map = new Map(sublinks.map((item) => [item.id, item]));

  const reordered = [];
  for (const id of normalizedIds) {
    const item = map.get(id);
    if (item) {
      reordered.push(item);
      map.delete(id);
    }
  }

  for (const item of map.values()) {
    reordered.push(item);
  }

  return reindexSublinks(reordered);
}

function reindexRows(rows) {
  return rows.map((row, index) => ({ ...row, position: index }));
}

function reindexSublinks(sublinks) {
  return sublinks.map((item, index) => ({ ...item, position: index }));
}

async function readJson(request) {
  try {
    return await request.json();
  } catch {
    throw new ApiError(400, "INVALID_JSON", "Body JSON non valido");
  }
}

function parseObject(value, field) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new ApiError(400, "VALIDATION_ERROR", `Campo ${field} non valido`);
  }
  return value;
}

function parseText(value, field, maxLength) {
  if (typeof value !== "string") {
    throw new ApiError(400, "VALIDATION_ERROR", `Campo ${field} obbligatorio`);
  }

  const text = value.trim();
  if (!text) {
    throw new ApiError(400, "VALIDATION_ERROR", `Campo ${field} vuoto`);
  }

  if (text.length > maxLength) {
    throw new ApiError(400, "VALIDATION_ERROR", `Campo ${field} troppo lungo`);
  }

  return text;
}

function parseId(value, field) {
  if (typeof value !== "string") {
    throw new ApiError(400, "VALIDATION_ERROR", `Campo ${field} obbligatorio`);
  }

  const trimmed = value.trim();
  if (!trimmed) {
    throw new ApiError(400, "VALIDATION_ERROR", `Campo ${field} vuoto`);
  }

  return trimmed;
}

function parseUrl(value, field) {
  if (typeof value !== "string") {
    throw new ApiError(400, "VALIDATION_ERROR", `Campo ${field} obbligatorio`);
  }

  const trimmed = value.trim();
  if (!isSafeUrl(trimmed)) {
    throw new ApiError(400, "VALIDATION_ERROR", `Campo ${field} deve essere un URL valido`);
  }

  return trimmed;
}

function parseOptionalUrl(value, field) {
  if (value === undefined || value === null) {
    return "";
  }

  if (typeof value !== "string") {
    throw new ApiError(400, "VALIDATION_ERROR", `Campo ${field} non valido`);
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return "";
  }

  if (!isSafeUrl(trimmed)) {
    throw new ApiError(400, "VALIDATION_ERROR", `Campo ${field} deve essere un URL valido`);
  }

  return trimmed;
}

function sanitizeImageUrl(value, fallback) {
  if (typeof value === "string" && value.trim() === "") {
    return "";
  }

  return isSafeUrl(value) ? value : fallback;
}

function parseStringArray(value, field) {
  if (!Array.isArray(value)) {
    throw new ApiError(400, "VALIDATION_ERROR", `Campo ${field} deve essere un array`);
  }

  return value.map((item) => parseId(item, field));
}

function isSafeUrl(value) {
  if (typeof value !== "string") {
    return false;
  }

  if (value.startsWith("data:image/")) {
    return true;
  }

  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = "";

  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    const chunk = bytes.subarray(offset, offset + chunkSize);
    let local = "";
    for (let i = 0; i < chunk.length; i += 1) {
      local += String.fromCharCode(chunk[i]);
    }
    binary += local;
  }

  return btoa(binary);
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}
