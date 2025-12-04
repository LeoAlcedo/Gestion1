document.getElementById("btnAgregar").addEventListener("click", function () {

    let codigo = document.getElementById("codigo").value;
    let usuario = document.getElementById("usuario").value;
    let area = document.getElementById("area").value;
    let fecha = document.getElementById("fecha").value;
    let sintomas = document.getElementById("sintomas").value;

    let datos = new FormData();
    datos.append("codigo", codigo);
    datos.append("usuario", usuario);
    datos.append("area", area);
    datos.append("fecha", fecha);
    datos.append("sintomas", sintomas);

    fetch("guardar.php", {
        method: "POST",
        body: datos
    })
    .then(res => res.json())
    .then(data => {

        let fila = document.createElement("tr");
        fila.classList.add("fila-contenedor");

        fila.innerHTML = `
            <td>${data.codigo}</td>
            <td>${data.usuario}</td>
            <td>${data.area}</td>
            <td>${data.fecha}</td>
            <td>${data.sintomas}</td>
        `;

        // === BOTÓN X ===
        let botonEliminar = document.createElement("button");
        botonEliminar.classList.add("btn-flotante-eliminar");
        botonEliminar.innerHTML = "✖";

        botonEliminar.onclick = function(event) {
            event.stopPropagation();
            fila.remove();
        };

        fila.appendChild(botonEliminar);

        // === BOTÓN MODIFICAR (ACTIVAR) ===
        fila.addEventListener("click", function () {
            document.getElementById("btnModificar").style.display = "block";
        });

        document.getElementById("tablaDatos").appendChild(fila);

        document.getElementById("codigo").value = "";
        document.getElementById("usuario").value = "";
        document.getElementById("area").value = "";
        document.getElementById("fecha").value = "";
        document.getElementById("sintomas").value = "";
    });
});
