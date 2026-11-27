const API_URL =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1" ||
  window.location.protocol === "file:"
    ? "http://localhost:3000"
    : "https://proyectobd-3sys.onrender.com";

// Elementos del DOM
const listaProductos = document.getElementById("listaProductos");
const formulario = document.getElementById("formularioProducto");
const productoId = document.getElementById("productoId");
const imagenUrlActualInput = document.getElementById("imagenUrlActual");
const nombreInput = document.getElementById("nombre");
const precioInput = document.getElementById("precio");
const stockInput = document.getElementById("stock");
const imagenArchivoInput = document.getElementById("imagenArchivo");
const contenedorVistaPrevia = document.getElementById("contenedorVistaPrevia");
const vistaPrevia = document.getElementById("vistaPrevia");
const textoVistaPrevia = document.getElementById("textoVistaPrevia");
const btnGuardar = document.getElementById("btnGuardar");
const btnCancelar = document.getElementById("btnCancelar");
const tituloFormulario = document.getElementById("tituloFormulario");
const formContacto = document.getElementById("formularioContacto");

// Estado en memoria para editar productos y guardar imagen seleccionada en Base64
let productosMemoria = [];


// Imagen SVG por defecto cuando el producto no tiene imagen
const IMAGEN_POR_DEFECTO =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="280" viewBox="0 0 400 280">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0f172a"/>
          <stop offset="100%" stop-color="#1e3a8a"/>
        </linearGradient>
      </defs>
      <rect width="400" height="280" fill="url(#bg)"/>
      <rect x="135" y="70" width="130" height="90" rx="10" fill="none" stroke="#60a5fa" stroke-width="4"/>
      <line x1="175" y1="180" x2="255" y2="180" stroke="#60a5fa" stroke-width="4" stroke-linecap="round"/>
      <line x1="200" y1="160" x2="200" y2="180" stroke="#60a5fa" stroke-width="4"/>
      <text x="200" y="220" font-family="Arial, sans-serif" font-size="15" fill="#93c5fd" text-anchor="middle">
        MiTienda Tech - Sin Imagen
      </text>
    </svg>
  `);

// Convertir archivo de <input type="file"> a Base64
function convertirArchivoABase64(archivo) {
  return new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onload = () => resolve(lector.result);
    lector.onerror = (error) => reject(error);
    lector.readAsDataURL(archivo);
  });
}

// Vista previa inmediata al elegir una imagen
if (imagenArchivoInput) {
  imagenArchivoInput.addEventListener("change", async (event) => {
    const archivo = event.target.files[0];
    if (!archivo) {
      imagenBase64Actual = "";
      return;
    }

    try {
      imagenBase64Actual = await convertirArchivoABase64(archivo);
      if (vistaPrevia) vistaPrevia.src = imagenBase64Actual;
      if (textoVistaPrevia)
        textoVistaPrevia.textContent = "Nueva imagen seleccionada";
      if (contenedorVistaPrevia) contenedorVistaPrevia.style.display = "flex";
    } catch (error) {
      console.error("Error al leer la imagen:", error);
    }
  });
}

// 1. Consultar productos y mostrarlos en el DOM (READ)
async function cargarProductos() {
  if (!listaProductos) return;

  try {
    const respuesta = await fetch(`${API_URL}/productos`);
    const productos = await respuesta.json();
    productosMemoria = Array.isArray(productos) ? productos : [];

    listaProductos.innerHTML = "";

    if (productosMemoria.length === 0) {
      listaProductos.innerHTML =
        "<p style='color: #64748b;'>No hay productos registrados.</p>";
      return;
    }

    productosMemoria.forEach((producto) => {
      const elemento = document.createElement("div");
      elemento.classList.add("producto");
      const urlFoto = producto.imagen_url
        ? producto.imagen_url
        : IMAGEN_POR_DEFECTO;

      elemento.innerHTML = `
        <img src="${urlFoto}" alt="${producto.nombre}" class="producto-imagen" />
        <div>
          <h3>${producto.nombre}</h3>
          <p class="producto-precio">Precio: $${producto.precio}</p>
          <p>Stock: ${producto.stock} unidades</p>
        </div>
        <div class="acciones">
          <button class="btn-editar" onclick="cargarEnFormulario(${producto.id})">Editar</button>
          <button class="btn-eliminar" onclick="eliminarProducto(${producto.id})">Eliminar</button>
        </div>
      `;

      listaProductos.appendChild(elemento);
    });
  } catch (error) {
    console.error("Error al cargar productos:", error);
  }
}

// 2. Cargar datos del producto en el formulario para editar (UPDATE - Paso 1)
function cargarEnFormulario(id) {
  const producto = productosMemoria.find((p) => p.id === id);
  if (!producto) return;

  imagenBase64Actual = "";
  productoId.value = producto.id;
  nombreInput.value = producto.nombre;
  precioInput.value = producto.precio;
  stockInput.value = producto.stock;

  if (imagenUrlActualInput)
    imagenUrlActualInput.value = producto.imagen_url || "";
  if (imagenArchivoInput) imagenArchivoInput.value = "";

  if (contenedorVistaPrevia && vistaPrevia) {
    if (producto.imagen_url) {
      vistaPrevia.src = producto.imagen_url;
      if (textoVistaPrevia) {
        textoVistaPrevia.textContent =
          "Imagen actual en Cloudinary (elige otra si deseas cambiarla)";
      }
      contenedorVistaPrevia.style.display = "flex";
    } else {
      contenedorVistaPrevia.style.display = "none";
    }
  }

  tituloFormulario.textContent = "Editar Producto";
  btnGuardar.textContent = "Actualizar Producto";
  btnCancelar.style.display = "block";
  nombreInput.focus();
}

// Cancelar edición y restaurar formulario
function cancelarEdicion() {
  if (!formulario) return;
  formulario.reset();
  productoId.value = "";
  imagenBase64Actual = "";

  if (imagenUrlActualInput) imagenUrlActualInput.value = "";
  if (imagenArchivoInput) imagenArchivoInput.value = "";
  if (contenedorVistaPrevia) contenedorVistaPrevia.style.display = "none";

  tituloFormulario.textContent = "Registrar Producto";
  btnGuardar.textContent = "Guardar Producto";
  btnCancelar.style.display = "none";
}

if (btnCancelar) {
  btnCancelar.addEventListener("click", cancelarEdicion);
}

// 3. Guardar o Actualizar producto (subiendo la imagen a Cloudinary si se seleccionó una)
if (formulario) {
  formulario.addEventListener("submit", async (event) => {
    event.preventDefault();

    const id = productoId.value;
    const nombre = nombreInput.value.trim();
    const precio = precioInput.value;
    const stock = stockInput.value;
    const imagen_url = imagenUrlActualInput ? imagenUrlActualInput.value : null;
    const archivoSeleccionado = imagenArchivoInput?.files[0];

    const textoOriginalBoton = btnGuardar.textContent;

    try {
      btnGuardar.disabled = true;
      btnGuardar.textContent = archivoSeleccionado
        ? "Subiendo imagen a Cloudinary..."
        : "Guardando...";

      let imagenBase64 = null;
      if (archivoSeleccionado) {
        imagenBase64 = await convertirArchivoABase64(archivoSeleccionado);
      }

      const respuesta = await fetch(
        id ? `${API_URL}/productos/${id}` : `${API_URL}/productos`,
        {
          method: id ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nombre,
            precio,
            stock,
            imagen_url,
            imagenBase64,
          }),
        },
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        alert("Aviso: " + (datos.mensaje || "No se pudo guardar el producto."));
        return;
      }

      cancelarEdicion();
      cargarProductos();
    } catch (error) {
      console.error("Error al guardar el producto:", error);
    } finally {
      btnGuardar.disabled = false;
      btnGuardar.textContent = textoOriginalBoton;
    }
  });
}

// 4. Eliminar un producto (DELETE)
async function eliminarProducto(id) {
  const confirmar = confirm("¿Deseas eliminar este producto de la base de datos?");
  if (!confirmar) return;

  try {
    await fetch(`${API_URL}/productos/${id}`, {
      method: "DELETE",
    });

    // Si estábamos editando ese mismo producto, cancelamos la edición
    if (productoId.value == id) {
      cancelarEdicion();
    }

    cargarProductos(); // Refrescar la lista en pantalla
  } catch (error) {
    console.error("Error al eliminar producto:", error);
  }
}

// 5. Formulario de contacto (demostrativo en contacto.html)
if (formContacto) {
    formContacto.addEventListener("submit", async (event) => {
        event.preventDefault();

        const nombre = nombreContacto.value.trim();
        const correo = correoContacto.value.trim();
        const mensaje = mensajeContacto.value.trim();

        try {
            const respuesta = await fetch(`${API_URL}/mensajes`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    nombre,
                    correo,
                    mensaje
                })
            });

            if (!respuesta.ok) {
                throw new Error("No se pudo guardar el mensaje");
            }

            alert("¡Mensaje guardado correctamente!");
            formContacto.reset();
            cargarMensajes();

        } catch (error) {
            console.error("Error al guardar el mensaje:", error);
            alert("Error al guardar el mensaje en la base de datos.");
        }
    });
}
// 6. Consultar los mensajes (READ)
async function cargarMensajes() {
    if (!listaMensajes) return;

    try {
        const respuesta = await fetch(`${API_URL}/mensajes`);

        if (!respuesta.ok) {
            throw new Error("Error al consultar los mensajes");
        }

        const mensajes = await respuesta.json();

        listaMensajes.innerHTML = "";

        if (mensajes.length === 0) {
            listaMensajes.textContent = "No hay mensajes registrados.";
            return;
        }

        mensajes.forEach((mensaje) => {
            const elemento = document.createElement("div");
            elemento.classList.add("producto");
            elemento.style.position = "relative";

            const nombre = document.createElement("h3");
            nombre.textContent = mensaje.nombre_completo;

            const correo = document.createElement("p");
            correo.textContent = `Correo: ${mensaje.correo}`;

            const contenido = document.createElement("p");
            contenido.textContent = `Mensaje: ${mensaje.asunto}`;

            const fecha = document.createElement("p");
            fecha.textContent = `Fecha: ${new Date(mensaje.fecha_mensaje).toLocaleString()}`;

            const btnEliminar = document.createElement("button");
            btnEliminar.textContent = "Eliminar";
            btnEliminar.classList.add("btn-eliminar");
            btnEliminar.style.position = "absolute";
            btnEliminar.style.top = "10px";
            btnEliminar.style.right = "10px";

            btnEliminar.addEventListener("click", () => {
                eliminarMensaje(mensaje.id);
            });

            elemento.appendChild(nombre);
            elemento.appendChild(correo);
            elemento.appendChild(contenido);
            elemento.appendChild(fecha);
            elemento.appendChild(btnEliminar);

            listaMensajes.appendChild(elemento);
        });

    } catch (error) {
        console.error("Error al cargar los mensajes:", error);
        listaMensajes.textContent = "No se pudieron cargar los mensajes.";
    }
}

// 7. Eliminar un mensaje (DELETE)
async function eliminarMensaje(id) {
    const confirmar = confirm("¿Deseas eliminar este mensaje de la base de datos?");

    if (!confirmar) return;

    try {
        const respuesta = await fetch(`${API_URL}/mensajes/${id}`, {
            method: "DELETE"
        });

        if (!respuesta.ok) {
            throw new Error("No se pudo eliminar el mensaje");
        }

        alert("Mensaje eliminado correctamente");
        await cargarMensajes();

    } catch (error) {
        console.error("Error al eliminar el mensaje:", error);
        alert("Error al eliminar el mensaje.");
    }
}

// Llamado inicial al cargar la página
cargarProductos();
cargarMensajes();