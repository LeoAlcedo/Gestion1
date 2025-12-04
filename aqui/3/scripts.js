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

        // -------- BOTÓN X FLOTANTE SIN CELDA ----------
        let boton = document.createElement("button");
        boton.classList.add("btn-flotante-eliminar");
        boton.innerHTML = "✖";

        boton.onclick = function() {
            fila.remove();
        };

        fila.appendChild(boton);
        // --------------------------------------------------

        document.getElementById("tablaDatos").appendChild(fila);

        document.getElementById("codigo").value = "";
        document.getElementById("usuario").value = "";
        document.getElementById("area").value = "";
        document.getElementById("fecha").value = "";
        document.getElementById("sintomas").value = "";
    });
});
