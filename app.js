// Importamos Zod como módulo desde un CDN
import { z } from 'https://cdn.jsdelivr.net/npm/zod@3.23.8/+esm';

// Esquema para validar los datos del formulario
const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'El nombre es obligatorio.')
    .min(3, 'El nombre debe tener al menos 3 letras.'),
  email: z
    .string()
    .trim()
    .min(1, 'El correo es obligatorio.')
    .email('El correo no tiene un formato válido.'),
  password: z
    .string()
    .min(6, 'La contraseña debe tener al menos 6 caracteres.')
    .regex(/[0-9]/, 'La contraseña debe incluir al menos un número.')
});

const form = document.getElementById('registerForm');
const erroresGenerales = document.getElementById('errors');
const exito = document.getElementById('exito');

const campos = ['name', 'email', 'password'];

function leerFormulario() {
  return {
    name: document.getElementById('name').value,
    email: document.getElementById('email').value,
    password: document.getElementById('password').value
  };
}

function mostrarErrorCampo(campo, mensaje) {
  const input = document.getElementById(campo);
  document.querySelector(`.error[data-campo="${campo}"]`).textContent = mensaje;
  input.classList.toggle('invalido', mensaje !== '');
  input.classList.toggle('valido', mensaje === '' && input.value !== '');
}

// Validación en tiempo real de un solo campo
function validarCampo(campo) {
  const esquemaCampo = registerSchema.pick({ [campo]: true });
  const resultado = esquemaCampo.safeParse({ [campo]: leerFormulario()[campo] });

  if (resultado.success) {
    mostrarErrorCampo(campo, '');
  } else {
    mostrarErrorCampo(campo, resultado.error.errors[0].message);
  }
}

campos.forEach((campo) => {
  document.getElementById(campo).addEventListener('input', () => {
    validarCampo(campo);
    exito.textContent = '';
  });
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  erroresGenerales.textContent = '';
  exito.textContent = '';

  const formData = leerFormulario();

  try {
    // parse lanza un error si los datos no cumplen el esquema
    registerSchema.parse(formData);

    campos.forEach((campo) => mostrarErrorCampo(campo, ''));
    exito.textContent = `¡Registro exitoso! Bienvenido, ${formData.name.trim()}.`;
    form.reset();
    campos.forEach((campo) => document.getElementById(campo).classList.remove('valido'));
  } catch (error) {
    // Limpiamos y mostramos el primer error de cada campo
    campos.forEach((campo) => mostrarErrorCampo(campo, ''));
    const yaMostrados = new Set();
    error.errors.forEach((e) => {
      const campo = e.path[0];
      if (!yaMostrados.has(campo)) {
        mostrarErrorCampo(campo, e.message);
        yaMostrados.add(campo);
      }
    });
    erroresGenerales.textContent = error.errors.map((e) => e.message).join(', ');
  }
});
