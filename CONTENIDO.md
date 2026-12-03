# Cómo añadir contenido

Instrucciones para añadir artículos y ediciones a PeasyEasy. Síguelas al pie de la letra: la web valida cada archivo al compilar y **un archivo mal formado hace fallar la compilación**, así que no se publica nada roto.

## 1. Resumen

- Un artículo es una carpeta en `src/content/articulos/` con tres archivos: `meta.yaml`, `es.md` y `en.md`.
- Una edición es la semana a la que pertenecen los artículos. Se crea sola en cuanto un artículo la usa en `edicion`. La introducción de la edición es opcional.
- Antes de hacer push, ejecuta `npm test`, `npm run build` y `npm run test:build`. Si falla, el mensaje dice qué archivo y qué campo hay que corregir.

## 2. Añadir un artículo

### 2.1 Carpeta

```
src/content/articulos/AAAA-MM-DD-slug/
├── meta.yaml   datos comunes a los dos idiomas
├── es.md       texto en español
└── en.md       texto en inglés
```

- `AAAA-MM-DD` es la `fecha_publicacion` del artículo. Tienen que coincidir.
- `slug` va en español, en minúsculas y sin tildes ni eñes. Solo admite letras `a-z`, números y guiones, y debe ser corto y describir el hallazgo. Ejemplo: `2026-12-03-cooperacion-clima-grupos-pequenos`.
- El nombre de la carpeta forma parte de la URL (`/es/articulo/<carpeta>/` y `/en/article/<carpeta>/`). No lo cambies una vez publicado.

### 2.2 `meta.yaml`

```yaml
fecha_publicacion: 2026-12-03
edicion: "2026-S49"
area: "teoria-juegos"
nivel: 1
estudio:
  titulo_original: "Risk of collective failure provides an escape from the tragedy of the commons"
  autores: ["Francisco C. Santos", "Jorge M. Pacheco"]
  publicado_en: "PNAS"
  fecha_estudio: 2011-06-28
  identificador: "10.1073/pnas.1015648108"
  enlace: "https://doi.org/10.1073/pnas.1015648108"
  revisado_por_pares: true
  codigo: ""
```

| Campo | Obligatorio | Valores permitidos |
|---|---|---|
| `fecha_publicacion` | Sí | Fecha `AAAA-MM-DD` en que lo publicamos. Igual a la fecha del nombre de la carpeta. |
| `edicion` | Sí | `AAAA-SNN`: año y semana ISO de `fecha_publicacion`, con la semana en dos cifras (`2026-S49`, `2027-S03`). Ver apartado 3. |
| `area` | Sí | Una de las áreas de la tabla de abajo, escrita exactamente igual. |
| `nivel` | Sí | `1` (cualquiera lo entiende), `2` (ayuda tener algo de base) o `3` (exigente). |
| `ejemplo` | No | `true` solo en el contenido de ejemplo. No lo pongas en artículos reales. |
| `estudio.titulo_original` | Sí | Título del estudio tal cual, en su idioma original. |
| `estudio.autores` | Sí | Lista con al menos un nombre, en el orden del estudio. La web muestra los tres primeros y "et al." |
| `estudio.publicado_en` | Sí | Nombre de la revista o congreso, o exactamente `"arXiv"` si es un preprint. |
| `estudio.fecha_estudio` | Sí | Fecha `AAAA-MM-DD` de publicación del estudio. Para arXiv, la de la primera versión. |
| `estudio.identificador` | Sí | Un DOI (`10.xxxx/...`, sin `https://doi.org/`) o `arXiv:XXXX.XXXXX` (se admite `vN` al final). |
| `estudio.enlace` | Sí | URL completa al estudio. Para un DOI, `https://doi.org/<DOI>`; para arXiv, `https://arxiv.org/abs/XXXX.XXXXX`. |
| `estudio.revisado_por_pares` | Sí | `true` o `false`. Si `publicado_en` es `"arXiv"`, tiene que ser `false`. Con `false` la web muestra la etiqueta "Preprint". |
| `estudio.codigo` | No | URL completa al código o los datos, o `""` si no hay. |

No se admiten campos que no estén en esta tabla: un nombre mal escrito hace fallar la compilación.

#### Áreas

| `area` | Qué cubre |
|---|---|
| `ia` | Inteligencia artificial y aprendizaje automático |
| `cuantica` | Computación e información cuántica |
| `teoria-juegos` | Teoría de juegos, cooperación y dilemas sociales, incluidos los *collective-risk dilemmas* |
| `dinamica-opiniones` | Dinámica de opiniones, polarización, consenso y difusión de información |
| `redes-complejas` | Redes complejas y sistemas complejos |

Las áreas se definen en `src/config/areas.ts`. No uses un área que no esté ahí.

### 2.3 `es.md` y `en.md`

```markdown
---
titulo: "Cooperar contra el cambio climático es más fácil en grupos pequeños"
etiquetas: ["cooperación", "cambio climático"]
detalles:
  - "Es un modelo matemático con simulaciones por ordenador, no un experimento con personas."
  - "El efecto desaparece si el umbral es demasiado alto."
---

Texto del artículo: un solo párrafo de 60 a 120 palabras (ver apartado 5).
```

| Campo | Obligatorio | Valores permitidos |
|---|---|---|
| `titulo` | Sí | Título simple en el idioma del archivo (ver apartado 5). |
| `etiquetas` | No | Lista de palabras clave en el idioma del archivo, en minúsculas. Se recomiendan de 2 a 4. |
| `detalles` | No | Lista de frases cortas con lo que no cabe en el texto. Aparecen en el desplegable "Más información". |
| Cuerpo | Sí | Un único párrafo, sin encabezados, listas ni imágenes. |

- `es.md` y `en.md` cuentan lo mismo. `en.md` es una traducción natural, no literal, y sigue las mismas reglas de estilo.
- Si de momento solo hay un idioma, crea solo ese archivo: la web lo muestra también en la otra versión con un aviso. Hace falta al menos uno de los dos.
- Usa el inglés de Estados Unidos (`neighbor`, `behavior`).

### 2.4 Qué genera la web sola

No escribas en el texto nada de esto, porque la web lo saca de `meta.yaml`: el subtítulo (título original y autores), el área, el nivel, la etiqueta "Preprint", el enlace "Ver el estudio" y los datos de publicación del desplegable.

## 3. Ediciones

- La edición de un artículo es la **semana ISO** de su `fecha_publicacion`. Las semanas ISO van de lunes a domingo, y la semana 1 de un año es la que contiene su primer jueves. Por eso los primeros días de enero pueden pertenecer a la última semana del año anterior (el 1 de enero de 2021 es `2020-S53`).
- Si `edicion` no corresponde a `fecha_publicacion`, la compilación falla y el mensaje dice la semana correcta.
- Para calcularla desde la raíz del repositorio:

  ```
  node --input-type=module -e "import { isoWeekId } from './src/lib/dates.ts'; console.log(isoWeekId(new Date('2026-12-03')))"
  ```

- La página de la edición se crea sola con todos los artículos que tengan ese valor de `edicion`.

### Introducción de la edición (opcional)

Una o dos frases por idioma, sin frontmatter, en:

```
src/content/ediciones/AAAA-SNN/
├── es.md
└── en.md
```

```markdown
Esta semana, tres estudios sobre cómo se ponen de acuerdo los grupos.
```

El nombre de la carpeta sigue el formato `AAAA-SNN` y debe coincidir con la `edicion` de sus artículos. Las reglas de estilo del apartado 5 también se aplican aquí.

## 4. Validación

Ejecuta `npm run build` antes de hacer push.

**Errores (la compilación falla):**
- Falta un campo obligatorio, sobra un campo o un valor no tiene el formato de la tabla.
- `area` no es una de las áreas definidas.
- `edicion` no es la semana ISO de `fecha_publicacion`.
- La fecha de la carpeta no coincide con `fecha_publicacion`, o la carpeta no sigue el formato `AAAA-MM-DD-slug`.
- Un estudio de arXiv aparece como revisado por pares.
- La carpeta no tiene ni `es.md` ni `en.md`, o le falta `meta.yaml`.
- El texto de un artículo está vacío.

**Avisos (la compilación sigue y el aviso aparece en la salida como `[contenido] Aviso: ...`):**
- El texto tiene menos de 60 o más de 120 palabras. Pasarse un poco es aceptable si el estudio lo necesita.
- El texto tiene más de un párrafo o lleva encabezados.

## 5. Cómo se escriben los artículos

### Estructura

1. **Título simple:** describe el hallazgo en lenguaje normal. Sin preguntas, juegos de palabras ni titulares de clic.
2. **Subtítulo:** el título original del estudio y sus autores. La web lo genera automáticamente a partir de `meta.yaml`.
3. **Texto:** un único párrafo de **60 a 120 palabras** que diga, en este orden:
   - qué se está estudiando;
   - cómo lo han estudiado;
   - qué han encontrado.
4. **Nivel de dificultad y enlace al estudio**, siempre visibles.
5. **Desplegable "Más información"** con todo lo demás.

### Tono

- Informal, como si se lo contaras a un amigo: vocabulario natural y directo.
- Sin formalismos ni lenguaje académico, pero también sin colegueo forzado.
- **Sin humor, chistes ni guiños.**
- Al grano: nada de introducciones, contexto innecesario ni conclusiones finales.
- Sin fórmulas ni jerga. Si un término técnico es imprescindible, se explica en pocas palabras dentro de la misma frase.

### Para que no suene a texto generado por IA

Evitar siempre:
- Preguntas retóricas ("¿Te imaginas…?", "¿Y si te dijera…?").
- Adjetivos inflados: "fascinante", "revolucionario", "sorprendente", "clave", "crucial", "innovador".
- Frases de relleno: "en un mundo cada vez más…", "cabe destacar", "en definitiva", "esto abre la puerta a…".
- Moralejas o reflexiones al final.
- Enumeraciones de tres por costumbre ("rápido, eficaz y sencillo").
- Rayas (—) para incisos, exclamaciones y emojis.

### Ejemplo de estilo

> **Cooperar contra el cambio climático es más fácil en grupos pequeños**
> *Risk of collective failure provides an escape from the tragedy of the commons*, Francisco C. Santos y Jorge M. Pacheco
>
> Los autores estudian por qué cuesta tanto ponerse de acuerdo para frenar el cambio climático. Para verlo usan un juego en el que cada jugador decide si pone parte de su dinero en un fondo común. Si el grupo no reúne un mínimo de aportaciones, todos pueden perder lo que les queda, con una probabilidad que llaman riesgo. Simularon cómo cambian las decisiones cuando los jugadores imitan a quien le va mejor, con grupos de distintos tamaños y distintos niveles de riesgo. La cooperación aparece sobre todo en grupos pequeños y cuando el riesgo de perderlo todo es alto.
>
> Nivel 1 · Ver el estudio

Todo lo que digas del estudio tiene que estar comprobado contra el estudio original. No escribas nada que no hayas leído en él.

### Qué va en `detalles`

Lo que ayuda a entender el estudio pero no cabe en el párrafo. Por ejemplo, si es una simulación o un experimento con personas, el tamaño de la muestra, los límites que reconocen los autores o un dato concreto del resultado. Una idea por frase, con el mismo tono que el texto.

## 6. Lista de comprobación

- [ ] La carpeta se llama `AAAA-MM-DD-slug` y la fecha coincide con `fecha_publicacion`.
- [ ] `edicion` es la semana ISO de `fecha_publicacion`.
- [ ] `area` y `nivel` tienen valores permitidos.
- [ ] El identificador y el enlace llevan al estudio correcto.
- [ ] `revisado_por_pares` es `false` si es un preprint.
- [ ] `es.md` y `en.md` tienen un título simple y un único párrafo de 60 a 120 palabras: qué, cómo y qué han encontrado.
- [ ] El texto cumple las reglas de tono y no contiene nada de la lista "Evitar siempre".
- [ ] Todo está comprobado contra el estudio original.
- [ ] `npm test`, `npm run build` y `npm run test:build` terminan sin errores.
