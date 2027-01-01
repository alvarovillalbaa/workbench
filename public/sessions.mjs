// Initial trials on inert mock-ups. The checks are qualitative design prompts.
export const sessions = {
  "modular-camera": {
    revision: "62995daca40e7783928df5a6aa2b514d534de500",
    goal: "Resolver agarre y acceso a la tapa antes de diseñar una carcasa.",
    material: "Cartulina, regla, cinta, tapa de papel, lápiz y cordón para simular USB.",
    measure: "Mide los tres ejes del volumen de 65 × 48 × 30 mm. Marca lente y testigo. Simula tres disparos con la misma mano y levanta la tapa dos veces.",
    evidence: "Guarda la vista superior y lateral, la mano usada y cualquier cruce de dedo, cable o tapa. Anota ancho, alto y fondo observados en mm.",
    pass: "La ventana y el testigo siguen visibles, el cordón sale libre y la tapa cierra dos veces sin deformarse.",
    retry: "Marca la interferencia, mueve una sola referencia y repite el agarre. No cortes piezas reales.",
  },
  "expressive-biped": {
    revision: "5bd475d810717329df9ba3ceec6b36ed62d54002",
    goal: "Comparar la separación de los ojos y el equilibrio de una cabeza de cartón.",
    material: "Cartón, dos discos de papel de 32,5 mm, cinta, un clip, lápiz y regla.",
    measure: "Prueba 45, 50 y 55 mm entre centros. Marca el eje y compara dos distancias del mismo clip al apoyo. Repite dos veces.",
    evidence: "Dibuja o fotografía solo el cartón. Registra la separación elegida, brazos en mm y sentido de giro. El clip no representa los 100 g del modelo.",
    pass: "Se distinguen los gestos y la comparación de los dos brazos produce un giro repetible. No extrapoles a motores.",
    retry: "Inmoviliza el apoyo, centra los discos y vuelve a medir. Registra cualquier resultado contradictorio.",
  },
  "desk-panel": {
    revision: "0f45a7f041899ac54415762511f3f76a16ccfc71",
    goal: "Elegir una inclinación legible con espacio para el cable. Primera prueba recomendada con gafas.",
    material: "Cartón, rotulador, regla, transportador, dos apoyos de papel y cordón. Marca A y B en esquinas opuestas.",
    measure: "Mide ancho y fondo de la mesa. Usa una ventana aproximada de 192 × 60 mm. Compara 10°, 20° y 30° desde la vertical, con el borde inferior fijo.",
    evidence: "Guarda una vista antes y después, con la regla y ambas letras visibles. Mide el desplazamiento del borde superior en mm. Contrasta cada ángulo en Explorar.",
    pass: "Puedes repetir la lectura de A y B, alcanzar las esquinas y retirar el cordón sin mover el soporte. Explica las diferencias con la proyección ideal.",
    retry: "Si hay reflejos o recorte, corrige el encuadre y repite el mismo ángulo antes de cambiarlo. Mantén apagadas las pantallas del fondo.",
  },
  "mirror-clip": {
    revision: "dd342503fe1f9d2984ca0c68af284a4af28abcda",
    goal: "Comprobar lectura y retirada en una representación seca del marco.",
    material: "Marco dibujado en cartón, regla, lápiz y tarjeta. Usa un óvalo de papel como zona reservada para la cara.",
    measure: "Mide el marco simulado y el hueco disponible. Presenta una tarjeta de 115 × 74 mm con ventana ilustrativa de 93 × 56 mm a cada lado. Compara dos condiciones de luz.",
    evidence: "Anota esquina, espacio libre en mm y lectura de una hora ficticia. Fotografía únicamente el cartón, sin personas ni reflejos.",
    pass: "Se lee la hora y se puede retirar la tarjeta dos veces sin cruzar el óvalo.",
    retry: "Reduce la ocupación o prueba la otra esquina. No fijes nada al vidrio ni trabajes en un entorno húmedo.",
  },
};
