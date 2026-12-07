const form = document.getElementById("basvuru");
const ileti = document.getElementById("basvuru-ileti");

form.addEventListener("submit", function (event) {
    event.preventDefault();

    ileti.textContent = "Başvurunuz alındı.";

    form.reset();
});