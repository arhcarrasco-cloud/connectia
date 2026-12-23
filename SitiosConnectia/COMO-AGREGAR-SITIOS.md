# Sitios Connectia — archivo fuente y cómo agregar más

**Liga viva:** https://connectia.mx/SitiosConnectia/
**File de venta:** `Sitios-Connectia-File-de-Venta.pdf` (se regenera con un comando)

---

## Dónde vive cada cosa

| Archivo | Qué es |
|---|---|
| `data/oportunidades.json` | **La fuente de verdad.** Aquí viven los 46 sitios. Editando esto cambia el sitio web Y el PDF. |
| `data/videos.json` | Los 13 videos de la pestaña Videos (mp4 en `assets/videos/`; no usar ligas de Drive privadas: el visitante no las ve). |
| `assets/sitios/` | Las fotos con el mockup de campaña aplicado. |
| `index.html` | El sitio. No necesitas tocarlo para agregar sitios. |
| `build_pdf.py` | Genera el file de venta desde el JSON. |

---

## Agregar un sitio nuevo

**1.** Deja la foto en `assets/sitios/` (JPG, horizontal, mínimo 1600 px de ancho).

**2.** Abre `data/oportunidades.json` y copia este bloque al final de la lista (antes del `]`), poniéndole coma al bloque anterior:

```json
{
  "id": "OPP-NUEVO",
  "cat": "landmark",
  "titulo": "Nombre del sitio · Zona",
  "ubic": "Avenida y cruce · Ciudad",
  "medidas": "20.00 × 6.00 m",
  "imp": "alto",
  "impMes": 3000000,
  "aud": "NSE ABC+ · Zona",
  "obj": "Qué logra este sitio en una línea",
  "beneficio": "Por qué le conviene al cliente, en dos líneas.",
  "estatus": "disponible",
  "campanas": ["Buen Fin", "Hot Sale"],
  "foto": "assets/sitios/OPP-NUEVO.jpg",
  "fotos": [{"src": "assets/sitios/OPP-NUEVO-2.jpg"}, {"src": "assets/sitios/OPP-NUEVO-marca.jpg", "mockup": "Marca"}],
  "interes": [{"n": "Metro Mixcoac", "m": 350}],
  "dir": "Dirección completa para el mapa",
  "lat": 19.4200,
  "lng": -99.1600
}
```

**3.** Corre en la Terminal:

```bash
cd ~/Documents/Claude/projects/"Plataforma Recorridos"/SitiosConnectia
python3 build_pdf.py
```

**4.** Publica (mismo repo que connectia.mx):

```bash
cd ~/ruta/al/clon/de/connectia
cp -R ~/Documents/Claude/projects/"Plataforma Recorridos"/SitiosConnectia .
git add SitiosConnectia && git commit -m "Sitios Connectia" && git push
```

---

## Diccionario de campos

| Campo | Valores | Nota |
|---|---|---|
| `id` | texto único | No repetir. Se usa para la selección del cliente. |
| `cat` | `landmark` · `muro` · `mega` · `dooh` | Define el filtro donde aparece. |
| `mockup` | nombre de la marca | Opcional. La foto principal es un montaje: muestra la etiqueta SIMULACIÓN. |
| `fotos` | lista de `{src, mockup}` | Opcional. Fotos extra de la ficha. |
| `interes` | lista de `{n, m}` | Sitios de interés: nombre y distancia en metros. El más cercano sale en la tarjeta. |
| `imp` | `alto` · `medio` · `tactico` | Solo pinta el color del chip. |
| `impMes` | número | Impactos de la presentación. `4100000` se muestra como `4.1 M`. |
| `disp` | `Todo 2027` · `Marzo a diciembre de 2027` · `Ocupado todo 2027` | Opcional. Disponibilidad 2027 en la ficha. |
| `estatus` | `disponible` · `bloqueada` · `no_disponible` | Semáforo verde / naranja / rojo. |
| `campanas` | lista de textos | Chips amarillos al pie de la ficha. |
| `lat` / `lng` | decimales | Alimentan el botón "Ver en mapa" (Geonexa). |
| `video` | ID de Drive o ruta .mp4 | Opcional. Agrega el botón "Ver video". |
| `pdf` | URL | Opcional. Agrega el botón "Ver presentación". |
| `gallery` | lista de rutas | Opcional. Mosaico de fotos extra (lo usa el paquete DOOH). |
| `specs` | objeto | Opcional. Ficha técnica: `material`, `vista`, `orientacion`, `nse`, `iluminacion`, `clasificacion`, `anchor`, `marcas`, `zonas` (lista). Aparece en la ficha y en el PDF. |
| `pantallas` / `incluye` | listas | Opcional. Solo para paquetes (tabla por pantalla y bullets de "qué incluye"). |

Las `specs` de los 29 sitios que vienen de PDF se extrajeron con `_fuentes/specs_pdfs.py`.
Si agregas un sitio a mano, puedes escribir el objeto `specs` directamente.

---

## Agregar un video

En `data/videos.json`:

```json
{
  "id": "v14",
  "titulo": "Nombre del caso",
  "cat": "Landmark",
  "drive": "1AbCdEfGhIjKlMnOpQrStUvWxYz",
  "poster": "assets/sitios/OPP-NUEVO.jpg",
  "desc": "Una línea de contexto."
}
```

- `drive` = el ID del archivo en Google Drive (el pedazo entre `/d/` y `/view` de la liga).
  La carpeta debe estar compartida como **"Cualquier persona con el enlace"**.
- Si el video es propio, usa `"mp4": "https://connectia.mx/RecorridoAdri/assets/videos/archivo.mp4"` en lugar de `drive`.
- `poster` es la miniatura. Sin ella sale un degradado morado.

---

## Duplicados ya resueltos (2026-07-28)

Al integrar `Landmarks.pdf`, `Total Muros.pdf` y `Paquete Pantallas.pdf` se detectaron 14 fichas
repetidas. En todos los casos **se conservó la versión de Sitios Connectia** (que trae el mockup de
campaña y el copy de venta):

| ID en el PDF | Se conservó |
|---|---|
| CXCX-19000-A | OPP-HAMB · Landmark Hamburgo |
| CXCX-TLALPAN-04 | OPP-MEGA · Mega Valla Churubusco |
| MAC2150D · MAC2150FACHADA | OPP-SAT · Muro Galerías Satélite Fachada |
| MAC90A · MAC90AB · MAC90B | OPP-TOREO · Landmark Toreo |
| Glorieta (Landmarks) | OPP-GLORIETA · Glorieta Interlomas |
| Hipódromo Condesa · Roma Norte · Glorieta Insurgentes · San Pedro · Ciudad Satélite | OPP-HIPO · OPP-ROMA · OPP-GLORINS · OPP-SANPEDRO · OPP-SATCD |
| Las 6 pantallas del Paquete | OPP-PANTALLAS (se le agregó el detalle por pantalla) |

> **Sin costos:** este repositorio es público. No escribir precios de compra ni de venta aquí, en el JSON ni en la página.

El detalle de la deduplicación vive en `_fuentes/merge_pdfs.py` (diccionario `DUPLICADOS`).

---

## De dónde salió el contenido actual

- **Fotos e info de sitios:** `_fuentes/PRESENTACION LANDMARK 2025.pdf`, `Landmark Hamburgo.pdf`,
  `Landmark Mega valla_FichaTecnica.pdf`, `Landmark Interlomas (1).pdf`, `Pantallas Landmark.pdf`.
- **Mockups de campaña:** generados sobre la foto real con el pipeline `_fuentes/walmartize*.py`
  y con la skill de sustitución de marca.
- **Videos:** carpeta de Drive "Videos Comerciales" + `assets/videos/*.mp4` propios.

## Carga 2026-12-22 · Muros Publicitarios 2026

De `Connectia_Muros_Publicitarios_2026.pdf` (15-dic-2026) se agregaron los 5 espacios que faltaban: I945A, I945B, M8,
ALM1446 y R1386, y las medidas de RC1728. Los demás ya estaban (MAC2150FACHADA = OPP-SAT, MAC90AB = OPP-TOREO).
I945A, I945B, M8 y R1386 vienen "[Por confirmar]" en medidas.

Segunda pasada el mismo día: medidas, impactos, direcciones, coordenadas y fotos igualadas a la presentación; se quitó
MAC495C; sin costos en todo el sitio; mockups con Nu, Barcel, Banco Plata, Netflix, DiDi, Heineken, Lala, Corona, Amazon
y Banamex. Los sitios de interés salen de OpenStreetMap (distancia en línea recta desde el pin).

Tercera pasada (22-dic-2026): cruce con el catálogo 2027 del proveedor (28 espacios). Se agregaron MAC495C, T1535 y los
puentes PLVA, PLVB, PTA y PTB; medidas de I945A, I945B, M8, ALM1446, RC1728 e I253B; disponibilidad 2027 al 18-dic.
**Mockups a tamaño real:** el arte se arma con la misma proporción ancho × alto del soporte y nunca se estira; en la mega
valla la foto muestra unos 22 de los 108 m, así que el arte se repite en módulos.

Cuarta pasada (22-dic-2026), indicada por Roger: R1386 ya no existe; Naucalpan 495 es solo A y B (sin C); Galerías Satélite A y B
van juntas (MAC2150AB); se agregó Río Tíber 100. **Un catálogo nuevo complementa: solo se quita lo que Roger indique.**
