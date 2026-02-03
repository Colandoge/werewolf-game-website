function get_roles() {
    return fetch("roles.json")
    .then(jsonFile => jsonFile.json())

    .catch(error => {
        alert("Error fetching roles.json, this may be because you are running this script in a high-security browser. Please select roles.json...")
        file_button = document.createElement("button")
        file_button.textContent = "Select File"
        const importFile = () => new Promise(resolve => {
            file_button.addEventListener("click", () => {
                resolve(window.showOpenFilePicker({
                    types: [{
                        accept: { "application/json": [".json"] }
                    }]
                }))
            })
        })
        
        console.log(document.readyState)
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", () => document.body.prepend(file_button))
        } else {
            document.body.prepend(file_button)
        }

        return importFile()
        .then(fileHandles => fileHandles[0].getFile())
        .then(file => file.text())
        .then(text => {
            file_button.remove()
            return JSON.parse(text)
        })
    })
}

document.addEventListener('DOMContentLoaded', (event) => {
    init()
})

role_data = []

current_player = 0
current_turn = 0

screen = "next_player"

async function init() {
    role_data = await get_roles()
    console.log(role_data)

    show_current_screen()
}

function get_next_player() {
    document.getElementById("next_player_name").textContent = role_data[current_player]["name"]
}

function start_turn() {
    screen = "standard_turn_screen"
    show_current_screen()
}

function end_turn() {
    current_player++
    screen = "next_player"
    show_current_screen()
}

function show_current_screen() {
    screens = document.querySelectorAll(".screen")
    screens.forEach(element => {
        element.classList.add("hidden")
    });
    document.getElementById(screen).classList.remove("hidden")

    if (screen == "next_player") {
        get_next_player()
    }
}

// Toggle button class
class ToggleButton extends HTMLButtonElement {
    constructor() {
        super();
        this.addEventListener("click", () => {
            if (this.parentNode.hasAttribute("radio")) {
                // deselect siblings if radio mode enabled
                const siblings = Array.from(this.parentNode.children)
                    .filter(child => child !== this)
                siblings.forEach(element => element.classList.remove("selected"))
                this.classList.add("selected")
            } else {
                this.classList.toggle("selected")
            }
        });
    }
}

customElements.define("toggle-button", ToggleButton, { extends: "button" })