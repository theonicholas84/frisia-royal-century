
"use strict";

const modal = document.getElementById("modal");

function showModal(title, content) {
    document.getElementById("modalTitle")
        .textContent = title;

    document.getElementById("modalContent")
        .textContent = content;

    modal.showModal();
}

document.getElementById("newGame")
    .addEventListener("click", () => {

        showModal(
            "The Beginning of a New Reign",
            `Aurich, 1 January 1946.

The war is over.

The Kingdom of Frisia has regained its
sovereignty and joined the United Nations.

At the age of 23, King Theodor I ascends
the throne of the House of Cirksena.

A nation awaits its future.

Campaign engine coming in Version 0.1.0.`
        );

    });

document.getElementById("history")
    .addEventListener("click", () => {

        showModal(
            "History of Frisia",
            `1540 — Consolidation of the Cirksena dynasty.

1648 — Sovereignty strengthened.

1815 — Proclamation of the Kingdom of Frisia.

1848 — Constitutional monarchy established.

1914 — Neutrality during the Great War.

1940 — German occupation.

1945 — Liberation and admission to the United Nations.

1946 — Coronation of King Theodor I.`
        );

    });

document.getElementById("settings")
    .addEventListener("click", () => {

        showModal(
            "Settings",
            "Game settings will be available in a future update."
        );

    });

document.getElementById("credits")
    .addEventListener("click", () => {

        showModal(
            "Credits",
            `FRISIA — The Royal Century

Created by Theo Nicholas.

A fictional alternate-history simulation.

Inspired by grand strategy, political
simulation, and economic management games.`
        );

    });

document.getElementById("closeModal")
    .addEventListener("click", () => {

        modal.close();

    });
