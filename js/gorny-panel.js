document.addEventListener("DOMContentLoaded", () => {
    const gornyPanel = document.getElementById("gorny-panel");
    const przyciskZwin = document.getElementById("gorny-panel-zwin");
    const bocznyPanel = document.getElementById("boczny-panel");

    przyciskZwin.addEventListener("click", () => {
        gornyPanel.classList.add("ukryty");
        bocznyPanel.classList.add("widoczny");
    });

    bocznyPanel.addEventListener("click", () => {
        gornyPanel.classList.remove("ukryty");
        bocznyPanel.classList.remove("widoczny");
    });
});