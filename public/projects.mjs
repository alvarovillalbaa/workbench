import { sessions } from "./sessions.mjs";
// Cada acción es una observación que hará la persona. Las cotas son de maqueta.
const scale = {
  title: "Comprueba la escala",
  action:
    "Con una regla, mide la referencia de 50 mm de la hoja antes de recortar.",
  unit: "mm",
  label: "Referencia impresa",
  target: 50,
  tolerance: 0.5,
  theory:
    "Si la marca impresa es más corta, cada pieza sale reducida en la misma proporción. El margen de ±0,5 mm es una tolerancia de trabajo de esta app para maquetas.",
  retry: "Desactiva «Ajustar a página», imprime al 100 % y vuelve a medir.",
};
export const projects = [
  {
    name: "Modular Camera",
    id: "modular-camera",
    title: "Cámara de bolsillo",
    drawing: "65 × 48 × 30 mm",
    supplies: "Primera hoja A4 al 100 %, regla y cinta de papel.",
    file: "cad/Camara_modular_1a1.pdf",
    steps: [
      scale,
      {
        title: "Cierra el volumen",
        action:
          "Dobla las caras de la plantilla y sujétalas con cinta. Contrasta los 65 mm de ancho, 48 de alto y 30 de fondo. Anota cualquier diferencia.",
        theory:
          "La envolvente describe el espacio exterior. Espesor de pared, tolerancias y cables reducen el hueco disponible. Esta forma no acredita que quepa la electrónica.",
      },
      {
        title: "Ensaya el disparo",
        action:
          "Marca la posición de la lente y simula tres disparos con una mano. Comprueba si el índice o el pulgar se cruzan delante. Anota qué mano usaste.",
        theory:
          "El campo de visión es un cono. Aunque el dedo no tape el centro, puede interceptar rayos que llegarían a las esquinas de la imagen.",
      },
      {
        title: "Prueba los accesos",
        action:
          "Presenta un conector USB junto a la marca sin perforar el cartón. Prueba otra vez el agarre. ¿Sigue visible el testigo y queda libre el recorrido del cable?",
        theory:
          "El espacio de inserción incluye la carcasa del enchufe y su recorrido durante el montaje. Dibujar solo el hueco del conector suele ocultar interferencias.",
      },
    ],
  },
  {
    name: "Expressive Biped",
    id: "expressive-biped",
    title: "Gesto de la cabeza",
    drawing: "2 × Ø 32,5 mm",
    supplies: "Plantilla A4 horizontal al 100 %, regla y cartón.",
    file: "docs/plantilla.svg",
    steps: [
      scale,
      {
        title: "Construye la mirada",
        action:
          "Recorta dos círculos de 32,5 mm de diámetro. Colócalos sobre el cartón. Busca una separación que deje leer las dos pupilas como una sola expresión.",
        theory:
          "El diámetro visible corresponde al área iluminada. El soporte real también necesita el borde del módulo y espacio detrás de cada ojo.",
      },
      {
        title: "Separa los tres giros",
        action:
          "Mueve la cabeza de cartón a mano. Haz un «sí», un «no» y una inclinación hacia un hombro. Anota qué gesto se confunde con otro.",
        theory:
          "El cabeceo gira en torno al eje lateral, la guiñada alrededor del vertical y el alabeo alrededor del que atraviesa la cara. El orden modifica la orientación final.",
      },
      {
        title: "Contrasta la expresión",
        action:
          "Ensaya tres gestos sin nombrarlos. Pide a alguien que describa qué interpreta. Anota la respuesta y qué cambiarías en la siguiente prueba.",
        theory:
          "La postura puede cambiar el significado de unos ojos idénticos. Variar una sola cosa por ensayo ayuda a aislar qué señal transmite el gesto.",
      },
    ],
  },
  {
    name: "Desk Panel",
    id: "desk-panel",
    title: "Panel de escritorio",
    drawing: "192 × 60 mm",
    supplies:
      "Plantilla A4 horizontal al 100 %, cartón, regla y transportador.",
    file: "docs/plantilla.svg",
    steps: [
      scale,
      {
        title: "Reserva la ventana",
        action:
          "Recorta un rectángulo de 192 × 60 mm y sitúalo bajo tu monitor. Mide el ancho libre para esta ventana de prueba.",
        label: "Ancho libre",
        unit: "mm",
        min: 192,
        retry: "Prueba otra ubicación con más anchura antes de avanzar.",
        theory:
          "La ventana representa la zona activa aproximada de la pantalla. Aún hay que dejar margen para bisel, soporte y conectores.",
      },
      {
        title: "Compara tres ángulos",
        action:
          "Mira la maqueta sentado, inclinada 10°, 20° y 30° hacia atrás desde la vertical. Compara los reflejos y comprueba si llegas a las esquinas. Guarda tu ángulo preferido.",
        theory:
          "Al inclinar la superficie cambia la dirección del reflejo especular. Una rotación pequeña puede apartar la imagen de una lámpara de tu línea de visión.",
      },
      {
        title: "Traza los cables",
        action:
          "Comprueba que tienes salida HDMI, USB de datos y una ruta de alimentación disponible. Simula el paso de cables por la mesa. Anota lo que falte.",
        theory:
          "La señal de imagen y los datos del tacto recorren caminos diferentes en este diseño. Ver una imagen no garantiza que lleguen las pulsaciones.",
      },
    ],
  },
  {
    name: "Mirror Clip",
    id: "mirror-clip",
    title: "Tarjeta para espejo",
    drawing: "115 × 74 mm",
    supplies:
      "Plantilla A4 horizontal al 100 %, cartón y regla. Usa un espacio seco.",
    file: "docs/plantilla.svg",
    steps: [
      scale,
      {
        title: "Dibuja la ventana",
        action:
          "Marca un rectángulo de 115 × 74 mm. Centra una ventana de 93 × 56 mm y escribe una hora dentro. Sujeta el cartón a mano sin apoyarlo en el vidrio.",
        theory:
          "Centrar la ventana deja 11 mm en cada lateral y 9 mm arriba y abajo. Son reservas de volumen para comprobar el tamaño.",
      },
      {
        title: "Compara las esquinas",
        action:
          "Sitúa la tarjeta junto a cada esquina. Prueba con luz diurna y nocturna. ¿Se ve la hora sin tapar la cara ni cambiar de postura?",
        theory:
          "La tinta electrónica aprovecha la luz del entorno. Una posición que funciona de día puede quedar en sombra al encender la luz del techo.",
      },
      {
        title: "Contrasta el reflejo",
        action:
          "En una repisa estable, muestra texto invertido en el móvil orientado al espejo. Comienza a unos 20 cm. Compara la lectura con la tarjeta y anota dónde queda el apoyo, sin cargar el vidrio.",
        theory:
          "En un espejo plano la imagen virtual queda tan lejos detrás del espejo como el objeto delante de él. Mover el teléfono cambia la distancia a la que enfocas.",
      },
    ],
  },
];

export function source(p, file = "docs/mecanica.md") {
  if (p.id === "free") return null;
  return "https://github.com/alvarovillalbaa/" + p.id + "/blob/" + p.session.revision + "/" + file;
}

projects.push({
  id: "free",
  name: "Banco libre",
  drawing: "Sin escala",
  supplies: "Un objeto de prueba sin alimentación, una bandeja y una regla.",
  steps: [
    {
      title: "Define el objeto",
      action:
        "Escribe el nombre del objeto, lo que quieres construir y una condición observable que demostraría que funciona.",
      theory:
        "Una función concreta separa la necesidad de la solución. Guardar un cable y resistir tirones son objetivos diferentes.",
    },
    {
      title: "Prueba la geometría",
      action:
        "Prepara una maqueta de papel para comprobar encaje y acceso. Anota la dimensión crítica y qué margen tienes.",
      theory:
        "Las tolerancias se acumulan. Si dos piezas varían en sentidos opuestos, un hueco pequeño puede desaparecer.",
    },
    {
      title: "Ensaya el montaje",
      action:
        "Comprueba a mano el orden de colocación. Registra la orientación y el recorrido de cada pieza móvil.",
      theory:
        "Dos piezas pueden encajar en su posición final sin dejar espacio suficiente para montarlas. El orden de ensamblaje determina qué trayectorias quedan libres.",
    },
    {
      title: "Comprueba la función",
      action:
        "Repite la situación definida al principio. Guarda qué funcionó y qué cambiarás en el siguiente intento.",
      theory:
        "Repetir la prueba sin cambiar las condiciones ayuda a separar un efecto real de una coincidencia.",
    },
  ],
});

// Las pruebas de comparación son propuestas de este taller. Las cotas del
// proyecto se consultan en Mecánica. Los índices históricos nunca se renumeran.
const trials = {
  "modular-camera": {
    title: "Ensaya el acceso de servicio",
    action:
      "Con cartón y cinta, marca una tapa y una ventana de lente. Abre, cierra y repite el agarre. Fotografía ambas posiciones y anota qué esquina invade la mano.",
    theory:
      "Resultado esperado: acceso a la tapa sin tapar la ventana. Avanza solo si puedes repetir el cierre sin deformar la caja y queda libre el campo marcado.",
  },
  "expressive-biped": {
    title: "Contrasta el equilibrio",
    action:
      "Sobre la mesa, marca en cartón un eje bajo los ojos. Compara la inclinación con un clip de papel cerca del eje y después más lejos. Mide ambos brazos y registra la orientación.",
    theory:
      "Con el mismo clip aumenta el momento al alejarlo. Avanza si distingues el sentido del giro en dos repeticiones. Conserva cualquier contradicción en el laboratorio.",
  },
  "desk-panel": {
    title: "Comprueba la huella",
    action:
      "Con la ventana de cartón de 60 mm, regla y transportador, marca su proyección sobre papel a 10° y 30° desde la vertical. Compara ambas medidas con el laboratorio.",
    theory:
      "La proyección crece con el ángulo. Avanza cuando puedas explicar la diferencia y quede una ruta para el cable simulado, sin prescribir taladros.",
  },
  "mirror-clip": {
    title: "Prueba el acceso al marco",
    action:
      "En seco y sin fijar nada al vidrio, dibuja el marco en cartón. Marca la zona de la cara y presenta la tarjeta a cada lado. Simula retirarla para limpiar. Anota esquina y espacio libre.",
    theory:
      "Debe quedar libre el reflejo útil y un camino de retirada. Avanza si repites el gesto sin cruzar la zona marcada y puedes leer la hora.",
  },
};
for (const project of projects) {
  project.session = sessions[project.id];
  if (trials[project.id]) project.steps.push(trials[project.id]);
  project.steps = project.steps.map((s, i) => ({
    ...s,
    total: project.steps.length,
    id: project.id + "-" + ["scale", "shape", "motion", "access", "trial"][i],
  }));
}
