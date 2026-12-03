---
titulo: "Los modelos de lenguaje mejoran de forma predecible al hacerlos más grandes"
etiquetas: ["modelos de lenguaje", "leyes de escala", "entrenamiento"]
detalles:
  - "La regla que encontraron es una ley de potencias: cada vez que el tamaño se multiplica por una cantidad fija, el error baja en una proporción fija."
  - "Algunas de estas tendencias se cumplen a lo largo de más de siete órdenes de magnitud, es decir, multiplicando la escala por más de diez millones."
  - "Trabajos posteriores, como el de Hoffmann y otros en 2022, corrigieron cómo repartir el presupuesto entre el tamaño del modelo y la cantidad de datos."
---

Los autores estudian cómo cambia el rendimiento de un modelo de lenguaje, el tipo de programa que predice la siguiente palabra de un texto, según su tamaño, la cantidad de texto con la que se entrena y el cálculo que se gasta en entrenarlo. Para medirlo entrenaron muchos modelos de distintos tamaños y anotaron cuánto se equivocaban al predecir. El error baja siguiendo una regla matemática sencilla en un rango enorme de tamaños, y la forma concreta del modelo importa poco. También vieron que los modelos grandes aprenden más con menos datos, así que con un presupuesto fijo conviene entrenar un modelo muy grande y pararlo antes de que termine de aprender.
