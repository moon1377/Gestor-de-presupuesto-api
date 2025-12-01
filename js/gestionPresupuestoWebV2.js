import * as gesGastos from "./gestionPresupuesto.js";

//configuracion api
const API_BASE_URL = 'http://localhost:3000';
let usuarioActual = null; // almacena el usuario

// Obtenemos referencias a elementos del DOM dond mostraremos datos
let divTotal = document.getElementById("total");
let divForm = document.getElementById("formcreacion");

//añadimos un formulario a la seleccion de un usuario
document.getElementById("user-form").addEventListener("submit", async function(evento) {
    evento.preventDefault();
    
    const username = document.getElementById("username").value.trim();
    if (!username) {
        document.getElementById("user-status").textContent = "Introduce su user";
        return;
    }
    
    usuarioActual = username;
    document.getElementById("user-status").textContent = `Cargando gastos de ${usuarioActual}...`;
    
    try {
        await cargarGastosDesdeAPI();
        document.getElementById("user-status").textContent = `Gastos de ${usuarioActual} cargados`;
    } catch (error) {
        document.getElementById("user-status").textContent = `Error al cargar gastos: ${error.message}`;
        console.error("Error:", error);
    }
});

async function cargarGastosDesdeAPI() {
    if (!usuarioActual) {
        throw new Error("No hay usuario seleccionado");
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/${usuarioActual}`);
        
        if (!response.ok) {
            if (response.status === 404) {
                // si no se encuentra el usuario se borran los datos
                gesGastos.cargarGastosDesdeLista([]);
                pintarGastosWeb();
                return;
            }
            throw new Error(`Error ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        // convertir los datos de la api
        const gastosConvertidos = data.map(item => ({
            id: item.id,
            descripcion: item.descripcion,
            valor: item.valor,
            fecha: item.fecha,
            etiquetas: item.etiquetas || []
        }));
        
        // carcar en el modulo local
        gesGastos.cargarGastosDesdeLista(gastosConvertidos);
        
        // actualizar
        pintarGastosWeb();
        
    } catch (error) {
        console.error("Error al cargar gastos:", error);
        throw error;
    }
}

async function crearGastoAPI(gasto) {
    if (!usuarioActual) {
        throw new Error("Selecciona un usuario primero");
    }
    
    const gastoData = {
        descripcion: gasto.descripcion,
        valor: gasto.valor,
        fecha: gasto.fecha,
        etiquetas: gasto.etiquetas
    };
    
    const response = await fetch(`${API_BASE_URL}/${usuarioActual}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(gastoData)
    });
    
    if (!response.ok) {
        throw new Error(`Error al crear gasto: ${response.status}`);
    }
    
    const nuevoGastoData = await response.json();
    
    // crea objeto de gasto con el id devuelto por el servidor
    const nuevoGasto = new gesGastos.CrearGasto(
        nuevoGastoData.descripcion,
        nuevoGastoData.valor,
        nuevoGastoData.fecha,
        ...(nuevoGastoData.etiquetas || [])
    );
    nuevoGasto.id = nuevoGastoData.id;
    
    // añadir al módulo local
    const listaActual = gesGastos.listarGastos();
    listaActual.push(nuevoGasto);
    gesGastos.cargarGastosDesdeLista(listaActual);
    
    return nuevoGasto;
}

async function actualizarGastoAPI(gasto) {
    if (!usuarioActual) {
        throw new Error("Selecciona un usuario primero");
    }
    
    const gastoData = {
        descripcion: gasto.descripcion,
        valor: gasto.valor,
        fecha: gasto.fecha,
        etiquetas: gasto.etiquetas
    };
    
    const response = await fetch(`${API_BASE_URL}/${usuarioActual}/${gasto.id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(gastoData)
    });
    
    if (!response.ok) {
        throw new Error(`Error al actualizar gasto: ${response.status}`);
    }
    
    // actualiza en el modulo local
    const listaActual = gesGastos.listarGastos();
    const index = listaActual.findIndex(g => g.id === gasto.id);
    if (index !== -1) {
        listaActual[index] = gasto;
        gesGastos.cargarGastosDesdeLista(listaActual);
    }
    
    return response.json();
}

async function eliminarGastoAPI(idGasto) {
    if (!usuarioActual) {
        throw new Error("Selecciona un usuario primero");
    }
    
    const response = await fetch(`${API_BASE_URL}/${usuarioActual}/${idGasto}`, {
        method: 'DELETE'
    });
    
    if (!response.ok) {
        throw new Error(`Error al eliminar gasto: ${response.status}`);
    }
    
    // eliminacion del módulo local
    gesGastos.borrarGasto(idGasto);
    
    return true;
}


// Creamos formulario para añadir nuevos gastos
let form = document.createElement("form");

// Creamos un div para la descripcion
let divDesc = document.createElement("div");
divDesc.classList.add("form-control");

// Para la descripcion
let campoDesc = document.createElement("input");
campoDesc.setAttribute("name", "descripcion");
campoDesc.setAttribute("id", "descripcion");

let labelDesc = document.createElement("label");
labelDesc.textContent = "Descripción";
labelDesc.setAttribute("for", "descripcion");
divDesc.append(labelDesc, campoDesc); //ponemos el label e input dentro del div

let divValor = document.createElement("div");
divValor.classList.add("form-control");

let campoValor = document.createElement("input");
campoValor.setAttribute("name", "valor");
campoValor.setAttribute("type", "number"); //ponemos que sea de tipo numerico
campoValor.setAttribute("id", "valor");

let labelValor = document.createElement("label");
labelValor.textContent = "Valor";
labelValor.setAttribute("for", "valor");

divValor.append(labelValor, campoValor);


// Fecha
let divFecha = document.createElement("div");
divFecha.classList.add("form-control");

let campoFecha = document.createElement("input");
campoFecha.setAttribute("name", "fecha");
campoFecha.setAttribute("id", "fecha");
campoFecha.setAttribute("type", "date"); //para poner la fecha

let labelFecha = document.createElement("label");
labelFecha.textContent = "Fecha";
labelFecha.setAttribute("for", "fecha");

divFecha.append(labelFecha, campoFecha);

// Etiquetas
let divEtiquetas = document.createElement("div");
divEtiquetas.classList.add("form-control");

let campoEtiquetas = document.createElement("input");
campoEtiquetas.setAttribute("name", "etiquetas");
campoEtiquetas.setAttribute("id", "etiquetas");

let labelEtiquetas = document.createElement("label");
labelEtiquetas.textContent = "Etiquetas";
labelEtiquetas.setAttribute("for", "etiquetas");

divEtiquetas.append(labelEtiquetas, campoEtiquetas);

// Boton para enviar
let botonEnvio = document.createElement("button");
botonEnvio.setAttribute("type", "submit");
botonEnvio.textContent = "Crear";

// Ponemos todos los campos y el boton
form.append(divDesc, divValor, divFecha, divEtiquetas, botonEnvio);

// Gestion de envio
form.addEventListener("submit", async function(evento) {
    evento.preventDefault(); //para qeu no se recargo

	if (!usuarioActual) {
        alert("Primero pon un user");
        return;
    }

    // Para los valores que pongamos
    let desc = evento.target.elements.descripcion.value;
    let valor = parseFloat(evento.target.elements.valor.value);
    let fecha = evento.target.elements.fecha.value;
    // limpiar las etiquetas. Quita espacios
    let etiquetas = evento.target.elements.etiquetas.value.split(",")
        .map(e => e.trim())
        .filter(e => e);
    console.log(etiquetas);

	if (!desc || !valor || !fecha) {
        alert("Completa todos los campos");
        return;
    }

    try {
        let nuevoGasto = new gesGastos.CrearGasto(desc, valor, fecha, ...etiquetas);

        await crearGastoAPI(nuevoGasto);
        pintarGastosWeb(); //actualiza interfaz
    } catch (error) {
        console.error("Error al crear gasto:", error);
        alert(`Error al crear gasto: ${error.message}`);
    }
});

divForm.append(form);

class MiGasto extends HTMLElement {
    constructor() {
		super();
		// inicializar gasto como null
		this.gasto = null;
    }

    connectedCallback() {
		const shadow = this.attachShadow({mode: 'open'});

		//Cargamos la plantilla
		let plantilla = document.getElementById('gastoPlantilla'); 
		let plantillaContenido = plantilla.content; 

		shadow.append(plantillaContenido.cloneNode(true));

		// añadir símbolo € y mostrar etiquetas
		shadow.querySelector(".gasto-descripcion").textContent = this.gasto.descripcion;
		shadow.querySelector(".gasto-valor").textContent = `${this.gasto.valor} €`;
		shadow.querySelector(".gasto-fecha").textContent = new Date(this.gasto.fecha).toISOString().substring(0,10);
		shadow.querySelector(".gasto-etiquetas").textContent = this.gasto.etiquetas.join(", ");

		let formEdicion = shadow.querySelector("form");

		// Boton de editar
		let botonEditar = shadow.querySelector(".gasto-editar-formulario");
		botonEditar.addEventListener("click", (evento) => {
			formEdicion.elements.descripcion.value = this.gasto.descripcion;
			formEdicion.elements.valor.value = this.gasto.valor;
			formEdicion.elements.fecha.value = new Date(this.gasto.fecha).toISOString().substring(0,10);
			formEdicion.elements.etiquetas.value = this.gasto.etiquetas.join(",");

			formEdicion.classList.toggle("oculto");
		});

		// Boton de cancelar
		let botonCancelar = shadow.getElementById("cancelar");
		botonCancelar.addEventListener("click", (evento) => {
			formEdicion.classList.toggle("oculto");
		});

		// Boton de borrar
		let botonBorrar = shadow.querySelector(".gasto-borrar");
		botonBorrar.addEventListener("click", async (evento) => {
			if (confirm("¿Seguro que desea borrar?")) {
				try {
					await eliminarGastoAPI(this.gasto.id);
					pintarGastosWeb();
				} catch (error) {
					console.error("Error al borrar:", error);
					alert(`Error al borrar gasto: ${error.message}`);
				}
			}
		});

		formEdicion.addEventListener("submit", async (evento) => {
			evento.preventDefault();

			// limpiar etiquetas aquí también
			this.gasto.actualizarDescripcion(evento.target.elements.descripcion.value);
			this.gasto.actualizarValor(Number(evento.target.elements.valor.value));
			this.gasto.actualizarFecha(evento.target.elements.fecha.value);
			this.gasto.etiquetas = evento.target.elements.etiquetas.value.split(",")
				.map(e => e.trim())
				.filter(e => e);

			try {
				await actualizarGastoAPI(this.gasto);
				formEdicion.classList.add("oculto");
				pintarGastosWeb();
			} catch (error) {
				console.error("Error al actualizar:", error);
				alert(`Error al actualizar gasto: ${error.message}`);
			}
		});
    }
}

customElements.define('mi-gasto', MiGasto);

let divLista = document.getElementById("listado");

// Para reeditar la lista de los gastos
function pintarGastosWeb() {
    divLista.innerHTML = ""; // Borra la lista

    for (let gasto of gesGastos.listarGastos()) { // Crea nueva
		let gastoEl = document.createElement("mi-gasto");

		// asigna el gasto después de crear el elemento
		gastoEl.gasto = gasto;

		divLista.append(gastoEl);
    }

    divTotal.innerHTML = `<h1>Total: ${gesGastos.calcularTotalGastos()} €</h1>`; // se muestra el total
}

// guardar gastos en almacenamiento local
document.getElementById("guardarGastos").addEventListener("click", function() {
    if (!usuarioActual) {
        alert("Selecciona un usuario primero");
        return;
    }
    
    // obtener listado de gastos, usamos listarGastos
    let listaGastos = gesGastos.listarGastos();
    
    // convertir json para almacenamiento
    let datosGuardar = JSON.stringify(listaGastos);
    
    //guardar en almacenamiento local con clave que haya puesto el ususarioo
    localStorage.setItem(`gastos_${usuarioActual}`, datosGuardar);
    
    alert("Gastos guardados correctamente");
});

// recuperar gastos del almacenamiento local
document.getElementById("recuperarGastos").addEventListener("click", function() {
    if (!usuarioActual) {
        alert("Selecciona un usuario primero");
        return;
    }
    
    // recuperar datos del almacenamiento local con clave
    let datosRecuperados = localStorage.getItem(`gastos_${usuarioActual}`);
    
    if (datosRecuperados) {
        // convertir de JSON a array de objetos
        let listaGastos = JSON.parse(datosRecuperados);
        
        // cargar gastos 
        gesGastos.cargarGastosDesdeLista(listaGastos);
        
        // actualiza la vista
        pintarGastosWeb();
        
        alert("Gastos recuperados correctamente");
    } else {
        alert("No hay gastos guardados para este usuario");
    }
});