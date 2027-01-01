# Workbench

Un cuaderno local en español para construir maquetas, entender qué ocurre y volver a montar un objeto a partir de tus propias observaciones. No requiere cuenta ni servicios de IA.

## Abrir el taller

Para obtener un HTML autónomo, ejecuta `python3 build.py` y abre `dist/workbench.html`. La compilación utiliza esbuild 0.28.2 desde la ruta `ESBUILD`, un módulo local o, si no está disponible, mediante `npx`. La última opción necesita Node.js y red la primera vez. Para trabajar desde los fuentes utiliza el servidor descrito a continuación.

Con Python 3 instalado, desde este directorio ejecuta

```sh
python3 -m http.server 4182 --bind 127.0.0.1 --directory public
```

Abre [el taller local](http://127.0.0.1:4182/). En el teléfono sirve la carpeta `public` en un origen HTTPS propio o con el contenedor móvil. El navegador debe admitir módulos, IndexedDB y almacenamiento local. El service worker en HTTPS o localhost guarda la interfaz después de la primera carga. No abras el HTML directamente desde el disco.

1. **Construir.** Elige proyecto. Obtén la plantilla con conexión y conserva una copia antes de salir. Comprueba con la regla la marca de 50 mm. Prueba primero 48 y luego el valor real. La interfaz marca la desviación. Una duda queda registrada como pendiente. Cada resultado necesita una nota, medida o foto. En las comprobaciones sin umbral, tú verificas el resultado.
2. **Explorar.** Modifica una variable y contrasta una predicción con un pequeño experimento. Cada cálculo conserva entrada y salida separadas de las evidencias del banco. Los modelos ideales no dimensionan hardware definitivo.
3. **Desmontar.** Para otro objeto elige *Banco libre*. Antes de retirar cada pieza de una maqueta sin energía, registra una nota o una foto. Guarda un paso por pieza. Puedes deshacer la última extracción antes de confirmar el primer montaje.
4. **Montar.** Recupera las referencias en orden inverso. Busca palabras en las notas, incluso sin tildes. Si falta información, revisa la evidencia. La aplicación no reconoce componentes automáticamente ni verifica por visión que una pieza esté bien colocada.
5. **Exportar.** Descarga el cuaderno activo como JSON `workbench.v1` con instrucciones, borradores, intentos, predicciones, montaje y fotografías en JPEG embebidas. Incluye datos personales en claro. Trátalo como un archivo privado y consérvalo fuera del repositorio. La app no reimporta archivos.

## Qué está integrado

Las cuatro guías resumen una primera sesión de maqueta por proyecto. Los enlaces requieren acceso a las fuentes originales. Cada proyecto y el banco libre tienen su propio cuaderno.

| Guía | Prueba de diseño | Laboratorio |
| --- | --- | --- |
| [Modular Camera](https://github.com/alvarovillalbaa/modular-camera/blob/main/docs/mecanica.md) | Volumen, agarre y accesos | Ángulo visual de un objeto de 65 mm |
| [Expressive Biped](https://github.com/alvarovillalbaa/expressive-biped/blob/main/docs/mecanica.md) | Ojos y orientación de la cabeza de cartón | Par estático de una masa de ejemplo |
| [Desk Panel](https://github.com/alvarovillalbaa/desk-panel/blob/main/docs/mecanica.md) | Espacio útil, inclinación y puertos | Proyección de la altura activa |
| [Mirror Clip](https://github.com/alvarovillalbaa/mirror-clip/blob/main/docs/mecanica.md) | Ubicación y lectura del reflejo | Distancia a una imagen virtual |

Las figuras son esquemas ilustrativos sin escala. Usa la plantilla de cada proyecto para imprimir la referencia. La tolerancia de impresión de ±0,5 mm es una opción de este taller para prototipos de papel.

## Captura y privacidad

Las fotos se convierten localmente a JPEG de hasta 1440 px de lado mayor. Estas referencias comprimidas no sustituyen al archivo original para metrología. Los datos se guardan por origen y navegador. Abrir la app en otro puerto no los transfiere. El navegador puede liberar espacio y eliminar registros. Exporta antes de cambiar de entorno. Borrar un cuaderno no borra archivos ya exportados.

La lectura usa solo una voz local española disponible en el dispositivo. La interfaz sigue funcionando si no la hay. El cliente no abre el micrófono ni solicita vídeo continuo. El host nativo debe pedir permiso y permitir únicamente orígenes propios.

Cuando existe `window.webkit.messageHandlers.wearables`, el botón de las gafas solicita una captura mediante `postMessage({action:"photo"})`. El cliente acepta el resultado como un evento `wearables:capture` emitido en `window`. El campo `detail` contiene `id`, `source`, `occurredAt` en ISO 8601 y `kind`. Una captura `photo` aporta `asset` como data URL JPEG. Se descarta si se cambia de paso o si han transcurrido más de 75 s. Una captura `note` añade `text` al borrador que está abierto. Es el adaptador de la app anfitriona quien realiza las operaciones de hardware. La integración física aún necesita una prueba en el dispositivo.

## Verificación

```sh
node --test tests/*.test.mjs
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tests/browser.py
```

Si tienes un ejecutable de Chromium disponible puedes definir `CHROMIUM` con su ruta. La prueba levanta un servidor local temporal, simula el puente, corta la conexión y comprueba la recuperación de las fotos, la búsqueda, los proyectos, la exportación y el borrado.
