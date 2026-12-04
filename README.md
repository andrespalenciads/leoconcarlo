# 📖 Leo con Carlo · Maríapaz

App web gratuita para reforzar **lectura y escritura** en español, en **letra normal** o en **cursiva colombiana** (fuente escolar *Playwrite CO*), con Carlo como amigo animado.

## Qué trae
- 👋 **Bienvenida** cada vez que se abre: “¡Hola, Maríapaz!”
- 📖 **Leer**: 65 lecturas (cuentos, fábulas, historias de la Biblia, historias de San Carlo Acutis, Colombia y naturaleza, párrafos) en 5 niveles. Cada lectura tiene 5 pasos:
  1. 👂 Carlo lee y resalta frase por frase
  2. 🎤 Ella lee en voz alta y **se graba**
  3. 🧠 Graba su **resumen** con preguntas guía
  4. 🔤 Repaso de **palabras** (sílabas, tarjetas rápidas, armar la palabra)
  5. ✍️ **Escribir**: trazar en la app o dictado en el cuaderno
- 💬 **Frases sin fin**: 170 frases escritas + más de 1.300 frases generadas por nivel.
- 🃏 **Palabras Filadelfia**: 12 grupos de tarjetas (5 palabras por sesión, con orden cambiante), “¿Dónde dice…?”, palabra y dibujo, sílabas.
- 🔤 **Letras y sílabas**: 36 letras y combinaciones (ma me mi mo mu, inversas, trabadas) en normal y cursiva.
- ✍️ **Escribir aquí**: trazo con el dedo sobre renglones, demostración de cómo se escribe, estrellas según qué tan bien trazó.
- 📓 **Mi cuaderno**: dictado o copia por partes (palabra, grupos de 3, frase completa), con tiempo para escribir, **pausa**, repetir y revisión final.
- 🎙️ **Grabaciones**: se escuchan y se pueden **compartir por WhatsApp**. **No se guardan**: desaparecen al salir de la pantalla.

## 📁 Archivos (todos se suben a GitHub)
```
applecturamariapaz/
├── index.html
├── wrangler.jsonc        ← configuración para Cloudflare
├── .assetsignore         ← archivos que Cloudflare no publica
├── .nojekyll
├── manifest.webmanifest
├── sw.js
├── css/styles.css
├── js/content.js         ← CONTENIDO: lecturas, frases, palabras, letras (aquí se agrega más)
├── js/app.js             ← lógica
└── icons/
```

## 🚀 Publicar
1. Crea el repositorio en GitHub (por ejemplo `applecturamariapaz`) y sube todos los archivos (index.html debe quedar en la raíz).
2. En Cloudflare: **Workers & Pages → Create → Import a repository** → elige el repositorio → Deploy. El archivo `wrangler.jsonc` ya está listo.
3. Si usas otro nombre de repositorio, puedes cambiar `"name"` en `wrangler.jsonc` (solo letras minúsculas, números y guiones).

## ✏️ Agregar más lecturas
Abre `js/content.js` y copia un bloque de `TEXTS`:
```js
{ id: "c-nuevo", t: "Título", cat: "cuento", lvl: 4, e: "🦊",
  text: "Primer párrafo.\nSegundo párrafo.",
  q: ["¿Pregunta para el resumen?"], w: ["palabra", "clave"] },
```
`cat` puede ser `cuento`, `historia` o `parrafo`. `lvl` va de 1 a 5. Cada `\n` es un párrafo nuevo.
Para frases: agrégalas en `FRASES` en el nivel que corresponda.

## ⚠️ Notas
- El micrófono y la letra cursiva funcionan con la app publicada (https). La primera vez la tablet pide permiso del micrófono.
- Compartir por WhatsApp: en Android (Chrome) abre el menú de compartir con el audio. Si el navegador no lo permite, descarga el audio y abre WhatsApp para adjuntarlo.
- Carlo es una ilustración propia, sencilla e infantil, inspirada en San Carlo Acutis (no usa fotos).
- Si la tablet muestra una versión vieja tras actualizar, sube el número de `leo-carlo-v1` en `sw.js` (por ejemplo a `v2`).
