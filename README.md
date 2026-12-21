# Crónica de la Tierra Media · Middle-earth Atlas

Mapa interactivo de la Tierra Media al estilo de los mapas de Tolkien, con una línea temporal que recorre desde el Despertar de los Elfos hasta el final de la Tercera Edad.

- **184 acontecimientos** de los Días Antiguos y de la Primera, Segunda y Tercera Edad.
- **116 personajes** de *El Silmarillion*, *El Hobbit*, *El Señor de los Anillos* y los *Cuentos Inconclusos*, que se desplazan por el mapa siguiendo sus viajes, incluidos el Anillo Único, los Anillos de Poder y los Silmarils.
- **165 lugares**, y cada personaje y cada lugar tiene una ilustración a plumilla en su ficha.
- Mapa por teselas con zoom profundo: cuanto más te acercas, más detalle aparece (afluentes, campos, aldeas, murallas…).

## Estructura

| Carpeta | Contenido |
|---|---|
| `www/` | La aplicación web (HTML, CSS, JS y tipografías). No necesita compilación. |
| `android/` | Proyecto Android generado con [Capacitor](https://capacitorjs.com), que empaqueta `www/` como app. |
| `netlify.toml` | Netlify publica `www/` directamente. |
| `.github/workflows/android.yml` | Compila el APK en cada cambio de `main` y lo publica en *Releases*. |

## Web (Netlify)

En Netlify: **Add new site → Import an existing project → GitHub → MiddleEarthAtlas**. La configuración se lee de `netlify.toml` (carpeta `www`, sin comando de compilación). A partir de ahí, cada cambio en `main` se publica solo.

## App Android

Cada cambio en `main` genera un APK nuevo en la pestaña **Releases** del repositorio. El enlace directo a la última versión es:

https://github.com/trantortrisolaris-cpu/MiddleEarthAtlas/releases/latest/download/MiddleEarthAtlas.apk

Para instalarlo, ábrelo en el móvil y permite instalar apps de origen desconocido. Todas las versiones se firman con la misma clave (`android/app/atlas-release.keystore`), así que cada APK nuevo se instala como actualización del anterior. Esa clave es solo para distribuir el APK por fuera de Google Play: para publicar en la tienda habría que usar una clave privada guardada en los secretos del repositorio.

### Compilar en local

Requiere Node 24, JDK 21 y el SDK de Android.

```sh
npm ci
npx cap sync android
cd android && ./gradlew assembleRelease
# → android/app/build/outputs/apk/release/app-release.apk
```

Para probar la web sin compilar nada: `npm run serve` y abrir http://localhost:8080.

---

Proyecto de aficionado sin ánimo de lucro, inspirado en la obra de J.R.R. Tolkien y sin relación con sus herederos ni editores.

## Ilustraciones

Los retratos y los grabados del mapa se generan con un motor de plumilla propio (sin imágenes de terceros):

- `tools/retratos/`: motor (`motor.js`), cabezas, pelo, piezas, elenco y bestiario. Salida: `www/img/retratos/*.webp` y los medallones `www/img/caras.webp`.
- `tools/retratos/sellos.js` y `tools/sellos/empaqueta.py`: montes, árboles, ciudades, hitos, fauna y naves. Salida: `www/img/sellos.webp` y `www/js/sellos.js`.
