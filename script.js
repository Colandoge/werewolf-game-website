function get_roles() {
    return fetch("roles.json")
    .then(jsonFile => jsonFile.json())

    .catch(error => {
        alert("Error fetching roles.json, this may be because you are running this script in a high-security browser. Please select roles.json...");
        const file_button = document.createElement("button");
        file_button.textContent = "Select File";
        const importFile = () => new Promise(resolve =>
            file_button.addEventListener("click", () =>
                resolve(
                    window.showOpenFilePicker({
                        types: [{
                            accept: { "application/json": [".json"] }
                        }]
                    })
                )
            )
        );
        
        console.log(document.readyState);
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", () => document.body.prepend(file_button));
        } else {
            document.body.prepend(file_button);
        }

        return importFile()
        .then(fileHandles => fileHandles[0].getFile())
        .then(file => file.text())
        .then(text => {
            file_button.remove();
            return JSON.parse(text);
        });
    });
}

// Fisher-Yates shuffle
function array_shuffle(list) {
    let current_index = list.length;
    while (current_index > 0) {
        let random_index = Math.floor(Math.random() * current_index);
        current_index--;

        [list[current_index], list[random_index]] = [list[random_index], list[current_index]];
    }
}

document.addEventListener('DOMContentLoaded', (event) => {
    init();
});

const player_list = [];

const role_data = [];
const player_data = []; // {player_name: "", playerid: 0, original_roleid = 0, current_roleid = 0}

let current_playerid = 0;
let current_roleid = -1;

let screen = "";

async function init() {
    role_data.push(...await get_roles());
    // add id field
    let i = 0;
    role_data.forEach(role => role.id = i++);
    console.log(role_data);

    document.getElementById("setup_form").addEventListener("submit", begin_game);
    document.getElementById("standard_turn_form").addEventListener("submit", end_turn);

    show_screen("game_setup");
}

function get_next_player() {
    document.getElementById("next_player_name").textContent = player_list[current_playerid];
    current_roleid = player_data.find(player => player.playerid === current_playerid).original_roleid;
}

function start_turn() {
    document.getElementById("header").innerHTML = `You are ${role_data[current_roleid].article} <b>${role_data[current_roleid].name}</b>`;

    show_screen("standard_turn_screen");
}

function show_screen(scr) {
    screen = scr;
    screens = document.querySelectorAll(".screen");
    screens.forEach(element => {
        element.classList.add("hidden");
    });
    document.getElementById(screen).classList.remove("hidden");

    if (screen === "game_setup") {
        setup_game();
    } else if (screen === "next_player") {
        get_next_player();
    }
}

function setup_game() {
    // load roles
    const button_grid = document.getElementById("role_select");
    const orig_button = button_grid.children[0];

    for (const role of role_data) {
        const button = orig_button.cloneNode();
        button.textContent = role.name;
        button.id = `role${role.id}`;
        button.onclick = count_selected;
        button_grid.appendChild(button);
    }
    orig_button.remove();

    let required_n_roles = 6;
    // update card count dynamically
    document.getElementById("player_names").addEventListener("input", event => {
        let text = document.getElementById("player_names").value;
        let n_lines = text.split('\n').length;
        required_n_roles = n_lines + 3;
        document.getElementById("n_roles").textContent = required_n_roles;
    })

    // verify the correct number is selected
    function count_selected() {
        let count = 0;
        for (const button of button_grid.children) {
            if (button.classList.contains("selected")) {
                count++;
            }
        }
        document.getElementById("begin_game").disabled = count !== required_n_roles;
    }
}

function begin_game(event) {
    event.preventDefault();

    const button_grid = document.getElementById("role_select");

    player_list.push(...document.getElementById("player_names").value.split('\n'));

    let role_list = [];
    button_grid.children
    for (const button of button_grid.children) {
        if (button.classList.contains("selected")) {
            role_list.push(parseInt(button.id.slice(4)));
        }
    }
    array_shuffle(role_list)
    
    for (let i = 0; i < player_list.length; i++) {
        player_data.push({
            player_name: player_list[i],
            playerid: i,
            original_roleid: role_list[i], // extract from button id
            current_roleid: role_list[i]
        })
    }
    console.log(player_data)

    show_screen("next_player");
}

function end_turn(event) {
    event.preventDefault();

    current_playerid++;
    show_screen("next_player");
}

// Toggle button class
class ToggleButton extends HTMLButtonElement {
    constructor() {
        super();
        this.addEventListener("click", () => {
            if (this.parentNode.hasAttribute("radio")) {
                // deselect siblings if radio mode enabled
                const siblings = Array.from(this.parentNode.children)
                    .filter(child => child !== this);
                siblings.forEach(element => element.classList.remove("selected"));

                const input_elem = document.getElementById(this.parentNode.getAttribute("input"));
                this.classList.toggle("selected");
                if (this.hasAttribute("selected")) {
                    input_elem.setAttribute("value", this.id);
                } else {
                    input_elem.setAttribute("value", "");
                }
            } else {
                this.classList.toggle("selected");
            }
        });
    }
}

customElements.define("toggle-button", ToggleButton, { extends: "button" });