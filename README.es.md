# Workbench

Un cuaderno local en español para construir maquetas, entender qué ocurre y volver a montar un objeto a partir de tus propias observaciones. No requiere cuenta ni servicios de IA.

## Abrir el taller

Para obtener un HTML autónomo, ejecuta `python3 build.py` y abre `dist/workbench.html`. La compilación utiliza esbuild 0.28.2 desde la ruta `ESBUILD`, un módulo local o, si no está disponible, mediante `npx`. La última opción necesita Node.js y red la primera vez. Para trabajar desde los fuentes utiliza el servidor descrito a continuación.

Con Python 3 instalado, desde este directorio ejecuta

```sh
python3 -m http.server 4182 --bind 127.0.0.1 --directory public
```

Abre [el taller local](http://127.0.0.1:4182/). En el teléfono sirve la carpeta `public` en un origen HTTPS propio o con el contenedor móvil. El navegador debe admitir módulos, IndexedDB y almacenamiento local. El service worker en HTTPS o localhost guarda la interfaz después de la primera carga. Para conservar datos usa siempre el mismo origen. El almacenamiento de archivos locales depende del navegador.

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

Las tres apps incluyen el [puente v1](public/bridge.js) de Wearables Kit con [licencia MIT](LICENSE.wearables-kit). Usa una foto JPEG solicitada, identificada por aplicación, origen, instante, petición y paso. Caduca en 75 segundos. Cambiar de contexto cancela la petición. Una nota espontánea no modifica el borrador. El simulador y el SDK de gafas quedan fuera de la aplicación.

## Segunda sesión de maqueta

Abre el paso 05 después de la guía de papel. Cada sesión enlaza la plantilla y la mecánica del propietario. Las referencias privadas requieren acceso. Se comprobaron los archivos el 1 de enero de 2027. Ningún ensayo de esta app autoriza fabricar, comprar o alimentar hardware.

| Proyecto | Material y prueba | Evidencia para avanzar |
| --- | --- | --- |
| Modular Camera | Cartón, cinta, tapa y ventana de lente marcadas. Repite el agarre al cerrar. | Fotos antes y después, cierre repetible y esquinas libres. |
| Expressive Biped | Cartón, dos ojos de papel de 32,5 mm y un clip a dos distancias del eje. | Medidas y dos repeticiones del giro. Anota cualquier diferencia con el cálculo. |
| Desk Panel | Papel, transportador, regla y ventana aproximada de 192 × 60 mm. Compara 10° y 30°. | Proyección medida frente al modelo ideal, sin bloquear el paso de cables. |
| Mirror Clip | Marco simulado de cartón y tarjeta de 115 × 74 mm en seco. | Esquina, orientación, espacio y retirada sin invadir la zona de la cara. |

No hay tolerancias de fabricación verificadas. En **Explorar** calcula y vincula lo observado al último cálculo antes de predecir de nuevo. Se conservan por separado supuesto, experimento, resultado ideal y observación. Identificadores de paso estables y claves numéricas históricas conviven en la exportación.

Para probar un montaje con dependencias, registra el soporte y luego la tapa. Indica en la tapa que necesita el soporte. Sal del taller, vuelve a **Montar** y marca que falta la pieza. Busca la referencia, rectifícala sin borrar el original y reanuda con **Ya la encontré**. El orden inverso solo se usa entre piezas disponibles sin dependencias pendientes. Una foto borrosa no confirma el montaje. Cada confirmación es manual. Conserva el JSON de revisión. Robotics Teacher importa las observaciones autorizadas, sin deducir acciones o premios.

## Verificación

```sh
node --test tests/*.test.mjs
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tests/browser.py
```

Si tienes un ejecutable de Chromium disponible puedes definir `CHROMIUM` con su ruta. La prueba levanta un servidor local temporal, simula el puente, corta la conexión y comprueba la recuperación de las fotos, la búsqueda, los proyectos, la exportación y el borrado.

## Primera sesión y prueba breve

Abre [la simulación sin guardado](http://127.0.0.1:4182/demo.html) con el servidor local de esta guía. Usa el botón **Falta la pieza**, recupérala y monta soporte y panel. En el taller abre **Primera sesión de mesa** para consultar objetivo, medidas y recuperación de cada proyecto. Empieza por **Desk Panel** para evaluar el encuadre de las gafas con letras grandes y un fondo sin pantallas encendidas. Las cuatro sesiones están pendientes de prueba física. El enlace de la plantilla y la exportación del informe conservan la revisión verificada. Las referencias privadas no se redistribuyen con el programa. [Guía de sesiones](docs/first-session.md).
