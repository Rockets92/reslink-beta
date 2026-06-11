# Contratto API Frontend <-> Worker personale

Questo documento definisce il contratto minimo tra frontend comune ResLink e Worker personale dell'utente.

## Regole generali
- Base URL: URL pubblico del Worker utente, ad esempio https://nome-worker.utente.workers.dev
- Formato risposte: JSON
- Content-Type richiesto per JSON: application/json
- CORS: il Worker deve sempre rispondere con Access-Control-Allow-Origin: *
- Errori: formato standard

Formato errori:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Campo title obbligatorio",
    "details": null
  }
}
```

## Endpoint

## GET /api/bootstrap
Scopo: verifica connettivita e capability del Worker.

Risposta 200:

```json
{
  "service": "reslink-worker",
  "version": "1.0.0",
  "capabilities": {
    "imageUpload": true,
    "storage": "kv"
  },
  "profile": {
    "title": "ResLink personale",
    "subtitle": "Worker personale collegato",
    "accent": "teal"
  }
}
```

## GET /api/links
Scopo: ottenere tutte le righe con link principale + sottolink.

Risposta 200:

```json
{
  "updatedAt": "2026-06-10T10:00:00.000Z",
  "rows": [
    {
      "id": "row_1",
      "title": "Lavoro",
      "position": 0,
      "primary": {
        "id": "main_1",
        "title": "Notion",
        "url": "https://notion.so",
        "imageUrl": "https://...",
        "position": 0
      },
      "sublinks": [
        {
          "id": "sub_1",
          "title": "Gmail",
          "url": "https://mail.google.com",
          "imageUrl": "https://...",
          "position": 0
        }
      ]
    }
  ]
}
```

## POST /api/rows
Scopo: crea o aggiorna una riga.

Body creazione:

```json
{
  "title": "Lavoro",
  "primary": {
    "title": "Notion",
    "url": "https://notion.so",
    "imageUrl": "https://..."
  }
}
```

Body aggiornamento:

```json
{
  "id": "row_1",
  "title": "Lavoro e studio",
  "primary": {
    "title": "Notion",
    "url": "https://notion.so",
    "imageUrl": "https://..."
  }
}
```

Risposta 200:

```json
{
  "row": {
    "id": "row_1",
    "title": "Lavoro",
    "position": 0,
    "primary": {
      "id": "main_1",
      "title": "Notion",
      "url": "https://notion.so",
      "imageUrl": "https://...",
      "position": 0
    },
    "sublinks": []
  }
}
```

## DELETE /api/rows/:rowId
Scopo: elimina una riga e i suoi sottolink.

Risposta 200:

```json
{
  "ok": true
}
```

## POST /api/sublinks
Scopo: crea o aggiorna un sottolink.

Body creazione:

```json
{
  "rowId": "row_1",
  "title": "Gmail",
  "url": "https://mail.google.com",
  "imageUrl": "https://..."
}
```

Body aggiornamento:

```json
{
  "id": "sub_1",
  "rowId": "row_1",
  "title": "Gmail personale",
  "url": "https://mail.google.com",
  "imageUrl": "https://..."
}
```

Risposta 200:

```json
{
  "row": {
    "id": "row_1",
    "title": "Lavoro",
    "position": 0,
    "primary": {
      "id": "main_1",
      "title": "Notion",
      "url": "https://notion.so",
      "imageUrl": "https://...",
      "position": 0
    },
    "sublinks": [
      {
        "id": "sub_1",
        "title": "Gmail",
        "url": "https://mail.google.com",
        "imageUrl": "https://...",
        "position": 0
      }
    ]
  }
}
```

## DELETE /api/rows/:rowId/sublinks/:sublinkId
Scopo: elimina un sottolink.

Risposta 200:

```json
{
  "row": {
    "id": "row_1",
    "title": "Lavoro",
    "position": 0,
    "primary": {
      "id": "main_1",
      "title": "Notion",
      "url": "https://notion.so",
      "imageUrl": "https://...",
      "position": 0
    },
    "sublinks": []
  }
}
```

## POST /api/reorder
Scopo: riordinare righe o sottolink.

Body righe:

```json
{
  "rowOrder": ["row_2", "row_1", "row_3"]
}
```

Body sottolink:

```json
{
  "sublinkOrder": {
    "rowId": "row_1",
    "orderedIds": ["sub_2", "sub_1", "sub_3"]
  }
}
```

Risposta 200:

```json
{
  "ok": true
}
```

## POST /api/upload-image
Scopo: upload immagine semplificato, ritorna Data URL (base64) pronto all'uso.

Request: multipart/form-data con campo file.

Risposta 200:

```json
{
  "url": "data:image/png;base64,iVBOR...",
  "warning": "Le immagini sono salvate inline nei dati del profilo"
}
```

Possibili errori:
- INVALID_FILE
- INVALID_FILE_TYPE
- FILE_TOO_LARGE

## CORS richiesto
Il Worker deve rispondere a OPTIONS con status 204 e header:
- Access-Control-Allow-Origin: *
- Access-Control-Allow-Methods: GET,POST,DELETE,OPTIONS
- Access-Control-Allow-Headers: Content-Type
