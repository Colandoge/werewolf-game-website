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

const role_data = [ // Array of all Roles in the game
    new Villager,
    new Villager,
    new Villager,
    new Villager,
    new Werewolf,
    new Werewolf
];
// add id field
let i = 0;
role_data.forEach(role => role.id = i++);
console.log(role_data);

const player_list = []; // Array of players' names (strings)
const player_data = []; // Array of Player objects
const center_data = []; // Array of Role objects (always length 3)

let current_playerid = 0;
let current_roleid = -1;

let screen = "";

async function init() {
    document.getElementById("setup_form").addEventListener("submit", begin_game);
    document.getElementById("standard_turn_form").addEventListener("submit", end_turn);

    show_screen("game_setup");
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

// SCREENS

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

    const role_grid = document.getElementById("role_select");

    player_list.push(...document.getElementById("player_names").value.split('\n'));

    // randomise the roles
    let role_list = [];
    for (const button of role_grid.children) {
        if (button.classList.contains("selected")) {
            const role_no = parseInt(button.id.slice(4));
            role_list.push(role_data[role_no]);
        }
    }
    array_shuffle(role_list)

    // build player_data and center_data
    
    for (let i = 0; i < player_list.length; i++) {
        player_data.push(new Player(player_list, role_list, i));
    }
    console.log(player_data);

    for (let i = role_list.length - 3; i < role_list.length; i++) {
        center_data.push(role_list[i]);
    }
    console.log(center_data);

    // initialise player_select_template
    const player_grid = document.getElementById("player_select_template");
    const orig_player_button = player_grid.children[0];

    for (const player of player_data) {
        const button = orig_player_button.cloneNode();
        button.textContent = player.player_name;
        button.id = `player${player.playerid}`;
        player_grid.appendChild(button);
    }
    orig_player_button.remove();

    show_screen("next_player");
}

function get_next_player() {
    document.getElementById("next_player_name").textContent = `${player_list[current_playerid]}'s turn`;
}

function start_turn() {
    const player = player_data[current_playerid];

    document.getElementById("header").innerHTML = `You are ${player.original_role.pretty_name}`;
    document.getElementById("quote").textContent = player.original_role.quote;

    // get action_options and build the action form

    const action_options = player.original_role.action_choice(player, player_data);
    console.log(action_options)

    const end_turn_button = document.getElementById("end_turn");
    for (line of action_options) {
        if (line[0] === "$") { // insert input field
            
        
        } else { // insert text
            const p = document.createElement("p");
            p.classList.add("text_field");
            p.classList.add("temp");
            p.innerHTML = line;
            end_turn_button.before(p);
        }
    }

    show_screen("standard_turn_screen");
}

function show_action_result() {

}

function end_turn(event) {
    event.preventDefault();

    // remove all temporary elements
    for (el of document.getElementsByClassName("temp")) {
        el.remove()
    }

    // go to next player
    current_playerid = (current_playerid + 1) % player_data.length;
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