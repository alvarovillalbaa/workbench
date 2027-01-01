// Cada laboratorio declara hipótesis y unidades del modelo, separadas de las observaciones.
const optics = {
  question: "¿Por qué la misma pieza se ve más pequeña al alejarla?",
  action:
    "Sostén un objeto de 65 mm de ancho, perpendicular a la mirada. Predice qué pasa si duplicas la distancia.",
  variable: "Distancia al ojo",
  unit: "cm",
  start: 30,
  calculate: (d) => (2 * Math.atan(65 / (20 * d)) * 180) / Math.PI,
  result: "Ángulo visual",
  output: "°",
  explanation:
    "Los extremos y el ojo forman un triángulo. El ángulo es dos veces el arco tangente de la mitad del ancho dividida por la distancia. Duplicarla casi divide por dos el ángulo cuando el objeto ya está lejos.",
  test: "Compara el objeto a dos distancias frente al mismo fondo. ¿Ocupa la mitad de anchura aparente?",
};
const experiments = {
  "modular-camera": optics,
  "expressive-biped": {
    question: "¿Por qué conviene aligerar la cara del robot?",
    action:
      "Imagina una pieza de 100 g con el brazo de palanca horizontal. Predice el cambio al duplicar su distancia al cuello.",
    variable: "Distancia horizontal al eje",
    unit: "cm",
    start: 4,
    calculate: (d) => (0.1 * 9.81 * d) / 100,
    result: "Par estático ideal",
    output: "N·m",
    explanation:
      "El peso aproximado de 100 g es 0,981 N. Al multiplicarlo por la distancia horizontal al eje en metros obtienes el par. Duplicar esa distancia duplica el par. El cálculo omite fricción y aceleraciones.",
    test: "Desliza un clip por una regla de cartón apoyada en el centro. Compara dos distancias. ¿Cuándo empieza a inclinarse?",
  },
  "desk-panel": {
    question: "¿Cuánto espacio ocupa una pantalla inclinada?",
    action:
      "Imagina el borde inferior fijo en la mesa y 60 mm de altura activa. Prueba 10°, 20° y 30° desde la vertical.",
    variable: "Ángulo hacia atrás",
    unit: "°",
    start: 20,
    max: 90,
    calculate: (a) => 60 * Math.sin((a * Math.PI) / 180),
    result: "Desplazamiento horizontal del borde superior",
    output: "mm",
    explanation:
      "La altura de la pantalla forma la hipotenusa. Su proyección horizontal se calcula multiplicando 60 mm por el seno del ángulo. Todavía faltan la base, la carcasa y el cableado.",
    test: "Dibuja el perfil en papel y mide la base del triángulo con una regla. ¿Coincide con lo previsto?",
  },
  "mirror-clip": {
    question: "¿Dónde está la imagen que ves en el espejo?",
    action:
      "Imagina el ojo a 70 cm del espejo y una tarjeta frente a él sobre el mismo eje. Predice dónde tendrás que enfocar al alejar la tarjeta del cristal.",
    variable: "Distancia entre tarjeta y espejo",
    unit: "cm",
    start: 20,
    calculate: (d) => 70 + d,
    result: "Distancia del ojo a la imagen virtual",
    output: "cm",
    explanation:
      "Un espejo plano sitúa la imagen virtual detrás del cristal a la misma distancia que la tarjeta delante. La distancia al ojo suma ambos tramos. Fuera del eje cambia la geometría.",
    test: "Sujeta la tarjeta cerca de un lado de la cara. Desplázala hacia el espejo y compara su imagen con el reflejo de tu ojo.",
  },
  free: optics,
};
export function lesson(project) {
  return experiments[project.id];
}
export function predict(lab, value) {
  const n = Number(String(value).trim().replace(",", "."));
  if (!Number.isFinite(n) || n <= 0 || n > (lab.max ?? 10000))
    throw Error(
      "Introduce un valor mayor que cero y hasta " +
        (lab.max ?? 10000) +
        " " +
        lab.unit +
        ".",
    );
  const result = lab.calculate(n);
  return {
    input: n,
    output: result,
    unit: lab.output,
    note:
      lab.variable +
      " = " +
      n.toLocaleString("es-ES") +
      " " +
      lab.unit +
      ". " +
      lab.result +
      " ≈ " +
      result.toLocaleString("es-ES", { maximumSignificantDigits: 4 }) +
      " " +
      lab.output +
      ".",
  };
}
