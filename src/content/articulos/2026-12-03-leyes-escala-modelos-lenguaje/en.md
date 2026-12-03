---
titulo: "Language models improve predictably as they get bigger"
pregunta: "What happens as you make a language model bigger and bigger?"
etiquetas: ["language models", "scaling laws", "training"]
detalles:
  - "The rule they found is a power law: every time the size is multiplied by a fixed amount, the error drops by a fixed proportion."
  - "Some of these trends hold across more than seven orders of magnitude, that is, scaling up by more than ten million times."
  - "Later work, such as Hoffmann and colleagues in 2022, revised how to split the budget between model size and amount of data."
---

A language model is the kind of program that predicts the next word in a text. The authors look at how its performance depends on its size, the amount of text it is trained on and the computing power spent on training.

To measure it they trained many models of different sizes and recorded how often they got predictions wrong.

**The bigger the model, the fewer its mistakes, and predictably so.** The error falls following a simple mathematical rule, and the exact shape of the model matters little. They also saw that large models learn more from less data, so with a fixed budget it pays to train a very large model and stop before it finishes learning.
